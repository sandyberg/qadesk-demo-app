import { test } from "node:test";
import assert from "node:assert/strict";
import { applyPromo } from "../public/promo.js";
import { isOn } from "../public/flags.js";

test("KAN-4: SAVE10 takes 10% off the subtotal, case-insensitive", () => {
  const r = applyPromo(" save10 ", 50);
  assert.equal(r.ok, true);
  assert.equal(r.discount, 5);
});

test("KAN-4: unknown code is rejected", () => {
  assert.equal(applyPromo("FREE", 50).message, "That code isn't valid.");
});

test("KAN-4: flag helper reads GrowthBook-style payload", () => {
  assert.equal(isOn("promo-codes", { "promo-codes": { defaultValue: true } }), true);
  assert.equal(isOn("promo-codes", {}), false);
});
