// Demo-only sign-in. Test account: tester@example.com / demo123
const ACCOUNTS = { "tester@example.com": { password: "demo123", name: "Tester" } };

export function checkLogin(email, password) {
  email = String(email || "").trim().toLowerCase();
  if (!email || !password) return { ok: false, message: "Email and password are required." };
  const acct = ACCOUNTS[email];
  if (!acct || acct.password !== password) return { ok: false, message: "Invalid email or password." };
  return { ok: true, message: `Welcome back, ${acct.name}!` };
}
