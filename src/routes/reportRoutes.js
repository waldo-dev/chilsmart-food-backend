import express from "express";
import * as reportController from "../controllers/reportController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticate);
router.use(requireRole("admin"));

router.get("/sales-by-day", reportController.getSalesByDay);
router.get("/sales-by-event", reportController.getSalesByEvent);
router.get("/sales-by-product", reportController.getSalesByProduct);
router.get("/payments-by-method", reportController.getPaymentsByMethod);
router.get("/average-ticket", reportController.getAverageTicket);
router.get("/general", reportController.getGeneralReport);
router.get("/export", reportController.exportReport);

export default router;

