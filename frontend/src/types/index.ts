export type Role = "USER" | "ADMIN";

export type Category = "FERRAMENTAS" | "ELETRO" | "LIVROS" | "OUTROS";

export type ItemType = "EMPRESTIMO" | "DOACAO" | "TROCA";

export type ItemStatus = "DISPONIVEL" | "EMPRESTADO" | "FINALIZADO";

export type TransactionStatus = "PENDENTE" | "ACEITO" | "RECUSADO" | "CONCLUIDO";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  neighborhood: string;
  role: Role;
}

export interface ItemOwner {
  id: string;
  name: string;
  neighborhood: string;
  phone?: string | null;
  contactUnlocked?: boolean;
}

export interface Item {
  id: string;
  title: string;
  description: string;
  category: Category;
  type: ItemType;
  status: ItemStatus;
  imageUrl?: string | null;
  createdAt: string;
  owner: ItemOwner;
  userTransactions?: Array<{
    id: string;
    status: TransactionStatus;
    createdAt: string;
  }>;
}

export interface TransactionRequest {
  id: string;
  status: TransactionStatus;
  startDate?: string | null;
  endDate?: string | null;
  createdAt: string;
  item: {
    id: string;
    title: string;
    description: string;
    category: Category;
    type: ItemType;
    imageUrl?: string | null;
    owner: ItemOwner;
  };
}

export interface MyItemTransaction {
  id: string;
  status: TransactionStatus;
  startDate?: string | null;
  endDate?: string | null;
  createdAt: string;
  requester: {
    id: string;
    name: string;
    neighborhood: string;
    phone?: string | null;
  };
}

export interface MyItem extends Item {
  transactions: MyItemTransaction[];
}

