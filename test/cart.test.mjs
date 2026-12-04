import { test } from "node:test";
import assert from "node:assert/strict";
import { subtotal, shipping, shippingProgress, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "../public/cart.js";

test("KAN-2: shipping is charged below the threshold", () => {
  assert.equal(shipping(FREE_SHIPPING_THRESHOLD - 0.01), SHIPPING_FEE);
});

test("KAN-2: shipping is free at the threshold", () => {
  assert.equal(shipping(FREE_SHIPPING_THRESHOLD), 0);
});

test("KAN-2: subtotal adds line prices", () => {
  assert.equal(subtotal([{ id: "hoodie", qty: 1 }, { id: "tee", qty: 1 }]), 49.99 + 24.99);
});

test("KAN-3: progress message shows the amount left", () => {
  assert.equal(shippingProgress(FREE_SHIPPING_THRESHOLD - 10), "Add $10.00 more for free shipping.");
  assert.equal(shippingProgress(FREE_SHIPPING_THRESHOLD), "You've unlocked free shipping!");
});
