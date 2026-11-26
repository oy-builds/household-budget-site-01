[![Household budget site](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/oy-builds/household-budget-site-01/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/oy-builds/household-budget-site-01/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# Rumah Tangga — Household Budget Site

A household budget site for Keluarga Hartono (Jakarta, two adults, two children), built as plain static files that run offline in a desktop or phone browser with no network requests and no build step.

## What it does

- **Dashboard** — November 2026 income vs spending, a donut chart of where the money went, budget alerts, recent transactions and savings-goal progress.
- **Budgets** — one limit per category (groceries, rent, utilities, transport, school, health, eating out, household, fun, other) with progress bars; limits are editable and saved in the browser.
- **Transactions** — the full month's list with category filter and search, an add-transaction form, and delete for mistakes.
- **Savings goals** — emergency fund, Umrah trip, new motorbike and school fund, with add-savings controls and a form to start a new goal.
- **Reports** — income vs spending bar chart for the last six months, top spending categories, and a month-by-month table.
- **Budget guide** — the 50/30/20 split worked out on this household's real income, the 24-hour rule, a weekly 10-minute money check, and what to cut first when money runs short.

All figures are in Indonesian rupiah (Rp). Data is stored only in the browser's localStorage — nothing leaves the device.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts`.
