import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: "error",
      message: err.message,
    });
  }

  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map((e) => ({
      field: e.path.join("."),
      message: e.message,
    }));

    return res.status(400).json({
      status: "validation_error",
      message: "Dados de entrada inválidos",
      errors: formattedErrors,
    });
  }

  // Tratamento seguro para erros de inicialização e conexão com o banco de dados (Prisma)
  if (
    (err as any)?.code === "P1001" ||
    err.name === "PrismaClientInitializationError" ||
    err.message?.includes("Can't reach database server")
  ) {
    console.error("[DatabaseError]: Servidor de banco de dados inacessível em localhost:5432.");
    return res.status(503).json({
      status: "error",
      message: "O banco de dados PostgreSQL está offline. Certifique-se de que o Docker Desktop ou o serviço do PostgreSQL está ativo.",
    });
  }

  console.error("[ServerError]:", err);

  return res.status(500).json({
    status: "error",
    message: "Erro interno do servidor",
  });
}
