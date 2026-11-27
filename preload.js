const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("nativeSave", {
  read: () => ipcRenderer.sendSync("dados:ler"),
  write: (texto) => ipcRenderer.send("dados:gravar", texto),
  pasta: () => ipcRenderer.send("dados:pasta"),
  info: () => ipcRenderer.sendSync("dados:info"),
  auto: (v) => ipcRenderer.sendSync("auto", v),
  avisar: (titulo, msg) => ipcRenderer.send("lembrete", titulo, msg)
});
