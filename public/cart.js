// Cart math and storage. Prices are in dollars.
import { PRODUCTS } from "./products.js";

// Raised from 50 to 75 after margin review (see KAN-2 comments).
export const FREE_SHIPPING_THRESHOLD = 75;
export const SHIPPING_FEE = 5.99;

export function subtotal(items) {
  let sum = 0;
  for (const { id, qty } of items) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (p) sum += p.price * qty;
  }
  return sum;
}

export function shipping(sub) {
  return sub >= FREE_SHIPPING_THRESHOLD || sub === 0 ? 0 : SHIPPING_FEE;
}

export function total(items) {
  const sub = subtotal(items);
  return sub + shipping(sub);
}

// KAN-3: tell the shopper how far they are from free shipping.
export function shippingProgress(sub) {
  if (sub >= FREE_SHIPPING_THRESHOLD) return "You've unlocked free shipping!";
  return `Add $${(FREE_SHIPPING_THRESHOLD - sub).toFixed(2)} more for free shipping.`;
}

const KEY = "demo-shop-cart";
export function loadCart(storage = globalThis.localStorage) {
  try {
    return JSON.parse(storage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}
export function saveCart(items, storage = globalThis.localStorage) {
  storage.setItem(KEY, JSON.stringify(items));
}
export function addToCart(id, storage = globalThis.localStorage) {
  const items = loadCart(storage);
  const line = items.find((x) => x.id === id);
  if (line) line.qty += 1;
  else items.push({ id, qty: 1 });
  saveCart(items, storage);
  return items;
}
