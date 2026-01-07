import {
  Sale,
  SaleItem,
  Payment,
  KitchenTicket,
  Product,
  Combo,
  Event,
  Customer,
  CashSession,
  User,
} from "../models/index.js";
import { logAction } from "../utils/audit.js";
import { generateUniqueToken } from "../utils/token.js";
import { getProductPriceForEvent } from "./productService.js";
import { getOrCreateCustomer } from "./customerService.js";
import { getOpenSession } from "./cashSessionService.js";
import sequelize from "../config/database.js";

export const createSale = async (saleData, userId) => {
  const {
    event_id,
    customer,
    items,
    discount_amount = 0,
    discount_percent = 0,
    payments,
    notes,
  } = saleData;

  // Validar que existe una sesión abierta
  const cashSession = await getOpenSession(userId);
  if (!cashSession) {
    throw new Error("No hay una sesión de caja abierta");
  }

  // Validar evento
  const event = await Event.findByPk(event_id);
  if (!event) {
    throw new Error("Evento no encontrado");
  }

  // Obtener o crear cliente
  const customerRecord = await getOrCreateCustomer(customer, userId);

  // Calcular precios y totales
  let subtotal = 0;
  const saleItemsData = [];

  for (const item of items) {
    let unitPrice = 0;

    if (item.product_id) {
      unitPrice = await getProductPriceForEvent(item.product_id, event_id);
      const product = await Product.findByPk(item.product_id);
      if (!product || !product.is_active) {
        throw new Error(`Producto ${item.product_id} no encontrado o inactivo`);
      }
    } else if (item.combo_id) {
      const combo = await Combo.findByPk(item.combo_id);
      if (!combo || !combo.is_active) {
        throw new Error(`Combo ${item.combo_id} no encontrado o inactivo`);
      }
      unitPrice = parseFloat(combo.price);
    } else {
      throw new Error("Cada item debe tener product_id o combo_id");
    }

    const totalPrice = unitPrice * item.quantity;
    subtotal += totalPrice;

    saleItemsData.push({
      product_id: item.product_id || null,
      combo_id: item.combo_id || null,
      quantity: item.quantity,
      unit_price: unitPrice,
      total_price: totalPrice,
      notes: item.notes || null,
    });
  }

  // Calcular descuento
  const discountAmount = discount_amount || (subtotal * discount_percent) / 100;
  const total = subtotal - discountAmount;

  // Validar pagos
  const totalPayments = payments.reduce(
    (sum, p) => sum + parseFloat(p.amount),
    0
  );

  if (Math.abs(totalPayments - total) > 0.01) {
    throw new Error("El total de pagos no coincide con el total de la venta");
  }

  // Crear venta en transacción
  const transaction = await sequelize.transaction();

  try {
    const uniqueToken = generateUniqueToken();

    // Verificar que no existe una venta con el mismo token (prevenir duplicados)
    const existingSale = await Sale.findOne({
      where: { unique_token: uniqueToken },
    });

    if (existingSale) {
      throw new Error("Error al generar token único, intenta nuevamente");
    }

    const sale = await Sale.create(
      {
        event_id,
        customer_id: customerRecord.id,
        cash_session_id: cashSession.id,
        user_id: userId,
        subtotal,
        discount_amount: discountAmount,
        discount_percent: discount_percent || 0,
        total,
        notes,
        status: "confirmed",
        unique_token: uniqueToken,
      },
      { transaction }
    );

    // Crear items
    await SaleItem.bulkCreate(
      saleItemsData.map((item) => ({ ...item, sale_id: sale.id })),
      { transaction }
    );

    // Crear pagos
    await Payment.bulkCreate(
      payments.map((payment) => ({
        ...payment,
        sale_id: sale.id,
      })),
      { transaction }
    );

    // Crear ticket de cocina
    const lastTicket = await KitchenTicket.findOne({
      order: [["number", "DESC"]],
      transaction,
    });

    const ticketNumber = lastTicket ? lastTicket.number + 1 : 1;

    await KitchenTicket.create(
      {
        sale_id: sale.id,
        number: ticketNumber,
      },
      { transaction }
    );

    await transaction.commit();

    // Obtener venta completa
    const completeSale = await Sale.findByPk(sale.id, {
      include: [
        { model: Event, as: "event" },
        { model: Customer, as: "customer" },
        {
          model: SaleItem,
          as: "items",
          include: [
            { model: Product, as: "product" },
            { model: Combo, as: "combo" },
          ],
        },
        { model: Payment, as: "payments" },
        { model: KitchenTicket, as: "kitchenTickets" },
      ],
    });

    await logAction(userId, "CREATE", "sales", sale.id);

    return completeSale;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

export const getSaleById = async (id) => {
  const sale = await Sale.findByPk(id, {
    include: [
      { model: Event, as: "event" },
      { model: Customer, as: "customer" },
      { model: User, as: "user" },
      {
        model: SaleItem,
        as: "items",
        include: [
          { model: Product, as: "product" },
          { model: Combo, as: "combo" },
        ],
      },
      { model: Payment, as: "payments" },
      { model: KitchenTicket, as: "kitchenTickets" },
    ],
  });

  if (!sale) {
    throw new Error("Venta no encontrada");
  }

  return sale;
};

export const cancelSale = async (id, userId) => {
  const sale = await Sale.findByPk(id);
  if (!sale) throw new Error("Venta no encontrada");

  if (sale.status === "cancelled") {
    throw new Error("La venta ya está cancelada");
  }

  await sale.update({ status: "cancelled" });
  await logAction(userId, "CANCEL", "sales", sale.id);

  return sale;
};

export const getTodaySales = async (userId) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const cashSession = await getOpenSession(userId);
  if (!cashSession) {
    return [];
  }

  return await Sale.findAll({
    where: {
      cash_session_id: cashSession.id,
      status: "confirmed",
      created_at: { [Op.gte]: today },
    },
    include: [
      { model: Customer, as: "customer" },
      {
        model: SaleItem,
        as: "items",
        include: [
          { model: Product, as: "product" },
          { model: Combo, as: "combo" },
        ],
      },
      { model: Payment, as: "payments" },
    ],
    order: [["created_at", "DESC"]],
  });
};

