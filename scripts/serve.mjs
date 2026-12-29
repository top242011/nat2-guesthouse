// Serves out/ the way GitHub Pages does, under the same base path: npm run preview
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { createGzip } from "node:zlib";
import { site } from "../src/config/property.ts";

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
};
const port = Number(process.env.PORT ?? 4173);
const root = path.resolve("out");

createServer((request, response) => {
  const url = decodeURIComponent(new URL(request.url, "http://x").pathname);
  if (url === site.basePath) {
    response.writeHead(301, { location: `${url}/` }).end();
    return;
  }
  let file = url.startsWith(`${site.basePath}/`) ? path.join(root, url.slice(site.basePath.length)) : "";
  if (file && url.endsWith("/")) file = path.join(file, "index.html");
  let status = 200;
  if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) {
    file = path.join(root, "404.html");
    status = 404;
  }
  const type = types[path.extname(file)] ?? "application/octet-stream";
  const zip = /text|javascript|xml|json/.test(type) && /gzip/.test(request.headers["accept-encoding"] ?? "");
  response.writeHead(status, {
    "content-type": type,
    "cache-control": "max-age=600",
    ...(zip ? { "content-encoding": "gzip" } : {}),
  });
  const stream = createReadStream(file);
  (zip ? stream.pipe(createGzip()) : stream).pipe(response);
}).listen(port, () => console.log(`http://localhost:${port}${site.basePath}/`));
