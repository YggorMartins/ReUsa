import dotenv from "dotenv";
dotenv.config();

import {
  PrismaClient,
  Category,
  ItemType,
  ItemStatus,
  Role,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log(
    "🌱 Iniciando seed de dados demonstrativos para Derby Clube (Barretos/SP)...",
  );

  // Limpeza prévia de registros demonstrativos
  await prisma.review.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.item.deleteMany();
  await prisma.user.deleteMany();

  const seedPassword = process.env.SEED_DEFAULT_PASSWORD || "dev_demo_password";
  const passwordHash = await bcrypt.hash(seedPassword, 10);

  // Criando moradores fictícios para demonstração comunitária
  const userMaria = await prisma.user.create({
    data: {
      name: "Dona Maria Silva",
      email: "maria.silva@exemplo.local",
      passwordHash,
      phone: "(17) 99711-0000",
      neighborhood: "Derby Clube",
      role: Role.USER,
    },
  });

  const userCarlos = await prisma.user.create({
    data: {
      name: "Carlos Pedreiro",
      email: "carlos.pedreiro@exemplo.local",
      passwordHash,
      phone: "(17) 98122-0000",
      neighborhood: "Derby Clube",
      role: Role.USER,
    },
  });

  const userAna = await prisma.user.create({
    data: {
      name: "Professora Ana",
      email: "ana.professora@exemplo.local",
      passwordHash,
      phone: "(17) 99144-0000",
      neighborhood: "Derby Clube",
      role: Role.USER,
    },
  });

  // Criando itens de uso ocasional demonstrativos
  const item1 = await prisma.item.create({
    data: {
      title: "Furadeira de Impacto Bosch 650W com Brocas",
      description:
        "Em perfeito estado. Acompanha maleta e jogo com 10 brocas para alvenaria e madeira. Ideal para instalar prateleiras e quadros.",
      category: Category.FERRAMENTAS,
      type: ItemType.EMPRESTIMO,
      status: ItemStatus.DISPONIVEL,
      ownerId: userCarlos.id,
      imageUrl:
        "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80",
    },
  });

  const item2 = await prisma.item.create({
    data: {
      title: "Escada de Alumínio Articulada 4x3 (12 Degraus)",
      description:
        "Escada dobrável multifuncional, suporta até 150kg. Ótima para podar árvores ou pintar forro.",
      category: Category.FERRAMENTAS,
      type: ItemType.EMPRESTIMO,
      status: ItemStatus.DISPONIVEL,
      ownerId: userCarlos.id,
      imageUrl:
        "https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=800&q=80",
    },
  });

  const item3 = await prisma.item.create({
    data: {
      title: "Batedeira Planetária Arno 500W",
      description:
        "Usada poucas vezes. Perfeita para quem vai fazer bolos ou massas de festa no fim de semana.",
      category: Category.ELETRO,
      type: ItemType.EMPRESTIMO,
      status: ItemStatus.DISPONIVEL,
      ownerId: userMaria.id,
      imageUrl:
        "https://images.unsplash.com/photo-1594385208974-2e75f8d7bb48?auto=format&fit=crop&w=800&q=80",
    },
  });

  const item4 = await prisma.item.create({
    data: {
      title: "Kit Livros Ensino Médio & Pré-Vestibular",
      description:
        "Coleção completa com 5 apostilas e livros didáticos de Matemática, Física e Química. Para doação!",
      category: Category.LIVROS,
      type: ItemType.DOACAO,
      status: ItemStatus.DISPONIVEL,
      ownerId: userAna.id,
      imageUrl:
        "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80",
    },
  });

  const item5 = await prisma.item.create({
    data: {
      title: "Cortador de Grama Elétrico Tramontina",
      description:
        "Potência 1100W, com cesto coletor. Disponível para quem precisa aparar o quintal no bairro.",
      category: Category.OUTROS,
      type: ItemType.EMPRESTIMO,
      status: ItemStatus.DISPONIVEL,
      ownerId: userCarlos.id,
      imageUrl:
        "https://images.unsplash.com/photo-1592417817098-8f3d6910985c?auto=format&fit=crop&w=800&q=80",
    },
  });

  console.log("✅ Seed demonstrativo concluído com sucesso!");
  console.log(
    `📦 Itens criados: ${item1.title}, ${item2.title}, ${item3.title}, ${item4.title}, ${item5.title}`,
  );
}

main()
  .catch((e) => {
    console.error("Erro ao rodar seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
