#!/usr/bin/env node
// Demo Shop: a tiny app used to demo QA Desk. APP_ENV=dev|uat|prod picks the flag set and port.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { scryptSync, timingSafeEqual } from "node:crypto";
import { checkLogin } from "./public/auth.js";
import { dbPath, seed } from "./db/seed.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORTS = { dev: 4182, uat: 4180, prod: 4181 };
const ENV = PORTS[process.env.APP_ENV] ? process.env.APP_ENV : "uat";
const PORT = Number(process.env.PORT || PORTS[ENV]);
// Each environment has its own accounts database (db/<env>.db), made from db/seed.mjs on first start.
if (!fs.existsSync(dbPath(ENV))) seed(ENV);
const db = new DatabaseSync(dbPath(ENV));
const findAccount = db.prepare("SELECT name, status, password_hash FROM accounts WHERE email = ? AND deleted_at IS NULL");
const lookup = (email) => {
  const a = findAccount.get(email);
  if (!a) return undefined;
  const [, salt, hash] = a.password_hash.split(":");
  return { name: a.name, status: a.status, verify: (pw) => timingSafeEqual(scryptSync(String(pw), salt, 32), Buffer.from(hash, "hex")) };
};
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };

http
  .createServer((req, res) => {
    let rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (rel === "/flags.json") {
      res.writeHead(200, { "content-type": TYPES[".json"], "cache-control": "no-store" });
      return res.end(fs.readFileSync(path.join(HERE, "flags", `${ENV}.json`)));
    }
    if (rel === "/api/login" && req.method === "POST") {
      let body = "";
      req.on("data", (c) => { body += c; if (body.length > 10000) req.destroy(); });
      return req.on("end", () => {
        let b = {};
        try { b = JSON.parse(body); } catch {}
        const r = checkLogin(b.email, b.password, lookup);
        res.writeHead(r.ok ? 200 : 401, { "content-type": TYPES[".json"], "cache-control": "no-store" }).end(JSON.stringify(r));
      });
    }
    if (rel.endsWith("/")) rel += "index.html";
    const root = path.join(HERE, "public");
    const file = path.join(root, path.normalize(rel));
    if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
    fs.readFile(file, (err, data) => {
      if (err) return res.writeHead(404).end("Not found");
      res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" }).end(data);
    });
  })
  .listen(PORT, "127.0.0.1", () => console.log(`Demo Shop (${ENV}) on http://127.0.0.1:${PORT}/`));
