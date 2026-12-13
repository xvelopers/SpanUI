// Local verification uses only the deployable static directory.
import { createServer } from "node:http"
import { readFileSync, createReadStream, readdirSync } from "node:fs"
import { extname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../dist/client/", import.meta.url))
const port = Number(process.argv[2] ?? process.env.PORT ?? 4000)
const files = new Map()
for (const path of readdirSync(root, {
  recursive: true,
  withFileTypes: true,
})) {
  if (!path.isFile()) continue
  const file = join(path.parentPath, path.name)
  const url = "/" + file.slice(root.length).replaceAll("\\", "/")
  files.set(url, file)
  if (url.endsWith("/index.html")) files.set(url.slice(0, -11) || "/", file)
}
const redirects = new Map(
  readFileSync(join(root, "_redirects"), "utf8")
    .trim()
    .split(/\r?\n/)
    .map((line) => line.split(" "))
)
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".zip": "application/zip",
}
createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1")
  const path = url.pathname.replace(/\/$/, "") || "/"
  if (redirects.has(path)) {
    res.writeHead(307, { Location: redirects.get(path) + url.search })
    return res.end()
  }
  const file = files.get(path)
  res.writeHead(file ? 200 : 404, {
    "Content-Type": file
      ? (types[extname(file)] ?? "application/octet-stream")
      : types[".html"],
  })
  if (req.method === "HEAD") return res.end()
  createReadStream(file ?? files.get("/404.html"))
    .on("error", () => res.destroy())
    .pipe(res)
}).listen(port, "127.0.0.1", () =>
  console.log("SpanUI static preview at http://127.0.0.1:" + port)
)
