import express from "express";
import * as productController from "../controllers/productController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Rutas públicas (para POS)
router.get("/", productController.getAllProducts);
router.get("/:id", productController.getProductById);
router.get("/price/event", productController.getProductPriceForEvent);

// Rutas protegidas (admin)
router.use(authenticate);
router.use(requireRole("admin"));

// Categorías
router.get("/categories/all", productController.getAllCategories);
router.post("/categories", productController.createCategory);
router.put("/categories/:id", productController.updateCategory);
router.delete("/categories/:id", productController.deleteCategory);

// Productos
router.post("/", productController.createProduct);
router.put("/:id", productController.updateProduct);
router.delete("/:id", productController.deleteProduct);

// Precios por evento
router.post("/event-price", productController.setProductEventPrice);

export default router;

