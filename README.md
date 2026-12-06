# Demo Shop

A small shop app used to demo QA Desk. Tickets live in the Jira project KAN ("QA Desk Demo"); branches and
commits are named after the ticket keys.

- `npm run start:dev` serves **dev** (developers' latest) on http://127.0.0.1:4182/
- `npm start` serves **UAT** (where QA tests) on http://127.0.0.1:4180/
- `npm run start:prod` serves **prod** on http://127.0.0.1:4181/
- `npm test` runs the unit tests.

Feature flags come from `flags/dev.json`, `flags/uat.json` and `flags/prod.json`. They stand in for GrowthBook.

## Test accounts

Each environment has its own accounts database, `db/<env>.db` (SQLite, built into Node). `node db/seed.mjs` rebuilds
them; the server makes its own on first start. Sign-in (`POST /api/login`) checks it.

- Test accounts are marked `is_test = 1` and all use the password `demo123` (test environments only).
- UAT holds accounts in different states for testing: no orders, a saved address, a removed address, SAVE10 used
  (and refunded), locked, unverified, closed, outside the US, and one real-looking customer that isn't a test account.
- Prod holds stand-in customers only, no test accounts.

`npm run e2e` runs the Playwright tests in `e2e/` against UAT (set `BASE_URL` to run elsewhere, never prod).
