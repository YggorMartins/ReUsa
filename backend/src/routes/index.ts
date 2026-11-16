import { Router } from "express";
import authRoutes from "./authRoutes";
import itemRoutes from "./itemRoutes";
import transactionRoutes from "./transactionRoutes";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    app: "ReUsa API",
    neighborhood: "Vida Nova IV - Barretos/SP",
    timestamp: new Date().toISOString(),
  });
});

router.use("/auth", authRoutes);
router.use("/items", itemRoutes);
router.use("/transactions", transactionRoutes);

export default router;

