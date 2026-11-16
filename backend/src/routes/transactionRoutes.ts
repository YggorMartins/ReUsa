import { Router } from "express";
import { TransactionController } from "../controllers/transactionController";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = Router();
const transactionController = new TransactionController();

// Todas as rotas de transação requerem autenticação
router.use(authMiddleware);

// POST /transactions (solicitar empréstimo, doação ou troca)
router.post("/", (req, res, next) => {
  transactionController.create(req, res).catch(next);
});

// GET /transactions/me (listar minhas solicitações efetuadas)
router.get("/me", (req, res, next) => {
  transactionController.getMyRequests(req, res).catch(next);
});

// PATCH /transactions/:id/status (aprovar, recusar ou concluir solicitação)
router.patch("/:id/status", (req, res, next) => {
  transactionController.updateStatus(req, res).catch(next);
});

export default router;

