import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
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

app.use(["/auth", "/items", "/transactions", "/health"], (_req, res) => {
  res.status(404).json({ status: "error", message: "Rota da API não encontrada." });
});

const frontendDist = process.env.FRONTEND_DIST || [
  path.resolve(__dirname, "../../../frontend/dist"),
  path.resolve(__dirname, "../../frontend/dist"),
].find((candidate) => fs.existsSync(path.join(candidate, "index.html")));

if (frontendDist && fs.existsSync(path.join(frontendDist, "index.html"))) {
  app.use(express.static(frontendDist));
  app.get("*", (req, res, next) => {
    if (
      ["/auth", "/items", "/transactions", "/health"].some(
        (apiPath) => req.path === apiPath || req.path.startsWith(`${apiPath}/`),
      )
    ) {
      return next();
    }

    return res.sendFile(path.join(frontendDist, "index.html"));
  });
}

// Middleware global de tratamento de erros
app.use(errorHandler);
