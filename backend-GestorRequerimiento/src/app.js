import express from "express";
import cors from "cors";
import morgan from "morgan";
import testRoutes from "./routes/testRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import providerRoutes from "./routes/providerRoutes.js";
import materialRoutes from "./routes/materialRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

const app = express();

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API backend operativa",
    data: {
      service: "backend-GestorRequerimiento",
      version: "1.0.0"
    }
  });
});

app.use("/api", testRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/providers", providerRoutes);
app.use("/api/materials", materialRoutes);
app.use("/api/orders", orderRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Ruta no encontrada",
    data: null
  });
});

app.use((error, req, res, next) => {
  console.error("Error global:", error);

  res.status(500).json({
    success: false,
    message: "Error interno del servidor",
    data: null
  });
});

export default app;
