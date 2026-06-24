const { app, BrowserWindow, globalShortcut, ipcMain } = require("electron");
const path = require("path");

// Global window reference
let win;

function createWindow() {
  win = new BrowserWindow({
    width: 350,
    height: 200,
    alwaysOnTop: true,   // THIS makes it an overlay
    frame: false,        // No title bar (clean overlay look)
    transparent: true,
    resizable: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
    focusable: true      // Added this to ensure the window accepts OS focus states
  });

  win.loadFile(path.join(__dirname, "overlay.html"));
}

// STEP 2 — Register F1 global hotkey
app.whenReady().then(() => {
  createWindow();

  globalShortcut.register("F1", () => {
    if (!win) return;

    // Updated to force direct window presence and target input element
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

// STEP 3 — Cleanup shortcuts on exit
app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});