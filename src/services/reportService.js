import {
  Sale,
  SaleItem,
  Payment,
  Product,
  Combo,
  Event,
} from "../models/index.js";
import { Op } from "sequelize";
import sequelize from "../config/database.js";

// Ventas por día
export const getSalesByDay = async (dateFrom, dateTo) => {
  const where = {
    status: "confirmed",
    created_at: {
      [Op.between]: [dateFrom, dateTo],
    },
  };

  const sales = await Sale.findAll({
    where,
    include: [
      { model: Event, as: "event" },
      { model: Payment, as: "payments" },
    ],
    order: [["created_at", "ASC"]],
  });

  // Agrupar por día
  const salesByDay = {};
  sales.forEach((sale) => {
    const date = sale.created_at.toISOString().split("T")[0];
    if (!salesByDay[date]) {
      salesByDay[date] = {
        date,
        totalSales: 0,
        totalAmount: 0,
        sales: [],
      };
    }
    salesByDay[date].totalSales += 1;
    salesByDay[date].totalAmount += parseFloat(sale.total);
    salesByDay[date].sales.push(sale);
  });

  return Object.values(salesByDay).map((day) => ({
    ...day,
    averageTicket: day.totalSales > 0 ? day.totalAmount / day.totalSales : 0,
  }));
};

// Ventas por evento
export const getSalesByEvent = async (eventId = null) => {
  const where = { status: "confirmed" };
  if (eventId) {
    where.event_id = eventId;
  }

  const sales = await Sale.findAll({
    where,
    include: [
      { model: Event, as: "event" },
      { model: Payment, as: "payments" },
    ],
    order: [["created_at", "DESC"]],
  });

  // Agrupar por evento
  const salesByEvent = {};
  sales.forEach((sale) => {
    const eventId = sale.event_id;
    if (!salesByEvent[eventId]) {
      salesByEvent[eventId] = {
        event: sale.event,
        totalSales: 0,
        totalAmount: 0,
        sales: [],
      };
    }
    salesByEvent[eventId].totalSales += 1;
    salesByEvent[eventId].totalAmount += parseFloat(sale.total);
    salesByEvent[eventId].sales.push(sale);
  });

  return Object.values(salesByEvent).map((event) => ({
    ...event,
    averageTicket: event.totalSales > 0 ? event.totalAmount / event.totalSales : 0,
  }));
};

// Ventas por producto
export const getSalesByProduct = async (dateFrom, dateTo, eventId = null) => {
  const saleWhere = {
    status: "confirmed",
    created_at: {
      [Op.between]: [dateFrom, dateTo],
    },
  };

  if (eventId) {
    saleWhere.event_id = eventId;
  }

  const saleItems = await SaleItem.findAll({
    include: [
      {
        model: Sale,
        as: "sale",
        where: saleWhere,
        include: [{ model: Event, as: "event" }],
      },
      { model: Product, as: "product", required: false },
      { model: Combo, as: "combo", required: false },
    ],
  });

  const productStats = {};

  saleItems.forEach((item) => {
    let key, name;
    if (item.product_id) {
      key = `product_${item.product_id}`;
      name = item.product?.name || "Producto eliminado";
    } else if (item.combo_id) {
      key = `combo_${item.combo_id}`;
      name = item.combo?.name || "Combo eliminado";
    } else {
      return;
    }

    if (!productStats[key]) {
      productStats[key] = {
        name,
        type: item.product_id ? "product" : "combo",
        totalQuantity: 0,
        totalRevenue: 0,
        sales: 0,
      };
    }

    productStats[key].totalQuantity += item.quantity;
    productStats[key].totalRevenue += parseFloat(item.total_price);
    productStats[key].sales += 1;
  });

  return Object.values(productStats).sort(
    (a, b) => b.totalRevenue - a.totalRevenue
  );
};

// Métodos de pago
export const getPaymentsByMethod = async (dateFrom, dateTo, eventId = null) => {
  const saleWhere = {
    status: "confirmed",
    created_at: {
      [Op.between]: [dateFrom, dateTo],
    },
  };

  if (eventId) {
    saleWhere.event_id = eventId;
  }

  const payments = await Payment.findAll({
    include: [
      {
        model: Sale,
        as: "sale",
        where: saleWhere,
        include: [{ model: Event, as: "event" }],
      },
    ],
  });

  const methodStats = {};

  payments.forEach((payment) => {
    const method = payment.method;
    if (!methodStats[method]) {
      methodStats[method] = {
        method,
        totalAmount: 0,
        count: 0,
      };
    }
    methodStats[method].totalAmount += parseFloat(payment.amount);
    methodStats[method].count += 1;
  });

  return Object.values(methodStats);
};

// Ticket promedio
export const getAverageTicket = async (dateFrom, dateTo, eventId = null) => {
  const where = {
    status: "confirmed",
    created_at: {
      [Op.between]: [dateFrom, dateTo],
    },
  };

  if (eventId) {
    where.event_id = eventId;
  }

  const result = await Sale.findAll({
    where,
    attributes: [
      [sequelize.fn("COUNT", sequelize.col("id")), "totalSales"],
      [sequelize.fn("SUM", sequelize.col("total")), "totalAmount"],
      [sequelize.fn("AVG", sequelize.col("total")), "averageTicket"],
      [sequelize.fn("MIN", sequelize.col("total")), "minTicket"],
      [sequelize.fn("MAX", sequelize.col("total")), "maxTicket"],
    ],
    raw: true,
  });

  return result[0] || {
    totalSales: 0,
    totalAmount: 0,
    averageTicket: 0,
    minTicket: 0,
    maxTicket: 0,
  };
};

// Reporte general
export const getGeneralReport = async (dateFrom, dateTo, eventId = null) => {
  const [salesByDay, salesByProduct, paymentsByMethod, averageTicket] =
    await Promise.all([
      getSalesByDay(dateFrom, dateTo),
      getSalesByProduct(dateFrom, dateTo, eventId),
      getPaymentsByMethod(dateFrom, dateTo, eventId),
      getAverageTicket(dateFrom, dateTo, eventId),
    ]);

  return {
    period: { dateFrom, dateTo, eventId },
    salesByDay,
    salesByProduct,
    paymentsByMethod,
    averageTicket,
  };
};

