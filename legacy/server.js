const http = require("http");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const PORT = 3000;
const ROOT = path.resolve(__dirname);
const MIME_TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function sendNotFound(res) {
  res.writeHead(404, { "Content-Type": "text/html" });
  const notFoundPath = path.join(ROOT, "404.html");
  res.end(fs.existsSync(notFoundPath) ? fs.readFileSync(notFoundPath) : "<h1>404 Not Found</h1>");
}

const server = http.createServer((req, res) => {
  let reqPath;
  try {
    reqPath = decodeURIComponent(req.url.split("?")[0]);
  } catch (e) {
    res.writeHead(400, { "Content-Type": "text/plain" });
    return res.end("Bad request");
  }
  if (reqPath === "/") reqPath = "/index.html";

  // Resolve and make sure the file is inside the project folder (blocks ../ traversal)
  const filePath = path.resolve(ROOT, "." + reqPath);
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    return res.end("Forbidden");
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) return sendNotFound(res);

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  });
});

function onListening() {
  const url = `http://localhost:${PORT}`;
  console.log(`\n======================================================`);
  console.log(`  CampusFind Server successfully started!`);
  console.log(`  Open in browser: ${url}`);
  console.log(`======================================================\n`);
  const opener = process.platform === "win32" ? "start" : process.platform === "darwin" ? "open" : "xdg-open";
  exec(`${opener} ${url}`, () => {});
}

// Local only, on both IPv4 and IPv6 so http://localhost:3000 works on every setup
server.listen(PORT, "127.0.0.1", onListening);
const server6 = http.createServer(server.listeners("request")[0]);
server6.on("error", () => {}); // IPv6 not available: ignore
server6.listen(PORT, "::1");
