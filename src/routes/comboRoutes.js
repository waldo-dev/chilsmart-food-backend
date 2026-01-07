import express from "express";
import * as comboController from "../controllers/comboController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Rutas públicas (para POS)
router.get("/", comboController.getAllCombos);
router.get("/:id", comboController.getComboById);

// Rutas protegidas (admin)
router.use(authenticate);
router.use(requireRole("admin"));

router.post("/", comboController.createCombo);
router.put("/:id", comboController.updateCombo);
router.delete("/:id", comboController.deleteCombo);

export default router;

