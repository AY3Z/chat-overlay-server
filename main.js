const { app, BrowserWindow, globalShortcut, ipcMain } = require("electron");
const path = require("path");

// Global window reference
let win;

function createWindow() {
  win = new BrowserWindow({
    width: 350,
    height: 200,
    alwaysOnTop: true,   // THIS makes it an overlay
    frame: false,        // no title bar (clean overlay look)
    transparent: true,
    resizable: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  win.loadFile(path.join(__dirname, "overlay.html"));
}

// STEP 2 - Register global hotkey using backtick
app.whenReady().then(() => {
  createWindow();

  globalShortcut.register("`", () => {
    if (!win) return;

    win.show();
    win.focus();

    win.webContents.send("focus-input");
  });
});

// STEP 1 — Listen for the blur-window event from the renderer process
ipcMain.on("blur-window", () => {
  if (win) {
    win.blur();
  }
});

// STEP 3 - Cleanup shortcuts on exit
app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});