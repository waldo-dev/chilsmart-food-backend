import bcrypt from "bcrypt";
import { User } from "../models/index.js";
import { logAction } from "../utils/audit.js";

export const getAllUsers = async () => {
  return await User.findAll({
    attributes: { exclude: ["password_hash"] },
    order: [["created_at", "DESC"]],
  });
};

export const getUserById = async (id) => {
  const user = await User.findByPk(id, {
    attributes: { exclude: ["password_hash"] },
  });

  if (!user) {
    throw new Error("Usuario no encontrado");
  }

  return user;
};

export const createUser = async (userData, adminId) => {
  const { name, email, password, role } = userData;

  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new Error("El email ya está registrado");
  }

  const password_hash = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password_hash,
    role: role || "cashier",
    is_active: true,
  });

  await logAction(adminId, "CREATE", "users", user.id);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    is_active: user.is_active,
  };
};

export const updateUser = async (id, userData, adminId) => {
  const user = await User.findByPk(id);

  if (!user) {
    throw new Error("Usuario no encontrado");
  }

  const updateData = { ...userData };

  if (userData.password) {
    updateData.password_hash = await bcrypt.hash(userData.password, 10);
    delete updateData.password;
  }

  await user.update(updateData);

  await logAction(adminId, "UPDATE", "users", user.id);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    is_active: user.is_active,
  };
};

export const deleteUser = async (id, adminId) => {
  const user = await User.findByPk(id);

  if (!user) {
    throw new Error("Usuario no encontrado");
  }

  await user.update({ is_active: false });
  await logAction(adminId, "DELETE", "users", user.id);

  return { message: "Usuario desactivado" };
};

