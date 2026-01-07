import { AuditLog } from "../models/index.js";

export const logAction = async (userId, action, entity, entityId) => {
  try {
    await AuditLog.create({
      user_id: userId,
      action,
      entity,
      entity_id: entityId,
    });
  } catch (error) {
    console.error("Error al registrar auditoría:", error);
  }
};

