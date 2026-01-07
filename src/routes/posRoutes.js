import express from "express";
import * as posController from "../controllers/posController.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticate);

router.get("/today", posController.getTodaySales);
router.get("/:id", posController.getSaleById);
router.get("/:id/kitchen-ticket", posController.getKitchenTicket);
router.post("/", posController.createSale);
router.post("/:id/cancel", posController.cancelSale);

export default router;

