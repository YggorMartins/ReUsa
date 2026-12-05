const { app, BrowserWindow, dialog, Menu } = require("electron");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const PORT = "3333";
let backend;
let mainWindow;

function getJwtSecret(userDataPath) {
  const secretPath = path.join(userDataPath, "jwt-secret");
  if (fs.existsSync(secretPath)) {
    return fs.readFileSync(secretPath, "utf8");
  }

  const secret = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(secretPath, secret, { mode: 0o600 });
  return secret;
}

function logStartup(message) {
  fs.appendFileSync(
    path.join(app.getPath("userData"), "startup.log"),
    `${new Date().toISOString()} ${message}\n`,
  );
}

async function waitForServer() {
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/health`);
      if (response.ok) return;
    } catch {
      // The backend may still be applying the initial database schema.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error("O servidor local do ReUsa não ficou pronto a tempo.");
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  await mainWindow.loadURL(`http://127.0.0.1:${PORT}`);
}

app.whenReady().then(async () => {
  try {
    const userDataPath = app.getPath("userData");
    fs.mkdirSync(userDataPath, { recursive: true });
    logStartup("Electron ready; configuring local backend.");

    process.env.PORT = PORT;
    process.env.JWT_SECRET = getJwtSecret(userDataPath);
    process.env.DATABASE_URL = `file:${path.join(userDataPath, "reusa.db").replace(/\\/g, "/")}`;
    process.env.FRONTEND_DIST = path.join(__dirname, "frontend", "dist");
    process.env.PRISMA_SCHEMA = app.isPackaged
      ? path.join(
          process.resourcesPath,
          "app.asar.unpacked",
          "backend",
          "prisma",
          "schema.prisma",
        )
      : path.join(__dirname, "backend", "prisma", "schema.prisma");
    process.env.NODE_ENV = app.isPackaged ? "production" : process.env.NODE_ENV || "development";

    const backendNodeModules = app.isPackaged
      ? path.join(process.resourcesPath, "app.asar.unpacked", "backend", "node_modules")
      : path.join(__dirname, "backend", "node_modules");
    const prismaPlatform =
      process.platform === "win32" ? "windows" : "debian-openssl-3.0.x";
    process.env.PRISMA_SCHEMA_ENGINE_BINARY = path.join(
      backendNodeModules,
      "@prisma",
      "engines",
      `schema-engine-${prismaPlatform}${process.platform === "win32" ? ".exe" : ""}`,
    );
    process.env.PRISMA_QUERY_ENGINE_LIBRARY = path.join(
      backendNodeModules,
      ".prisma",
      "client",
      process.platform === "win32"
        ? "query_engine-windows.dll.node"
        : "libquery_engine-debian-openssl-3.0.x.so.node",
    );

    Menu.setApplicationMenu(null);
    backend = require("./backend/dist/src/server.js");
    await backend.startServer();
    logStartup("Backend listening; waiting for healthcheck.");
    await waitForServer();
    logStartup("Healthcheck succeeded; opening application window.");
    await createWindow();
    logStartup("Application window loaded.");
  } catch (error) {
    console.error("Falha ao iniciar o ReUsa Desktop:", error);
    const errorDetails =
      error instanceof Error ? error.stack || error.message : String(error);
    logStartup(errorDetails);
    dialog.showErrorBox(
      "Não foi possível iniciar o ReUsa",
      error instanceof Error ? error.message : String(error),
    );
    app.quit();
  }
});

app.on("window-all-closed", () => {
  logStartup("All application windows closed; quitting.");
  app.quit();
});
