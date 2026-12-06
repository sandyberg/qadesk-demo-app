#!/usr/bin/env node
// Test data for Demo Shop: one SQLite file per environment (db/dev.db, db/uat.db, db/prod.db), made from this script.
// `node db/seed.mjs` rebuilds them all; the server makes its own file on first start if it's missing.
// Every seeded test account (is_test = 1) uses the password demo123. Prod holds stand-in customers, not test accounts.
import { DatabaseSync } from "node:sqlite";
import { scryptSync, randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const dbPath = (env) => path.join(HERE, `${env}.db`);

export const hashPassword = (pw) => { const salt = randomBytes(8).toString("hex"); return `scrypt:${salt}:${scryptSync(pw, salt, 32).toString("hex")}`; };

const SCHEMA = `
CREATE TABLE accounts (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'locked', 'unverified')), -- only active accounts can sign in
  is_test INTEGER NOT NULL DEFAULT 0, -- 1: a test account the QA team may use
  created_at TEXT NOT NULL,
  deleted_at TEXT -- set when the account was closed; a closed account can't sign in
);
CREATE TABLE addresses (
  id INTEGER PRIMARY KEY,
  account_id INTEGER NOT NULL REFERENCES accounts(id),
  line1 TEXT NOT NULL, city TEXT NOT NULL, country TEXT NOT NULL,
  deleted_at TEXT -- removed by the shopper; doesn't count as a saved address
);
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  account_id INTEGER NOT NULL REFERENCES accounts(id),
  placed_at TEXT NOT NULL,
  total_cents INTEGER NOT NULL,
  promo_code TEXT, -- the code used on this order, if any (e.g. SAVE10)
  status TEXT NOT NULL CHECK (status IN ('placed', 'refunded'))
);
-- The cart isn't here: it's kept in the shopper's browser.
`;

// [email, name, status, is_test, created, deleted, addresses [[line1, city, country, deleted]], orders [[placed, cents, promo, status]]]
const TEST = [
  ["tester@example.com", "Tester", "active", 1, "2026-11-01", null, [], []],
  ["new.shopper@test.example.com", "New Shopper", "active", 1, "2026-12-01", null, [], []],
  ["has.address@test.example.com", "Ada Address", "active", 1, "2026-10-02", null, [["1 Main St", "Portland", "US", null]], [["2026-10-05", 4999, null, "placed"]]],
  ["moved.away@test.example.com", "Mo Moved", "active", 1, "2026-09-12", null, [["9 Old Rd", "Austin", "US", "2026-11-20"]], [["2026-09-20", 2499, null, "placed"]]],
  ["used.save10@test.example.com", "Sam Saver", "active", 1, "2026-08-30", null, [["5 Elm Ave", "Denver", "US", null]], [["2026-11-12", 4499, "SAVE10", "placed"]]],
  ["save10.refunded@test.example.com", "Rae Refund", "active", 1, "2026-08-01", null, [], [["2026-11-02", 5398, "SAVE10", "refunded"]]],
  ["loyal@test.example.com", "Lou Loyal", "active", 1, "2025-03-14", null, [["22 Bay St", "Toronto", "CA", null]], [["2026-01-03", 7498, null, "placed"], ["2026-05-19", 2999, null, "placed"], ["2026-09-07", 4999, null, "placed"], ["2026-11-28", 9997, null, "placed"]]],
  ["locked.out@test.example.com", "Lee Locked", "locked", 1, "2026-06-10", null, [], []],
  ["unverified@test.example.com", "Una Unverified", "unverified", 1, "2026-12-03", null, [], []],
  ["closed@test.example.com", "Cy Closed", "active", 1, "2026-02-02", "2026-11-30", [["3 Pine Ct", "Boise", "US", null]], [["2026-03-01", 1999, null, "placed"]]],
  ["uk.shopper@test.example.com", "Uma UK", "active", 1, "2026-07-21", null, [["10 High St", "Leeds", "GB", null]], []],
  ["big.spender@test.example.com", "Bo Big", "active", 1, "2026-04-04", null, [["77 Hill Rd", "Seattle", "US", null]], [["2026-11-30", 18995, null, "placed"]]],
];
// A real-looking customer copied into test environments: not a test account, so testers shouldn't use it.
const CUSTOMER = ["jordan.lee@mailbox.example", "Jordan Lee", "active", 0, "2025-11-11", null, [["4 Cedar Ln", "Reno", "US", null]], [["2026-11-12", 3999, "SAVE10", "placed"]]];
const PROD = [CUSTOMER, ["casey.kim@mailbox.example", "Casey Kim", "active", 0, "2026-02-14", null, [], [["2026-12-01", 5998, null, "placed"]]]];

export function seed(env) {
  const file = dbPath(env);
  fs.rmSync(file, { force: true });
  const db = new DatabaseSync(file);
  db.exec(SCHEMA);
  const acc = db.prepare("INSERT INTO accounts (email, name, password_hash, status, is_test, created_at, deleted_at) VALUES (?, ?, ?, ?, ?, ?, ?)");
  const adr = db.prepare("INSERT INTO addresses (account_id, line1, city, country, deleted_at) VALUES (?, ?, ?, ?, ?)");
  const ord = db.prepare("INSERT INTO orders (account_id, placed_at, total_cents, promo_code, status) VALUES (?, ?, ?, ?, ?)");
  for (const [email, name, status, isTest, created, deleted, addresses, orders] of env === "prod" ? PROD : [...TEST, CUSTOMER]) {
    const id = acc.run(email, name, hashPassword(isTest ? "demo123" : randomBytes(12).toString("hex")), status, isTest, created, deleted).lastInsertRowid;
    for (const a of addresses) adr.run(id, ...a);
    for (const o of orders) ord.run(id, ...o);
  }
  db.close();
  return file;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) for (const env of ["dev", "uat", "prod"]) console.log("seeded", seed(env));
