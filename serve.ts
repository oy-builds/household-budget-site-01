// Rumah Tangga — tiny static server for local testing only.
// Serves the site's app/ folder at http://localhost:8080 (or --port N).
// Every request is logged, so a test run shows exactly which files the
// browser asked for: with this site it should only ever be local files.

import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = join(here, "app");
const port = Number(process.argv.find((a) => a.startsWith("--port="))?.split("=")[1] || 8080);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const safe = normalize(join(root, urlPath === "/" ? "index.html" : urlPath));
  if (!safe.startsWith(root) || !existsSync(safe) || !statSync(safe).isFile()) {
    console.log("404 " + req.method + " " + urlPath);
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found\n");
    return;
  }
  console.log("200 " + req.method + " " + urlPath);
  res.writeHead(200, {
    "content-type": types[extname(safe)] || "application/octet-stream",
    "cache-control": "no-store", // testing only: never show a stale file
  });
  createReadStream(safe).pipe(res);
});

server.listen(port, () => {
  console.log("Rumah Tangga serving app/ at http://localhost:" + port);
});
