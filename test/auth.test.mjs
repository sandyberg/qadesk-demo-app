import { test } from "node:test";
import assert from "node:assert/strict";
import { checkLogin } from "../public/auth.js";

test("KAN-1: empty fields are rejected", () => {
  assert.deepEqual(checkLogin("", ""), { ok: false, message: "Email and password are required." });
});

test("KAN-1: wrong password is rejected", () => {
  assert.equal(checkLogin("tester@example.com", "nope").message, "Invalid email or password.");
});

test("KAN-1: test account signs in, email is case-insensitive", () => {
  assert.equal(checkLogin(" Tester@Example.com ", "demo123").message, "Welcome back, Tester!");
});

test("Accounts that can't sign in get the same answer as a wrong password", () => {
  const lookup = (e) => ({ "locked@x.test": { name: "L", status: "locked", password: "pw" }, "ok@x.test": { name: "Ok", status: "active", verify: (p) => p === "pw" } })[e];
  assert.equal(checkLogin("locked@x.test", "pw", lookup).message, "Invalid email or password.");
  assert.equal(checkLogin("ok@x.test", "pw", lookup).message, "Welcome back, Ok!");
  assert.equal(checkLogin("ok@x.test", "no", lookup).message, "Invalid email or password.");
});
