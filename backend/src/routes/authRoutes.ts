import { Router } from "express";
import { AuthController } from "../controllers/authController";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = Router();
const authController = new AuthController();

// POST /auth/register
router.post("/register", (req, res, next) => {
  authController.register(req, res).catch(next);
});

// POST /auth/login
router.post("/login", (req, res, next) => {
  authController.login(req, res).catch(next);
});

// GET /auth/me (autenticado)
router.get("/me", authMiddleware, (req, res, next) => {
  authController.getMe(req, res).catch(next);
});

export default router;

