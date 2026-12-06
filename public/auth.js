// Sign-in rules. The server checks accounts in its database (see server.mjs); without one, the demo test account below
// still works, so the rules can be unit-tested on their own. Test account: tester@example.com / demo123
const ACCOUNTS = { "tester@example.com": { password: "demo123", name: "Tester" } };

/**
 * @param lookup (email) => { name, status?, password? | verify?(password) } or undefined
 */
export function checkLogin(email, password, lookup = (e) => ACCOUNTS[e]) {
  email = String(email || "").trim().toLowerCase();
  if (!email || !password) return { ok: false, message: "Email and password are required." };
  const acct = lookup(email);
  const pwOk = !!acct && (acct.verify ? acct.verify(password) : acct.password === password);
  // A locked, unverified or closed account gets the same answer as a wrong password.
  if (!pwOk || (acct.status && acct.status !== "active")) return { ok: false, message: "Invalid email or password." };
  return { ok: true, message: `Welcome back, ${acct.name}!` };
}
