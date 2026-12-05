# ♻️ ReUsa - Plataforma Comunitária de Economia Compartilhada

> **Bairro Derby Clube — Barretos / SP**

O **ReUsa** é uma aplicação web/mobile desenvolvida para conectar vizinhos do bairro Derby Clube, viabilizando o empréstimo temporário de ferramentas, eletrodomésticos, doação de livros e troca de utilidades de uso ocasional. O projeto promove a sustentabilidade, o senso comunitário e a economia financeira para as famílias da comunidade.

---

## 🛠️ Stack Tecnológica

- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS + Lucide Icons
- **Backend:** Node.js + Express + TypeScript
- **Banco de Dados & ORM:** PostgreSQL + Prisma ORM
- **Autenticação:** JSON Web Token (JWT) com Hashing bcryptjs (Salt 10)
- **Validação de Schemas:** Zod
- **Privacidade & Compliance:** Arquitetura orientada à LGPD (Lei Geral de Proteção de Dados)

---

## 🏛️ Arquitetura do Projeto

```text
ReUsa/
├── docker-compose.yml          # Container PostgreSQL 16 pronto para uso
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Modelagem do banco (User, Item, Transaction, Review)
│   │   ├── seed.ts             # Dados demonstrativos de teste para o Derby Clube
│   │   └── create-admin.ts     # Script de criacao de administrador via variaveis de ambiente
│   ├── src/
│   │   ├── @types/             # Extensoes de tipagem do Express (Request.user)
│   │   ├── config/             # Instancia do Prisma Client
│   │   ├── controllers/        # Controladores (Auth, Item, Transaction)
│   │   ├── middlewares/        # Auth JWT, tratamento global de erros (Zod/AppError)
│   │   ├── routes/             # Definicao e agrupamento de rotas REST
│   │   ├── utils/              # Helper de privacidade LGPD (canViewContact, sanitizeOwner)
│   │   ├── app.ts              # Configuracao do Express, CORS e Seguranca
│   │   └── server.ts           # Ponto de inicializacao do servidor HTTP
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── components/         # Header, ItemCard, ItemGrid, Modais (Criacao, Solicitacao, Auth)
    │   ├── contexts/           # AuthContext (gerenciamento global de sessao)
    │   ├── pages/              # FeedPage (Mural do bairro), DashboardPage (Painel do morador)
    │   ├── services/           # Instancia Axios com interceptors de JWT
    │   ├── types/              # Definicoes de tipos TypeScript compartilhadas
    │   ├── App.tsx             # Layout principal e navegacao entre abas
    │   ├── main.tsx
    │   └── index.css           # Configuracao base do Tailwind CSS
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.ts
```

---

## 🔒 Princípios de Usabilidade e LGPD

1. **Acessibilidade para Usuários Leigos:** Interface limpa, com textos diretos em português, botões com alto contraste e badges visuais por categoria e tipo de item.
2. **Proteção Rigorosa de Contato (LGPD):** O telefone e dados de contato dos usuários **nunca** são expostos na listagem pública ou nos detalhes de anúncios.
3. **Desbloqueio Seguro por Aceite Mútuo:** O número de telefone/WhatsApp do solicitante e do anunciante só é compartilhado **após** o proprietário aprovar explicitamente a solicitação no seu painel.

---

## 🚀 Como Executar o Projeto Passo a Passo

### Pré-requisitos

- Node.js (versão 18 ou superior)
- Docker e Docker Compose (para subir o banco PostgreSQL) ou um servidor PostgreSQL local

---

### 1️⃣ Subir o Banco de Dados (PostgreSQL)

Na raiz do projeto (`ReUsa/`):

```bash
docker compose up -d
```

> O container `reusa_postgres` será iniciado na porta padrão `5432` com as credenciais configuradas no seu arquivo `.env` privado.

---

### 2️⃣ Inicializar o Backend

1. Entre na pasta do backend:

```bash
cd backend
```

2. Instale as dependências:

```bash
npm install
```

3. Crie o seu arquivo de variáveis de ambiente `.env` (a partir do `.env.example`) e configure suas chaves seguras:

```bash
cp .env.example .env
```

4. Crie e aplique as migrações do banco de dados:

```bash
npx prisma migrate dev --name init
```

5. _(Opcional)_ Popule o banco com dados demonstrativos de exemplo:

```bash
npm run prisma:seed
```

6. _(Opcional)_ Para criar um usuário Administrador personalizado, defina `ADMIN_EMAIL` e `ADMIN_PASSWORD` no `.env` e execute:

```bash
npm run create:admin
```

7. Inicie a API em modo desenvolvimento:

```bash
npm run dev
```

> Servidor ativo em: `http://localhost:3333`

---

### 3️⃣ Inicializar o Frontend

1. Abra um novo terminal e acesse a pasta do frontend:

```bash
cd frontend
```

2. Instale as dependências:

```bash
npm install
```

3. Inicie o servidor Vite:

```bash
npm run dev
```

> Aplicação disponível em: `http://localhost:5173`

---

## 📡 Endpoints da API REST

### Autenticação (`/auth`)

| Método | Endpoint         | Descrição                           | Autenticado? |
| ------ | ---------------- | ----------------------------------- | ------------ |
| `POST` | `/auth/register` | Cria novo usuário morador no bairro | Não          |
| `POST` | `/auth/login`    | Realiza login e retorna JWT         | Não          |
| `GET`  | `/auth/me`       | Retorna dados da sessão do usuário  | Sim          |

### Itens & Anúncios (`/items`)

| Método   | Endpoint      | Descrição                                                       | Autenticado? |
| -------- | ------------- | --------------------------------------------------------------- | ------------ |
| `GET`    | `/items`      | Lista itens disponíveis (filtros: `category`, `type`, `search`) | Opcional     |
| `GET`    | `/items/mine` | Lista itens cadastrados pelo usuário logado com seus pedidos    | Sim          |
| `GET`    | `/items/:id`  | Detalhes de um item                                             | Opcional     |
| `POST`   | `/items`      | Cadastra novo item para empréstimo/doação/troca                 | Sim          |
| `DELETE` | `/items/:id`  | Remove anúncio (apenas dono ou ADMIN)                           | Sim          |

### Transações & Empréstimos (`/transactions`)

| Método  | Endpoint                   | Descrição                                          | Autenticado? |
| ------- | -------------------------- | -------------------------------------------------- | ------------ |
| `POST`  | `/transactions`            | Solicita item (empréstimo, doação ou troca)        | Sim          |
| `GET`   | `/transactions/me`         | Lista solicitações feitas pelo usuário             | Sim          |
| `PATCH` | `/transactions/:id/status` | Atualiza status: `ACEITO`, `RECUSADO`, `CONCLUIDO` | Sim          |
