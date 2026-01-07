import { Customer, Sale, Event } from "../models/index.js";
import { logAction } from "../utils/audit.js";
import { Op } from "sequelize";

export const getAllCustomers = async (filters = {}) => {
  const where = {};

  if (filters.search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${filters.search}%` } },
      { phone: { [Op.iLike]: `%${filters.search}%` } },
    ];
  }

  return await Customer.findAll({
    where,
    include: [
      {
        model: Sale,
        as: "sales",
        attributes: ["id", "total", "created_at"],
        limit: 10,
        order: [["created_at", "DESC"]],
      },
    ],
    order: [["name", "ASC"]],
  });
};

export const getCustomerById = async (id) => {
  const customer = await Customer.findByPk(id, {
    include: [
      {
        model: Sale,
        as: "sales",
        include: [
          { model: Event, as: "event" },
        ],
        order: [["created_at", "DESC"]],
      },
    ],
  });

  if (!customer) {
    throw new Error("Cliente no encontrado");
  }

  return customer;
};

export const createCustomer = async (customerData, userId) => {
  const customer = await Customer.create(customerData);
  await logAction(userId, "CREATE", "customers", customer.id);
  return customer;
};

export const updateCustomer = async (id, customerData, userId) => {
  const customer = await Customer.findByPk(id);
  if (!customer) throw new Error("Cliente no encontrado");

  await customer.update(customerData);
  await logAction(userId, "UPDATE", "customers", customer.id);
  return customer;
};

export const getOrCreateCustomer = async (customerData, userId) => {
  if (customerData.id) {
    return await getCustomerById(customerData.id);
  }

  if (customerData.phone) {
    const existing = await Customer.findOne({
      where: { phone: customerData.phone },
    });

    if (existing) {
      return existing;
    }
  }

  return await createCustomer(customerData, userId);
};

