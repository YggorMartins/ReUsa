import { prisma } from "../config/prisma";
import { User } from "@prisma/client";
import { TransactionStatus } from "../constants";

/**
 * Função que verifica se o usuário autenticado tem permissão para visualizar o telefone
 * do proprietário de um determinado item (LGPD Compliance).
 * Regra: Contato só é visível para o próprio dono, para Administradores, ou se houver
 * uma solicitação explicitamente aceita ou concluída entre eles.
 */
export async function canViewContact(
  ownerId: string,
  itemId: string,
  currentUserId?: string,
  currentUserRole?: string
): Promise<boolean> {
  if (!currentUserId) return false;
  if (currentUserId === ownerId) return true;
  if (currentUserRole === "ADMIN") return true;

  const acceptedTransaction = await prisma.transaction.findFirst({
    where: {
      itemId,
      requesterId: currentUserId,
      status: { in: [TransactionStatus.ACEITO, TransactionStatus.CONCLUIDO] },
    },
  });

  return !!acceptedTransaction;
}

/**
 * Sanitiza o objeto User para remover dados sensíveis respeitando a LGPD.
 */
export function sanitizeOwner(
  owner: Partial<User> & { id: string; name: string; neighborhood: string; phone?: string },
  allowContact: boolean
) {
  return {
    id: owner.id,
    name: owner.name,
    neighborhood: owner.neighborhood,
    // Se não autorizado, o telefone não é revelado
    phone: allowContact ? owner.phone : null,
    contactUnlocked: allowContact,
  };
}

