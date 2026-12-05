import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { AppError } from "../middlewares/errorHandler";

const JWT_SECRET =
  process.env.JWT_SECRET || "reusa_super_secret_jwt_token_barretos_vidanova4";
const JWT_EXPIRES_IN: jwt.SignOptions["expiresIn"] =
  (process.env.JWT_EXPIRES_IN as any) || "7d";

const registerSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
  phone: z.string().min(8, "Telefone de contato inválido"),
  neighborhood: z.string().default("Derby Clube"),
});

const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

export class AuthController {
  async register(req: Request, res: Response) {
    const validatedData = registerSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email.toLowerCase().trim() },
    });

    if (existingUser) {
      throw new AppError(
        "Já existe uma conta cadastrada com este e-mail.",
        409,
      );
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(validatedData.password, saltRounds);

    const user = await prisma.user.create({
      data: {
        name: validatedData.name.trim(),
        email: validatedData.email.toLowerCase().trim(),
        passwordHash,
        phone: validatedData.phone.trim(),
        neighborhood: validatedData.neighborhood || "Derby Clube",
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        neighborhood: true,
        role: true,
        createdAt: true,
      },
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN },
    );

    return res.status(201).json({
      message: "Usuário cadastrado com sucesso no ReUsa!",
      user,
      token,
    });
  }

  async login(req: Request, res: Response) {
    const validatedData = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: validatedData.email.toLowerCase().trim() },
    });

    if (!user) {
      throw new AppError(
        "Credenciais inválidas. Verifique e-mail e senha.",
        401,
      );
    }

    const passwordMatch = await bcrypt.compare(
      validatedData.password,
      user.passwordHash,
    );

    if (!passwordMatch) {
      throw new AppError(
        "Credenciais inválidas. Verifique e-mail e senha.",
        401,
      );
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN },
    );

    return res.json({
      message: "Login efetuado com sucesso!",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        neighborhood: user.neighborhood,
        role: user.role,
        createdAt: user.createdAt,
      },
      token,
    });
  }

  async getMe(req: Request, res: Response) {
    if (!req.user) {
      throw new AppError("Não autenticado", 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        neighborhood: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new AppError("Usuário não encontrado.", 404);
    }

    return res.json({ user });
  }
}
