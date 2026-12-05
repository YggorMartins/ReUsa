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

  if (err.name === "PrismaClientInitializationError") {
    console.error("[DatabaseError]: Falha ao inicializar o banco SQLite.", err);
    return res.status(503).json({
      status: "error",
      message: "Não foi possível inicializar o banco de dados local.",
    });
  }

  console.error("[ServerError]:", err);

  return res.status(500).json({
    status: "error",
    message: "Erro interno do servidor",
  });
}
