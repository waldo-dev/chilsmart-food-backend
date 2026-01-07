import express from "express";
import * as cashSessionController from "../controllers/cashSessionController.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticate);

router.get("/open", cashSessionController.getOpenSession);
router.get("/", cashSessionController.getAllSessions);
router.get("/:id", cashSessionController.getSessionById);
router.post("/open", cashSessionController.openSession);
router.post("/:id/close", cashSessionController.closeSession);

export default router;

