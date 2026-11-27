const { app, BrowserWindow, Menu, Tray, Notification, nativeImage, ipcMain, shell } = require("electron");
const path = require("path");
const fs = require("fs");

// ---------- Pastas de dados: Documentos\INVICTO ----------
const DOCS = app.getPath("documents");
const PASTA = path.join(DOCS, "INVICTO");
const ARQUIVO = path.join(PASTA, "treino-dados.json");
const BACKUPS = path.join(PASTA, "backups");
const ARQUIVO_ANTIGO = path.join(DOCS, "Treino de Calistenia", "treino-dados.json");

let win = null;
let tray = null;
let sair = false;
const iniciarOculto = process.argv.includes("--hidden");

function garantirPastas() {
  fs.mkdirSync(BACKUPS, { recursive: true });
}

function hojeLocal() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}

// ---------- Salvamento automatico em arquivo ----------
ipcMain.on("dados:ler", (e) => {
  try {
    if (fs.existsSync(ARQUIVO)) e.returnValue = fs.readFileSync(ARQUIVO, "utf8");
    else if (fs.existsSync(ARQUIVO_ANTIGO)) e.returnValue = fs.readFileSync(ARQUIVO_ANTIGO, "utf8");
    else e.returnValue = "";
  } catch (err) {
    e.returnValue = "";
  }
});

ipcMain.on("dados:gravar", (e, texto) => {
  try {
    garantirPastas();
    const tmp = ARQUIVO + ".tmp";
    fs.writeFileSync(tmp, texto);
    fs.renameSync(tmp, ARQUIVO);
    fs.writeFileSync(path.join(BACKUPS, "treino-" + hojeLocal() + ".json"), texto);
    const lista = fs.readdirSync(BACKUPS).filter((f) => f.startsWith("treino-")).sort();
    while (lista.length > 30) fs.unlinkSync(path.join(BACKUPS, lista.shift()));
  } catch (err) {
    console.error("Erro ao gravar:", err);
  }
});

ipcMain.on("dados:pasta", () => {
  garantirPastas();
  shell.openPath(PASTA);
});

ipcMain.on("dados:info", (e) => {
  e.returnValue = PASTA;
});

// ---------- Iniciar com o Windows (em segundo plano) ----------
function caminhoExe() {
  // Na versao portatil, process.execPath aponta para uma pasta temporaria
  return process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
}
function autoLigado() {
  try {
    return app.getLoginItemSettings({ path: caminhoExe(), args: ["--hidden"] }).openAtLogin;
  } catch (e) {
    return false;
  }
}
function definirAuto(v) {
  try {
    app.setLoginItemSettings({ openAtLogin: !!v, path: caminhoExe(), args: ["--hidden"] });
  } catch (e) {}
}
ipcMain.on("auto", (e, v) => {
  if (v !== undefined && v !== null) definirAuto(v);
  e.returnValue = autoLigado();
});

// Na primeira vez que o app abre, liga o inicio com o Windows
function primeiraVez() {
  try {
    garantirPastas();
    const marca = path.join(PASTA, ".config-ok");
    if (!fs.existsSync(marca)) {
      definirAuto(true);
      fs.writeFileSync(marca, "1");
    }
  } catch (e) {}
}

// ---------- Lembretes: notificacao nativa do Windows ----------
ipcMain.on("lembrete", (e, titulo, msg) => {
  try {
    const n = new Notification({ title: titulo, body: msg, icon: path.join(__dirname, "icon.png") });
    n.on("click", mostrar);
    n.show();
    if (win) win.flashFrame(true);
  } catch (err) {}
});

// ---------- Janela e bandeja ----------
function mostrar() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
  win.flashFrame(false);
}

function criarJanela() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: "INVICTO",
    backgroundColor: "#000000",
    autoHideMenuBar: true,
    show: false,
    icon: path.join(__dirname, "icon.png"),
    webPreferences: {
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
      backgroundThrottling: false, // mantem os lembretes pontuais com a janela escondida
      autoplayPolicy: "no-user-gesture-required" // deixa o som do lembrete tocar sozinho
    }
  });
  // Links externos (ex.: lista de desejos) abrem no navegador padrao
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: "deny" }; });
  win.webContents.on("will-navigate", (e, url) => { if (!url.startsWith("file:")) { e.preventDefault(); shell.openExternal(url); } });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, "index.html"));
  win.once("ready-to-show", () => {
    if (!iniciarOculto) win.show();
  });
  // Fechar a janela so esconde: o app continua na bandeja para os lembretes
  win.on("close", (e) => {
    if (!sair) {
      e.preventDefault();
      win.hide();
    }
  });
}

function criarTray() {
  const img = nativeImage.createFromPath(path.join(__dirname, "icon.png")).resize({ width: 16, height: 16 });
  tray = new Tray(img);
  tray.setToolTip("INVICTO");
  tray.on("click", mostrar);
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: "Abrir INVICTO", click: mostrar },
      {
        label: "Iniciar com o Windows",
        type: "checkbox",
        checked: autoLigado(),
        click: (item) => definirAuto(item.checked)
      },
      { type: "separator" },
      {
        label: "Sair",
        click: () => {
          sair = true;
          app.quit();
        }
      }
    ])
  );
}

app.setAppUserModelId("local.invicto.app");

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", mostrar);
  app.whenReady().then(() => {
    primeiraVez();
    criarJanela();
    criarTray();
  });
}

app.on("before-quit", () => {
  sair = true;
});
app.on("window-all-closed", () => {
  // nao encerra: fica na bandeja
});
