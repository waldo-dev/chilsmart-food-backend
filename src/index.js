import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { errorHandler } from "./middleware/errorHandler.js";

// Rutas
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import comboRoutes from "./routes/comboRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import cashSessionRoutes from "./routes/cashSessionRoutes.js";
import posRoutes from "./routes/posRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Rutas
app.get("/", (req, res) => {
  res.json({ message: "API funcionando", version: "1.0.0" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/combos", comboRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/cash-sessions", cashSessionRoutes);
app.use("/api/pos", posRoutes);
app.use("/api/reports", reportRoutes);

// Manejo de errores
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));
