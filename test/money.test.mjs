import { test } from "node:test";
import assert from "node:assert/strict";
import { money } from "../public/money.js";
import { subtotal } from "../public/cart.js";

test("KAN-6: 3 x Sticker Pack + QA Mug shows $49.96", () => {
  assert.equal(money(subtotal([{ id: "stickers", qty: 3 }, { id: "mug", qty: 1 }])), "$49.96");
});

test("KAN-6: whole amounts keep two decimals", () => {
  assert.equal(money(5), "$5.00");
});
