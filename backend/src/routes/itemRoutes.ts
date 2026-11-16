import { Router } from "express";
import { ItemController } from "../controllers/itemController";
import { authMiddleware, optionalAuthMiddleware } from "../middlewares/authMiddleware";

const router = Router();
const itemController = new ItemController();

// GET /items (listagem pública ou contextualizada com filtros de busca/categoria/tipo)
router.get("/", optionalAuthMiddleware, (req, res, next) => {
  itemController.index(req, res).catch(next);
});

// GET /items/mine (itens criados pelo usuário logado com as solicitações recebidas)
router.get("/mine", authMiddleware, (req, res, next) => {
  itemController.getMyItems(req, res).catch(next);
});

// GET /items/:id (detalhes de um item)
router.get("/:id", optionalAuthMiddleware, (req, res, next) => {
  itemController.show(req, res).catch(next);
});

// POST /items (cadastrar novo item - autenticado)
router.post("/", authMiddleware, (req, res, next) => {
  itemController.create(req, res).catch(next);
});

// DELETE /items/:id (excluir anúncio - dono ou admin)
router.delete("/:id", authMiddleware, (req, res, next) => {
  itemController.delete(req, res).catch(next);
});

export default router;

