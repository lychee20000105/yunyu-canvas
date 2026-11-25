import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";

const ROOT = resolve(process.argv[2] || "web/dist");
const PORT = Number(process.env.PORT || 3210);
const HOST = process.env.HOST || "127.0.0.1";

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
  const target = normalize(join(ROOT, decoded));
  if (target !== ROOT && !target.startsWith(ROOT + sep)) return null;
  return target;
}

async function sendFile(res, filePath, status = 200) {
  const data = await readFile(filePath);
  const ext = extname(filePath).toLowerCase();
  const isHtml = ext === ".html";
  res.writeHead(status, {
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Content-Length": data.length,
    "Cache-Control": isHtml ? "no-store" : ext === ".js" || ext === ".css" ? "public, max-age=31536000, immutable" : "public, max-age=3600",
  });
  res.end(data);
}

const server = createServer(async (req, res) => {
  try {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405).end("Method Not Allowed");
      return;
    }
    let pathname = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
    if (pathname === "/") pathname = "/index.html";
    const filePath = safeJoin(pathname);
    if (!filePath) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    try {
      const info = await stat(filePath);
      if (info.isFile()) {
        await sendFile(res, filePath);
        return;
      }
    } catch {}
    if (!extname(pathname)) {
      await sendFile(res, join(ROOT, "index.html"));
      return;
    }
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not Found");
  } catch (error) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" }).end("Internal Server Error");
    console.error("[yunyu] request failed:", error);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[yunyu] serving ${ROOT}`);
  console.log(`[yunyu] http://${HOST}:${PORT}`);
});
