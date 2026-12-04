// KAN-4: promo codes. Behind the "promo-codes" feature flag.
export const PROMO_CODES = { SAVE10: 0.1 };

export function applyPromo(code, sub) {
  const key = String(code || "").trim().toUpperCase();
  if (!key) return { ok: false, discount: 0, message: "" };
  const rate = PROMO_CODES[key];
  if (rate == null) return { ok: false, discount: 0, message: "That code isn't valid." };
  return { ok: true, discount: sub * rate, message: `${key} applied: ${rate * 100}% off your subtotal.` };
}
