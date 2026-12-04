// ============================================================
// INST347 - Tiny web server for the website
// App Service runs "npm start", which runs this file.
//   /            -> sends index.html
//   /config      -> tells the page where the API is (API_BASE app setting)
//   /board.html, /api.js, /style.css, ... -> sends that file from this folder
// No packages needed - it only uses what comes with Node.js.
// ============================================================

const http = require("http");
const fs = require("fs");
const path = require("path");

const port = process.env.PORT || 8080;
const root = __dirname; // the folder server.js and index.html live in

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

// Files that run the server, never sent to the browser.
const blocked = ["server.js", "package.json", "package-lock.json"];

http
  .createServer((request, response) => {
    let urlPath;
    try {
      urlPath = decodeURIComponent(request.url.split("?")[0]);
    } catch {
      response.writeHead(400, { "Content-Type": "text/plain" });
      response.end("Bad request");
      return;
    }

    // The page asks here for the API address
    if (urlPath === "/config") {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ apiBase: process.env.API_BASE || "" }));
      return;
    }

    if (urlPath === "/") urlPath = "/index.html";
    const filePath = path.join(root, urlPath);
    const relative = path.relative(root, filePath);
    const firstPart = relative.split(path.sep)[0];

    // Refuse anything outside this folder, hidden files, and the server's own files.
    if (
      relative.startsWith("..") ||
      path.isAbsolute(relative) ||
      firstPart.startsWith(".") ||
      firstPart === "node_modules" ||
      blocked.includes(relative)
    ) {
      response.writeHead(404, { "Content-Type": "text/plain" });
      response.end("Not found: " + urlPath);
      return;
    }

    fs.readFile(filePath, (error, contents) => {
      if (error) {
        // A clear 404 beats sending the page back for every address.
        response.writeHead(404, { "Content-Type": "text/plain" });
        response.end("Not found: " + urlPath);
        return;
      }
      const type = types[path.extname(filePath).toLowerCase()] || "application/octet-stream";
      response.writeHead(200, { "Content-Type": type });
      response.end(contents);
    });
  })
  .listen(port, () => console.log("Website running on port " + port));