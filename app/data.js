/* Rumah Tangga — the household's own figures.
   Seed data for Keluarga Hartono (Jakarta, two adults, two children).
   All amounts in Indonesian rupiah. The app reads this file, then lets the
   family edit budgets, add transactions and grow goals; edits are kept in
   localStorage under the key "rumahtangga-v1" and never leave the device. */

const HOUSEHOLD = {
  name: "Keluarga Hartono",
  members: "Budi & Sari Hartono, with Dimas (12) and Ayu (8)",
  city: "Jakarta",
  month: "2026-11",
  payday: 25,
};

const INCOME_SOURCES = [
  { label: "Budi's salary (office admin)", amount: 12500000 },
  { label: "Sari's salary (teacher)", amount: 6800000 },
  { label: "Weekend catering orders", amount: 1470000 },
  { label: "Bank interest", amount: 85000 },
];

// Monthly budget limits per category. `color` is the chart colour.
const CATEGORIES = [
  { id: "groceries", name: "Groceries & market", budget: 3800000, color: "#1e5c3f" },
  { id: "rent", name: "Rent & housing", budget: 3200000, color: "#3a7d5d" },
  { id: "utilities", name: "Electricity, water & internet", budget: 1150000, color: "#6a9e7e" },
  { id: "transport", name: "Transport & fuel", budget: 1400000, color: "#b45309" },
  { id: "school", name: "School & kids", budget: 1900000, color: "#d97706" },
  { id: "health", name: "Health & medicine", budget: 700000, color: "#92400e" },
  { id: "eating-out", name: "Eating out & snacks", budget: 900000, color: "#8b5cf6" },
  { id: "household", name: "Household & cleaning", budget: 650000, color: "#0e7490" },
  { id: "fun", name: "Fun & outings", budget: 800000, color: "#be185d" },
  { id: "other", name: "Other", budget: 500000, color: "#6b7263" },
  // Bookkeeping rows, not spending budgets: income in, savings moved out.
  { id: "income", name: "Income", budget: 0, color: "#1e5c3f" },
  { id: "savings", name: "Savings transfer", budget: 0, color: "#143d2a" },
];

// November 2026 transactions, newest first. kind: "expense" or "income".
const TRANSACTIONS = [
  { date: "2026-11-25", desc: "Bank interest — November", category: "income", kind: "income", amount: 85000 },
  { date: "2026-11-24", desc: "Weekly market shop — vegetables, rice, eggs", category: "groceries", kind: "expense", amount: 412000 },
  { date: "2026-11-24", desc: "Dimas school lunch money (week)", category: "school", kind: "expense", amount: 150000 },
  { date: "2026-11-23", desc: "Weekend catering order — 40 lunch boxes", category: "income", kind: "income", amount: 850000 },
  { date: "2026-11-23", desc: "Petrol — Avanza full tank", category: "transport", kind: "expense", amount: 350000 },
  { date: "2026-11-22", desc: "Family lunch at warteg near Ragunan", category: "eating-out", kind: "expense", amount: 186000 },
  { date: "2026-11-21", desc: "PLN electricity token 500k", category: "utilities", kind: "expense", amount: 500000 },
  { date: "2026-11-21", desc: "Ayu's drawing class fee (November)", category: "school", kind: "expense", amount: 250000 },
  { date: "2026-11-20", desc: "Supermarket — cooking oil, detergent, soap", category: "household", kind: "expense", amount: 328000 },
  { date: "2026-11-20", desc: "Cinema — Dimas & Ayu, Saturday film", category: "fun", kind: "expense", amount: 210000 },
  { date: "2026-11-19", desc: "GoFood dinner — ayam geprek x4", category: "eating-out", kind: "expense", amount: 142000 },
  { date: "2026-11-18", desc: "Weekly market shop — fruit, chicken, tempeh", category: "groceries", kind: "expense", amount: 486000 },
  { date: "2026-11-17", desc: "Motorbike service + oil change", category: "transport", kind: "expense", amount: 275000 },
  { date: "2026-11-16", desc: "Pharmacy — fever medicine & vitamins", category: "health", kind: "expense", amount: 164000 },
  { date: "2026-11-15", desc: "Internet bill (Indihome, November)", category: "utilities", kind: "expense", amount: 385000 },
  { date: "2026-11-14", desc: "Dimas new school shoes", category: "school", kind: "expense", amount: 320000 },
  { date: "2026-11-13", desc: "Weekly market shop — rice 10kg, vegetables", category: "groceries", kind: "expense", amount: 398000 },
  { date: "2026-11-12", desc: "TransJakarta & ojek for the week", category: "transport", kind: "expense", amount: 142000 },
  { date: "2026-11-11", desc: "Budi's salary — November", category: "income", kind: "income", amount: 12500000 },
  { date: "2026-11-10", desc: "Sari's salary — November", category: "income", kind: "income", amount: 6800000 },
  { date: "2026-11-10", desc: "Rent — November (house in Cibubur)", category: "rent", kind: "expense", amount: 3200000 },
  { date: "2026-11-09", desc: "Weekly market shop — fish, vegetables, fruit", category: "groceries", kind: "expense", amount: 445000 },
  { date: "2026-11-08", desc: "Family outing — Ragunan Zoo tickets & snacks", category: "fun", kind: "expense", amount: 265000 },
  { date: "2026-11-07", desc: "Water bill (PAM Jaya, October usage)", category: "utilities", kind: "expense", amount: 178000 },
  { date: "2026-11-06", desc: "Weekly market shop — chicken, eggs, spices", category: "groceries", kind: "expense", amount: 429000 },
  { date: "2026-11-05", desc: "Ayu's school books & stationery", category: "school", kind: "expense", amount: 187000 },
  { date: "2026-11-04", desc: "Laundry — bed sheets & curtains", category: "household", kind: "expense", amount: 95000 },
  { date: "2026-11-03", desc: "Weekly market shop — vegetables, tofu, fruit", category: "groceries", kind: "expense", amount: 374000 },
  { date: "2026-11-02", desc: "Dentist check-up — Sari", category: "health", kind: "expense", amount: 220000 },
  { date: "2026-11-01", desc: "Monthly savings transfer to emergency fund", category: "savings", kind: "transfer", amount: 1500000 },
  { date: "2026-11-01", desc: "Weekend catering order — 25 snack boxes", category: "income", kind: "income", amount: 620000 },
];

// Savings goals: saved so far and the target.
const GOALS = [
  { id: "emergency", name: "Emergency fund", saved: 18400000, target: 27000000, due: "2027-06-30", note: "3 months of essential spending" },
  { id: "umrah", name: "Family Umrah trip", saved: 12500000, target: 48000000, due: "2027-12-20", note: "Saving Rp 2,500,000 a month" },
  { id: "motor", name: "New motorbike (Beat)", saved: 4300000, target: 18000000, due: "2027-04-30", note: "Replace the 2016 Vario" },
  { id: "school-fund", name: "Dimas junior-high fund", saved: 6700000, target: 15000000, due: "2027-07-01", note: "Entrance fee + first semester" },
];

// Income and spending for the last six months (for the reports view).
const MONTHLY_HISTORY = [
  { month: "Jun 2026", income: 20800000, spending: 16450000 },
  { month: "Jul 2026", income: 21400000, spending: 17820000 },
  { month: "Aug 2026", income: 20100000, spending: 15980000 },
  { month: "Sep 2026", income: 21900000, spending: 17240000 },
  { month: "Oct 2026", income: 21250000, spending: 16900000 },
  { month: "Nov 2026", income: 20855000, spending: 0 }, // November spending is summed live from TRANSACTIONS
];
