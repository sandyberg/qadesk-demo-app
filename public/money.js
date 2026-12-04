// KAN-6: always show money with two decimals (floating-point sums like 49.959999999999994).
export function money(amount) {
  return "$" + (Math.round(amount * 100) / 100).toFixed(2);
}
