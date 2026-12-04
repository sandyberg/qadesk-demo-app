# Demo Shop

A small shop app used to demo QA Desk. Tickets live in the Jira project KAN ("QA Desk Demo"); branches and
commits are named after the ticket keys.

- `npm start` serves the **test** environment on http://127.0.0.1:4180/
- `npm run start:prod` serves **prod** on http://127.0.0.1:4181/
- `npm test` runs the unit tests.

Feature flags come from `flags/test.json` and `flags/prod.json`. They stand in for GrowthBook.
