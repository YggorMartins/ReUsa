import dotenv from "dotenv";
dotenv.config();

import bcrypt from "bcryptjs";
import { prisma } from "../src/config/prisma";

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const rawPassword = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "Administrador";

  if (!email || !rawPassword) {
    console.error(
      "❌ ERRO DE SEGURANÇA: ADMIN_EMAIL e ADMIN_PASSWORD não foram configurados no arquivo .env",
    );
    console.log(
      "👉 Adicione as seguintes variáveis no seu arquivo .env privado:",
    );
    console.log('   ADMIN_EMAIL="seu-email@dominio.com"');
    console.log('   ADMIN_PASSWORD="sua-senha-segura"');
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(rawPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: email.toLowerCase().trim() },
    update: {
      name,
      passwordHash,
      role: "ADMIN",
      neighborhood: "Derby Clube",
    },
    create: {
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      phone: "(17) 99999-0000",
      neighborhood: "Derby Clube",
      role: "ADMIN",
    },
  });

  console.log("\n=======================================================");
  console.log("✅ Usuário Administrador configurado com sucesso no banco!");
  console.log("=======================================================");
  console.log(`👤 Nome:         ${admin.name}`);
  console.log(`📧 E-mail:       ${admin.email}`);
  console.log(`🛡️  Perfil:       ${admin.role}`);
  console.log(`📍 Bairro:       ${admin.neighborhood}`);
  console.log("=======================================================\n");
}

main()
  .catch((e) => {
    console.error("Erro ao configurar usuário administrador:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
