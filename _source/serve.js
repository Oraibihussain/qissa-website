// خادم محلي بسيط للمعاينة: node serve.js
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "site");
const T = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ttf": "font/ttf", ".xml": "application/xml", ".txt": "text/plain" };
createServer(async (req, res) => {
  let p = join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
  try { if ((await stat(p)).isDirectory()) p = join(p, "index.html"); const b = await readFile(p); res.writeHead(200, { "content-type": T[extname(p)] || "application/octet-stream" }); res.end(b); }
  catch { res.writeHead(404, { "content-type": T[".html"] }); res.end(await readFile(join(ROOT, "404.html"))); }
}).listen(+process.env.PORT || 4321, () => console.log("ready"));
