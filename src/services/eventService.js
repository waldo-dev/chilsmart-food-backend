import { Event, Sale, SaleItem, Product, Combo, Customer, User } from "../models/index.js";
import { logAction } from "../utils/audit.js";
import { Op } from "sequelize";
import sequelize from "../config/database.js";

export const getAllEvents = async (filters = {}) => {
  const where = {};

  if (filters.date_from) {
    where.date = { [Op.gte]: filters.date_from };
  }

  if (filters.date_to) {
    where.date = { ...where.date, [Op.lte]: filters.date_to };
  }

  return await Event.findAll({
    where,
    include: [
      {
        model: Sale,
        as: "sales",
        where: { status: "confirmed" },
        required: false,
        attributes: [],
      },
    ],
    attributes: {
      include: [
        [
          sequelize.fn("COUNT", sequelize.col("sales.id")),
          "total_sales",
        ],
        [
          sequelize.fn("SUM", sequelize.col("sales.total")),
          "total_amount",
        ],
      ],
    },
    group: ["Event.id"],
    order: [["date", "DESC"]],
  });
};

export const getEventById = async (id) => {
  const event = await Event.findByPk(id, {
    include: [
      {
        model: Sale,
        as: "sales",
        where: { status: "confirmed" },
        required: false,
        include: [
          { model: Customer, as: "customer" },
          { model: User, as: "user" },
        ],
      },
    ],
  });

  if (!event) {
    throw new Error("Evento no encontrado");
  }

  return event;
};

export const createEvent = async (eventData, userId) => {
  const event = await Event.create(eventData);
  await logAction(userId, "CREATE", "events", event.id);
  return event;
};

export const updateEvent = async (id, eventData, userId) => {
  const event = await Event.findByPk(id);
  if (!event) throw new Error("Evento no encontrado");

  await event.update(eventData);
  await logAction(userId, "UPDATE", "events", event.id);
  return event;
};

export const deleteEvent = async (id, userId) => {
  const event = await Event.findByPk(id);
  if (!event) throw new Error("Evento no encontrado");

  await logAction(userId, "DELETE", "events", event.id);
  await event.destroy();
  return { message: "Evento eliminado" };
};

export const getEventStats = async (eventId) => {
  const event = await Event.findByPk(eventId);
  if (!event) throw new Error("Evento no encontrado");

  const sales = await Sale.findAll({
    where: { event_id: eventId, status: "confirmed" },
    include: [
      {
        model: SaleItem,
        as: "items",
        include: [
          { model: Product, as: "product", required: false },
          { model: Combo, as: "combo", required: false },
        ],
      },
    ],
  });

  const totalSales = sales.length;
  const totalAmount = sales.reduce((sum, sale) => sum + parseFloat(sale.total), 0);
  const averageTicket = totalSales > 0 ? totalAmount / totalSales : 0;

  // Productos más vendidos
  const productSales = {};
  const comboSales = {};

  sales.forEach((sale) => {
    sale.items.forEach((item) => {
      if (item.product_id) {
        const productName = item.product?.name || "Producto eliminado";
        productSales[productName] = (productSales[productName] || 0) + item.quantity;
      }
      if (item.combo_id) {
        const comboName = item.combo?.name || "Combo eliminado";
        comboSales[comboName] = (comboSales[comboName] || 0) + item.quantity;
      }
    });
  });

  const topProducts = Object.entries(productSales)
    .map(([name, quantity]) => ({ name, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10);

  const topCombos = Object.entries(comboSales)
    .map(([name, quantity]) => ({ name, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10);

  return {
    event,
    stats: {
      totalSales,
      totalAmount,
      averageTicket,
      topProducts,
      topCombos,
    },
  };
};

