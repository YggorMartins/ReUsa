export const Role = {
  USER: "USER",
  ADMIN: "ADMIN",
} as const;
export type Role = (typeof Role)[keyof typeof Role];

export const Category = {
  FERRAMENTAS: "FERRAMENTAS",
  ELETRO: "ELETRO",
  LIVROS: "LIVROS",
  OUTROS: "OUTROS",
} as const;
export type Category = (typeof Category)[keyof typeof Category];

export const ItemType = {
  EMPRESTIMO: "EMPRESTIMO",
  DOACAO: "DOACAO",
  TROCA: "TROCA",
} as const;
export type ItemType = (typeof ItemType)[keyof typeof ItemType];

export const ItemStatus = {
  DISPONIVEL: "DISPONIVEL",
  EMPRESTADO: "EMPRESTADO",
  FINALIZADO: "FINALIZADO",
} as const;
export type ItemStatus = (typeof ItemStatus)[keyof typeof ItemStatus];

export const TransactionStatus = {
  PENDENTE: "PENDENTE",
  ACEITO: "ACEITO",
  RECUSADO: "RECUSADO",
  CONCLUIDO: "CONCLUIDO",
} as const;
export type TransactionStatus =
  (typeof TransactionStatus)[keyof typeof TransactionStatus];
