import express from "express";
import cors from "cors";
import routes from "./routes";
import { errorHandler } from "./middlewares/errorHandler";

export const app = express();

// Segurança: Oculta o cabeçalho X-Powered-By para evitar fingerprinting de servidor
app.disable("x-powered-by");

const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);

app.use(express.json());

// Rotas da API
app.use(routes);

// Middleware global de tratamento de erros
app.use(errorHandler);
