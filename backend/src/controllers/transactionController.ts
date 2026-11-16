import { Request, Response } from "express";
import { z } from "zod";
import { TransactionStatus, ItemStatus, ItemType } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../middlewares/errorHandler";

const createTransactionSchema = z.object({
  itemId: z.string().uuid("ID do item inválido"),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
});

const updateStatusSchema = z.object({
  status: z.nativeEnum(TransactionStatus, {
    errorMap: () => ({ message: "Status inválido (PENDENTE, ACEITO, RECUSADO, CONCLUIDO)" }),
  }),
});

export class TransactionController {
  // Solicitar item (Empréstimo, Doação ou Troca)
  async create(req: Request, res: Response) {
    if (!req.user) {
      throw new AppError("Acesso não autorizado.", 401);
    }

    const { itemId, startDate, endDate } = createTransactionSchema.parse(req.body);

    const item = await prisma.item.findUnique({
      where: { id: itemId },
    });

    if (!item) {
      throw new AppError("Item não encontrado.", 404);
    }

    if (item.ownerId === req.user.id) {
      throw new AppError("Você não pode solicitar o seu próprio item.", 400);
    }

    if (item.status !== ItemStatus.DISPONIVEL) {
      throw new AppError("Este item não está disponível no momento.", 400);
    }

    // Verificar se já existe solicitação pendente do mesmo usuário para este item
    const existingPending = await prisma.transaction.findFirst({
      where: {
        itemId,
        requesterId: req.user.id,
        status: TransactionStatus.PENDENTE,
      },
    });

    if (existingPending) {
      throw new AppError("Você já tem uma solicitação pendente para este item.", 400);
    }

    const transaction = await prisma.transaction.create({
      data: {
        itemId,
        requesterId: req.user.id,
        status: TransactionStatus.PENDENTE,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
      },
      include: {
        item: {
          select: {
            id: true,
            title: true,
            category: true,
            type: true,
          },
        },
      },
    });

    return res.status(201).json({
      message: "Solicitação enviada com sucesso! Aguarde a aprovação do vizinho.",
      transaction,
    });
  }

  // Atualizar status (Aceitar, Recusar ou Concluir)
  async updateStatus(req: Request, res: Response) {
    if (!req.user) {
      throw new AppError("Acesso não autorizado.", 401);
    }

    const { id } = req.params;
    const { status } = updateStatusSchema.parse(req.body);

    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        item: true,
        requester: {
          select: {
            id: true,
            name: true,
            phone: true,
            neighborhood: true,
          },
        },
      },
    });

    if (!transaction) {
      throw new AppError("Solicitação não encontrada.", 404);
    }

    const isOwner = transaction.item.ownerId === req.user.id;
    const isRequester = transaction.requesterId === req.user.id;
    const isAdmin = req.user.role === "ADMIN";

    // Regras de autorização por status
    if (status === TransactionStatus.ACEITO || status === TransactionStatus.RECUSADO) {
      if (!isOwner && !isAdmin) {
        throw new AppError("Apenas o proprietário do item pode aceitar ou recusar solicitações.", 403);
      }
    } else if (status === TransactionStatus.CONCLUIDO) {
      if (!isOwner && !isRequester && !isAdmin) {
        throw new AppError("Apenas as partes envolvidas podem concluir a solicitação.", 403);
      }
    }

    // Executa a transação no banco de dados e atualiza o status do item de forma coordenada
    const updatedTransaction = await prisma.$transaction(async (tx) => {
      const updated = await tx.transaction.update({
        where: { id },
        data: { status },
        include: {
          item: true,
          requester: {
            select: {
              id: true,
              name: true,
              phone: true,
              neighborhood: true,
            },
          },
        },
      });

      // Atualiza o status do item de acordo com a transação
      if (status === TransactionStatus.ACEITO) {
        if (transaction.item.type === ItemType.EMPRESTIMO) {
          await tx.item.update({
            where: { id: transaction.itemId },
            data: { status: ItemStatus.EMPRESTADO },
          });
        } else if (transaction.item.type === ItemType.DOACAO) {
          await tx.item.update({
            where: { id: transaction.itemId },
            data: { status: ItemStatus.FINALIZADO },
          });
        }
      } else if (status === TransactionStatus.CONCLUIDO) {
        if (transaction.item.type === ItemType.EMPRESTIMO) {
          // Quando empréstimo é concluído, o item fica disponível novamente
          await tx.item.update({
            where: { id: transaction.itemId },
            data: { status: ItemStatus.DISPONIVEL },
          });
        } else {
          await tx.item.update({
            where: { id: transaction.itemId },
            data: { status: ItemStatus.FINALIZADO },
          });
        }
      }

      return updated;
    });

    return res.json({
      message: `Status da solicitação atualizado para ${status}.`,
      transaction: updatedTransaction,
    });
  }

  // Listar solicitações que eu fiz (Meus Empréstimos Solicitados)
  async getMyRequests(req: Request, res: Response) {
    if (!req.user) {
      throw new AppError("Acesso não autorizado.", 401);
    }

    const requests = await prisma.transaction.findMany({
      where: { requesterId: req.user.id },
      include: {
        item: {
          include: {
            owner: {
              select: {
                id: true,
                name: true,
                neighborhood: true,
                phone: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // LGPD: Se o status for ACEITO ou CONCLUIDO, expõe o telefone do dono. Caso contrário, omite.
    const formattedRequests = requests.map((reqItem) => {
      const isAcceptedOrDone =
        reqItem.status === TransactionStatus.ACEITO ||
        reqItem.status === TransactionStatus.CONCLUIDO;

      return {
        id: reqItem.id,
        status: reqItem.status,
        startDate: reqItem.startDate,
        endDate: reqItem.endDate,
        createdAt: reqItem.createdAt,
        item: {
          id: reqItem.item.id,
          title: reqItem.item.title,
          description: reqItem.item.description,
          category: reqItem.item.category,
          type: reqItem.item.type,
          imageUrl: reqItem.item.imageUrl,
          owner: {
            id: reqItem.item.owner.id,
            name: reqItem.item.owner.name,
            neighborhood: reqItem.item.owner.neighborhood,
            // Contato só visível se aprovado
            phone: isAcceptedOrDone ? reqItem.item.owner.phone : null,
            contactUnlocked: isAcceptedOrDone,
          },
        },
      };
    });

    return res.json(formattedRequests);
  }
}

