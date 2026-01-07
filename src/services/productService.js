import { Product, Category, ProductModifier, ProductEventPrice, Event } from "../models/index.js";
import { logAction } from "../utils/audit.js";
import { Op } from "sequelize";

// Categorías
export const getAllCategories = async () => {
  return await Category.findAll({
    where: { is_active: true },
    order: [["name", "ASC"]],
  });
};

export const createCategory = async (categoryData, userId) => {
  const category = await Category.create(categoryData);
  await logAction(userId, "CREATE", "categories", category.id);
  return category;
};

export const updateCategory = async (id, categoryData, userId) => {
  const category = await Category.findByPk(id);
  if (!category) throw new Error("Categoría no encontrada");

  await category.update(categoryData);
  await logAction(userId, "UPDATE", "categories", category.id);
  return category;
};

export const deleteCategory = async (id, userId) => {
  const category = await Category.findByPk(id);
  if (!category) throw new Error("Categoría no encontrada");

  await category.update({ is_active: false });
  await logAction(userId, "DELETE", "categories", category.id);
  return { message: "Categoría desactivada" };
};

// Productos
export const getAllProducts = async (filters = {}) => {
  const where = {};

  if (filters.category_id) {
    where.category_id = filters.category_id;
  }

  if (filters.is_active !== undefined) {
    where.is_active = filters.is_active;
  }

  if (filters.search) {
    where.name = { [Op.iLike]: `%${filters.search}%` };
  }

  return await Product.findAll({
    where,
    include: [
      { model: Category, as: "category", attributes: ["id", "name"] },
      { model: ProductModifier, as: "modifiers" },
    ],
    order: [["name", "ASC"]],
  });
};

export const getProductById = async (id) => {
  const product = await Product.findByPk(id, {
    include: [
      { model: Category, as: "category" },
      { model: ProductModifier, as: "modifiers" },
    ],
  });

  if (!product) {
    throw new Error("Producto no encontrado");
  }

  return product;
};

export const createProduct = async (productData, userId) => {
  const { modifiers, ...productInfo } = productData;

  const product = await Product.create(productInfo);

  if (modifiers && modifiers.length > 0) {
    await ProductModifier.bulkCreate(
      modifiers.map((mod) => ({ ...mod, product_id: product.id }))
    );
  }

  await logAction(userId, "CREATE", "products", product.id);
  return await getProductById(product.id);
};

export const updateProduct = async (id, productData, userId) => {
  const product = await Product.findByPk(id);
  if (!product) throw new Error("Producto no encontrado");

  const { modifiers, ...productInfo } = productData;

  await product.update(productInfo);

  if (modifiers !== undefined) {
    await ProductModifier.destroy({ where: { product_id: id } });
    if (modifiers.length > 0) {
      await ProductModifier.bulkCreate(
        modifiers.map((mod) => ({ ...mod, product_id: id }))
      );
    }
  }

  await logAction(userId, "UPDATE", "products", product.id);
  return await getProductById(id);
};

export const deleteProduct = async (id, userId) => {
  const product = await Product.findByPk(id);
  if (!product) throw new Error("Producto no encontrado");

  await product.update({ is_active: false });
  await logAction(userId, "DELETE", "products", product.id);
  return { message: "Producto desactivado" };
};

// Precios por evento
export const getProductEventPrice = async (productId, eventId) => {
  return await ProductEventPrice.findOne({
    where: { product_id: productId, event_id: eventId },
    include: [
      { model: Product, as: "product" },
      { model: Event, as: "event" },
    ],
  });
};

export const setProductEventPrice = async (productId, eventId, price, userId) => {
  const [eventPrice, created] = await ProductEventPrice.findOrCreate({
    where: { product_id: productId, event_id: eventId },
    defaults: { price },
  });

  if (!created) {
    await eventPrice.update({ price });
  }

  await logAction(userId, created ? "CREATE" : "UPDATE", "product_event_prices", eventPrice.id);
  return eventPrice;
};

export const getProductPriceForEvent = async (productId, eventId) => {
  const eventPrice = await ProductEventPrice.findOne({
    where: { product_id: productId, event_id: eventId },
  });

  if (eventPrice) {
    return parseFloat(eventPrice.price);
  }

  const product = await Product.findByPk(productId);
  return product ? parseFloat(product.base_price) : 0;
};

