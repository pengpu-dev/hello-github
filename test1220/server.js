// 情侣点菜做饭 - 局域网服务器（含共享数据同步）
// 用法：node server.js  （或双击「手机打开.bat」）
// 提供：
//   - 静态文件服务（把本目录的网页给手机访问）
//   - REST 接口 /api/state、/api/op
//   - SSE 实时推送 /api/events（多设备改动秒级同步）
// 共享数据保存在本目录 couple_meal_data.json，重启不丢失。
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const { applyOp, defaultState, normalize } = require("./state.js");

const PORT = Number(process.env.PORT) || 8080;
const ROOT = __dirname;
const DATA_FILE = path.join(ROOT, "couple_meal_data.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".md": "text/plain; charset=utf-8",
};

function lanIPs() {
  const out = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal) out.push(net.address);
    }
  }
  return out;
}

// 载入持久化数据
let state;
try {
  state = normalize(JSON.parse(fs.readFileSync(DATA_FILE, "utf8")));
  console.log("已载入共享数据：" + DATA_FILE);
} catch (e) {
  state = defaultState();
}
let persistTimer = null;
function persist() {
  // 防抖：连续操作时合并写入
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    fs.writeFile(DATA_FILE, JSON.stringify(state, null, 2), err => {
      if (err) console.error("写入数据失败：", err.message);
    });
  }, 400);
}

// SSE 客户端
const clients = new Set();
function broadcast() {
  const payload = "data: " + JSON.stringify(state) + "\n\n";
  for (const res of clients) {
    try { res.write(payload); } catch (e) { clients.delete(res); }
  }
}

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    const u = new URL(req.url, "http://localhost");
    urlPath = decodeURIComponent(u.pathname);
  } catch (e) {
    res.writeHead(400); res.end("Bad Request"); return;
  }

  // --- API：读取完整状态 ---
  if (urlPath === "/api/state" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(state));
    return;
  }

  // --- API：SSE 实时推送 ---
  if (urlPath === "/api/events") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.write("data: " + JSON.stringify(state) + "\n\n");
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }

  // --- API：提交操作 ---
  if (urlPath === "/api/op" && req.method === "POST") {
    let body = "";
    req.on("data", c => { body += c; if (body.length > 1e6) req.destroy(); });
    req.on("end", () => {
      try {
        const op = JSON.parse(body);
        applyOp(state, op);
        persist();
        broadcast();
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end('{"ok":true}');
      } catch (e) {
        res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
        res.end('{"ok":false,"error":"' + String(e.message).replace(/"/g, "'") + '"}');
      }
    });
    return;
  }

  // --- 静态文件 ---
  if (urlPath === "/") urlPath = "/index.html";
  const filePath = path.normalize(path.join(ROOT, urlPath));
  if (!filePath.startsWith(ROOT) || filePath === DATA_FILE) {
    res.writeHead(403); res.end("Forbidden"); return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("404 找不到文件"); return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  const ips = lanIPs();
  console.log("");
  console.log("  💕 情侣点菜做饭 - 服务器已启动（支持多设备同步）");
  console.log("  ─────────────────────────────────────────");
  console.log("  本机打开： http://localhost:" + PORT);
  if (ips.length) {
    console.log("  手机打开（需和电脑连同一个 WiFi）：");
    ips.forEach(ip => console.log("     http://" + ip + ":" + PORT));
  } else {
    console.log("  没有找到局域网 IP，请确认电脑已连接 WiFi。");
  }
  console.log("  多个设备打开同一地址，点菜/打勾会实时同步。");
  console.log("  按 Ctrl+C 可停止服务器。");
  console.log("");
});
