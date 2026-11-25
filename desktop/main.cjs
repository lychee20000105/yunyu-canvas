const { app, BrowserWindow, Menu, dialog, shell } = require("electron");
const path = require("node:path");
const http = require("node:http");
const fs = require("node:fs");
const { extname, normalize, join, resolve, sep } = path;

const HOST = "127.0.0.1";
const PORT = 3210;

app.setName("云屿创作工作台");
app.setAppUserModelId("com.yunyu.canvas");

const DIST = app.isPackaged
  ? join(process.resourcesPath, "web-dist")
  : join(__dirname, "..", "web", "dist");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8",
};

function safeJoin(pathname) {
  const decoded = decodeURIComponent(pathname.split("?")[0]);
  const target = normalize(join(DIST, decoded));
  if (target !== DIST && !target.startsWith(DIST + sep)) return null;
  return target;
}

function serveFile(res, filePath, status) {
  fs.stat(filePath, (error, info) => {
    if (error || !info.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not Found");
      return;
    }
    const ext = extname(filePath).toLowerCase();
    const isHtml = ext === ".html";
    res.writeHead(status || 200, {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Content-Length": info.size,
      "Cache-Control": isHtml ? "no-store" : ext === ".js" || ext === ".css" ? "public, max-age=31536000, immutable" : "public, max-age=3600",
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

function startServer() {
  return new Promise((resolvePromise, rejectPromise) => {
    const server = http.createServer((req, res) => {
      if (req.method !== "GET" && req.method !== "HEAD") {
        res.writeHead(405).end("Method Not Allowed");
        return;
      }
      let pathname;
      try {
        pathname = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
      } catch {
        res.writeHead(400).end("Bad Request");
        return;
      }
      if (pathname === "/") pathname = "/index.html";
      const filePath = safeJoin(pathname);
      if (!filePath) {
        res.writeHead(403).end("Forbidden");
        return;
      }
      fs.stat(filePath, (error, info) => {
        if (!error && info.isFile()) {
          serveFile(res, filePath, 200);
          return;
        }
        if (!extname(pathname)) {
          serveFile(res, join(DIST, "index.html"), 200);
          return;
        }
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not Found");
      });
    });
    server.on("error", rejectPromise);
    server.listen(PORT, HOST, () => resolvePromise(server));
  });
}

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1500,
    height: 940,
    minWidth: 1080,
    minHeight: 720,
    show: false,
    title: "云屿创作工作台",
    backgroundColor: "#0b0d10",
    autoHideMenuBar: true,
    icon: join(__dirname, "build", "icon.ico"),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.on("closed", () => { mainWindow = null; });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith("http://" + HOST + ":" + PORT)) {
      event.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });

  mainWindow.webContents.on("before-input-event", (event, input) => {
    if (input.type === "keyDown" && (input.key === "F12" || (input.control && input.shift && input.key.toLowerCase() === "i"))) {
      mainWindow.webContents.toggleDevTools();
      event.preventDefault();
    }
  });

  mainWindow.loadURL("http://" + HOST + ":" + PORT + "/");
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null);

    if (!fs.existsSync(join(DIST, "index.html"))) {
      dialog.showErrorBox("缺少前端资源", "未找到 web-dist/index.html，请重新安装云屿创作工作台。");
      app.quit();
      return;
    }

    try {
      await startServer();
    } catch (error) {
      const reason = error && error.code === "EADDRINUSE"
        ? "端口 3210 已被占用。请关闭正在运行的“启动云屿.cmd”或其它占用该端口的程序后重试。"
        : String((error && error.message) || error);
      dialog.showErrorBox("云屿启动失败", reason);
      app.quit();
      return;
    }

    createWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on("window-all-closed", () => app.quit());
}
