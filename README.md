# Demo Shop

A small shop app used to demo QA Desk. Tickets live in the Jira project KAN ("QA Desk Demo"); branches and
commits are named after the ticket keys.

- `npm run start:dev` serves **dev** (developers' latest) on http://127.0.0.1:4182/
- `npm start` serves **UAT** (where QA tests) on http://127.0.0.1:4180/
- `npm run start:prod` serves **prod** on http://127.0.0.1:4181/
- `npm test` runs the unit tests.

Feature flags come from `flags/dev.json`, `flags/uat.json` and `flags/prod.json`. They stand in for GrowthBook.
