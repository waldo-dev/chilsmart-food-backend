import { CashSession, Sale, Payment, User, Customer } from "../models/index.js";
import { logAction } from "../utils/audit.js";
import { Op } from "sequelize";
import sequelize from "../config/database.js";

export const getOpenSession = async (userId) => {
  return await CashSession.findOne({
    where: { user_id: userId, status: "open" },
    include: [
      {
        model: Sale,
        as: "sales",
        where: { status: "confirmed" },
        required: false,
      },
    ],
  });
};

export const openSession = async (userId, openingAmount) => {
  const existingSession = await getOpenSession(userId);
  if (existingSession) {
    throw new Error("Ya existe una sesión abierta");
  }

  const session = await CashSession.create({
    user_id: userId,
    opening_amount: openingAmount || 0,
    status: "open",
    opened_at: new Date(),
  });

  await logAction(userId, "CREATE", "cash_sessions", session.id);
  return session;
};

export const closeSession = async (sessionId, userId, closingAmount) => {
  const session = await CashSession.findByPk(sessionId);
  if (!session) throw new Error("Sesión no encontrada");

  if (session.status === "closed") {
    throw new Error("La sesión ya está cerrada");
  }

  if (session.user_id !== userId) {
    throw new Error("No puedes cerrar una sesión de otro usuario");
  }

  // Calcular ventas totales
  const sales = await Sale.findAll({
    where: {
      cash_session_id: sessionId,
      status: "confirmed",
    },
    include: [
      {
        model: Payment,
        as: "payments",
        where: { method: "cash" },
        required: false,
      },
    ],
  });

  const totalCashSales = sales.reduce((sum, sale) => {
    const cashPayments = sale.payments
      .filter((p) => p.method === "cash")
      .reduce((s, p) => s + parseFloat(p.amount), 0);
    return sum + cashPayments;
  }, 0);

  const expectedAmount = parseFloat(session.opening_amount) + totalCashSales;
  const difference = parseFloat(closingAmount) - expectedAmount;

  await session.update({
    status: "closed",
    closed_at: new Date(),
    closing_amount: closingAmount,
    expected_amount: expectedAmount,
    difference,
  });

  await logAction(userId, "UPDATE", "cash_sessions", session.id);
  return session;
};

export const getSessionById = async (id) => {
  const session = await CashSession.findByPk(id, {
    include: [
      { model: User, as: "user" },
      {
        model: Sale,
        as: "sales",
        include: [
          { model: Customer, as: "customer" },
        ],
      },
    ],
  });

  if (!session) {
    throw new Error("Sesión no encontrada");
  }

  return session;
};

export const getAllSessions = async (filters = {}) => {
  const where = {};

  if (filters.user_id) {
    where.user_id = filters.user_id;
  }

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.date_from) {
    where.opened_at = { ...where.opened_at, [Op.gte]: filters.date_from };
  }

  return await CashSession.findAll({
    where,
    include: [{ model: User, as: "user" }],
    order: [["opened_at", "DESC"]],
  });
};

