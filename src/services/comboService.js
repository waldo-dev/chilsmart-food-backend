import { Combo, ComboItem, Product } from "../models/index.js";
import { logAction } from "../utils/audit.js";

export const getAllCombos = async (filters = {}) => {
  const where = {};

  if (filters.is_active !== undefined) {
    where.is_active = filters.is_active;
  }

  return await Combo.findAll({
    where,
    include: [
      {
        model: ComboItem,
        as: "items",
        include: [{ model: Product, as: "product" }],
      },
    ],
    order: [["name", "ASC"]],
  });
};

export const getComboById = async (id) => {
  const combo = await Combo.findByPk(id, {
    include: [
      {
        model: ComboItem,
        as: "items",
        include: [{ model: Product, as: "product" }],
      },
    ],
  });

  if (!combo) {
    throw new Error("Combo no encontrado");
  }

  return combo;
};

export const createCombo = async (comboData, userId) => {
  const { items, ...comboInfo } = comboData;

  if (!items || items.length === 0) {
    throw new Error("Un combo debe tener al menos un producto");
  }

  const combo = await Combo.create(comboInfo);

  await ComboItem.bulkCreate(
    items.map((item) => ({
      ...item,
      combo_id: combo.id,
    }))
  );

  await logAction(userId, "CREATE", "combos", combo.id);
  return await getComboById(combo.id);
};

export const updateCombo = async (id, comboData, userId) => {
  const combo = await Combo.findByPk(id);
  if (!combo) throw new Error("Combo no encontrado");

  const { items, ...comboInfo } = comboData;

  await combo.update(comboInfo);

  if (items !== undefined) {
    if (items.length === 0) {
      throw new Error("Un combo debe tener al menos un producto");
    }

    await ComboItem.destroy({ where: { combo_id: id } });
    await ComboItem.bulkCreate(
      items.map((item) => ({
        ...item,
        combo_id: id,
      }))
    );
  }

  await logAction(userId, "UPDATE", "combos", combo.id);
  return await getComboById(id);
};

export const deleteCombo = async (id, userId) => {
  const combo = await Combo.findByPk(id);
  if (!combo) throw new Error("Combo no encontrado");

  await combo.update({ is_active: false });
  await logAction(userId, "DELETE", "combos", combo.id);
  return { message: "Combo desactivado" };
};

