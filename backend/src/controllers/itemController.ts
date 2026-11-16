import { Request, Response } from "express";
import { z } from "zod";
import { Category, ItemType, ItemStatus, TransactionStatus } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../middlewares/errorHandler";
import { canViewContact, sanitizeOwner } from "../utils/privacyHelper";

const createItemSchema = z.object({
  title: z.string().min(3, "Título deve ter no mínimo 3 caracteres"),
  description: z.string().min(5, "Descrição deve ter no mínimo 5 caracteres"),
  category: z.nativeEnum(Category, {
    errorMap: () => ({ message: "Categoria inválida (FERRAMENTAS, ELETRO, LIVROS, OUTROS)" }),
  }),
  type: z.nativeEnum(ItemType, {
    errorMap: () => ({ message: "Tipo inválido (EMPRESTIMO, DOACAO, TROCA)" }),
  }),
  imageUrl: z.string().url("URL de imagem inválida").optional().or(z.literal("")),
});

export class ItemController {
  async index(req: Request, res: Response) {
    const { category, type, search, status } = req.query;

    const where: any = {};

    if (category && Object.values(Category).includes(category as Category)) {
      where.category = category as Category;
    }

    if (type && Object.values(ItemType).includes(type as ItemType)) {
      where.type = type as ItemType;
    }

    if (status && Object.values(ItemStatus).includes(status as ItemStatus)) {
      where.status = status as ItemStatus;
    }

    if (search && typeof search === "string" && search.trim() !== "") {
      where.OR = [
        { title: { contains: search.trim(), mode: "insensitive" } },
        { description: { contains: search.trim(), mode: "insensitive" } },
      ];
    }

    const items = await prisma.item.findMany({
      where,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            neighborhood: true,
            phone: true,
          },
        },
        _count: {
          select: { transactions: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const currentUserId = req.user?.id;
    const currentUserRole = req.user?.role;

    // Respeito rigoroso à LGPD: sanitiza dados de contato
    const sanitizedItems = await Promise.all(
      items.map(async (item) => {
        const allowContact = await canViewContact(
          item.ownerId,
          item.id,
          currentUserId,
          currentUserRole
        );

        return {
          id: item.id,
          title: item.title,
          description: item.description,
          category: item.category,
          type: item.type,
          status: item.status,
          imageUrl: item.imageUrl,
          createdAt: item.createdAt,
          owner: sanitizeOwner(item.owner, allowContact),
        };
      })
    );

    return res.json(sanitizedItems);
  }

  async show(req: Request, res: Response) {
    const { id } = req.params;

    const item = await prisma.item.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            neighborhood: true,
            phone: true,
          },
        },
        transactions: {
          where: req.user ? { requesterId: req.user.id } : undefined,
          select: {
            id: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });

    if (!item) {
      throw new AppError("Item não encontrado.", 404);
    }

    const currentUserId = req.user?.id;
    const currentUserRole = req.user?.role;
    const allowContact = await canViewContact(
      item.ownerId,
      item.id,
      currentUserId,
      currentUserRole
    );

    return res.json({
      id: item.id,
      title: item.title,
      description: item.description,
      category: item.category,
      type: item.type,
      status: item.status,
      imageUrl: item.imageUrl,
      createdAt: item.createdAt,
      owner: sanitizeOwner(item.owner, allowContact),
      userTransactions: item.transactions || [],
    });
  }

  async create(req: Request, res: Response) {
    if (!req.user) {
      throw new AppError("Acesso não autorizado.", 401);
    }

    const validatedData = createItemSchema.parse(req.body);

    const item = await prisma.item.create({
      data: {
        title: validatedData.title.trim(),
        description: validatedData.description.trim(),
        category: validatedData.category,
        type: validatedData.type,
        imageUrl: validatedData.imageUrl || null,
        ownerId: req.user.id,
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            neighborhood: true,
          },
        },
      },
    });

    return res.status(201).json({
      message: "Item anunciado com sucesso no ReUsa!",
      item,
    });
  }

  async delete(req: Request, res: Response) {
    if (!req.user) {
      throw new AppError("Acesso não autorizado.", 401);
    }

    const { id } = req.params;

    const item = await prisma.item.findUnique({
      where: { id },
    });

    if (!item) {
      throw new AppError("Item não encontrado.", 404);
    }

    // Apenas o dono ou um ADMIN pode excluir o item
    if (item.ownerId !== req.user.id && req.user.role !== "ADMIN") {
      throw new AppError("Você não tem permissão para excluir este anúncio.", 403);
    }

    await prisma.item.delete({
      where: { id },
    });

    return res.json({ message: "Anúncio removido com sucesso." });
  }

  // Obter itens cadastrados pelo próprio usuário logado
  async getMyItems(req: Request, res: Response) {
    if (!req.user) {
      throw new AppError("Acesso não autorizado.", 401);
    }

    const items = await prisma.item.findMany({
      where: { ownerId: req.user.id },
      include: {
        transactions: {
          include: {
            requester: {
              select: {
                id: true,
                name: true,
                neighborhood: true,
                phone: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Como o usuário é o dono desses itens, ele pode ver o contato do solicitante caso a solicitação esteja ACEITA ou CONCLUIDA
    const formattedItems = items.map((item) => ({
      ...item,
      transactions: item.transactions.map((t) => ({
        id: t.id,
        status: t.status,
        startDate: t.startDate,
        endDate: t.endDate,
        createdAt: t.createdAt,
        requester: {
          id: t.requester.id,
          name: t.requester.name,
          neighborhood: t.requester.neighborhood,
          phone:
            t.status === TransactionStatus.ACEITO || t.status === TransactionStatus.CONCLUIDO
              ? t.requester.phone
              : null,
        },
      })),
    }));

    return res.json(formattedItems);
  }
}

