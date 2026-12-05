import dotenv from "dotenv";
dotenv.config();

import { app } from "./app";
import { prisma } from "./config/prisma";

const PORT = process.env.PORT || 3333;

app.listen(PORT, async () => {
  console.log(`\n======================================================`);
  console.log(`🚀 Servidor ReUsa API rodando em http://localhost:${PORT}`);
  console.log(`🌱 Foco comunitário: Bairro Derby Clube - Barretos/SP`);
  console.log(`======================================================\n`);

  try {
    await prisma.$connect();
    console.log(
      `✅ [Banco de Dados]: Conexão com o PostgreSQL estabelecida com sucesso!\n`,
    );
  } catch (error) {
    console.log(
      `⚠️  [Banco de Dados]: Não foi possível conectar ao PostgreSQL na porta 5432.`,
    );
    console.log(`👉 Para ativar o banco de dados:`);
    console.log(`   1. Abra o aplicativo Docker Desktop no Windows`);
    console.log(`   2. Execute na raiz do projeto: docker compose up -d`);
    console.log(
      `   3. Execute as migrações: npx prisma migrate dev --name init\n`,
    );
  }
});
