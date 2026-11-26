/* Rumah Tangga — the app itself: routing, rendering, forms and saving.
   Loads data.js (figures) and charts.js (SVG). State the family changes
   (budgets, added transactions, goal savings) is kept in localStorage. */

const STORE_KEY = "rumahtangga-v1";

// Categories with a budget of 0 are bookkeeping rows (income in, savings
// moved out), not spending budgets: the budget views skip them.
function isBudgetCategory(c) { return c.budget > 0; }

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { budgets: {}, extraTx: [], deletedTx: [], goalAdds: {}, newGoals: [] };
    const s = JSON.parse(raw);
    return { budgets: s.budgets || {}, extraTx: s.extraTx || [], deletedTx: s.deletedTx || [], goalAdds: s.goalAdds || {}, newGoals: s.newGoals || [] };
  } catch (e) { return { budgets: {}, extraTx: [], deletedTx: [], goalAdds: {}, newGoals: [] }; }
}
let store = loadStore();
function saveStore() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {} }

function formatRupiah(n) {
  const sign = n < 0 ? "-Rp " : "Rp ";
  return sign + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
function shortRupiah(n) {
  if (Math.abs(n) >= 1000000) return "Rp " + (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1).replace(".", ",") + " jt";
  return "Rp " + Math.round(n / 1000) + " rb";
}
function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function categoryById(id) { return CATEGORIES.find(c => c.id === id) || { id: id, name: id, budget: 0, color: "#6b7263" }; }
function budgetLimit(cat) { return store.budgets[cat.id] != null ? store.budgets[cat.id] : cat.budget; }

// All transactions for the shown month: seed minus deleted, plus added.
function allTransactions() {
  const seed = TRANSACTIONS.filter(t => store.deletedTx.indexOf(t.date + "|" + t.desc) === -1);
  return seed.concat(store.extraTx).sort((a, b) => (b.date + b.desc).localeCompare(a.date + a.desc));
}
function monthIncome() { return INCOME_SOURCES.reduce((s, x) => s + x.amount, 0); }
function monthSpending() {
  return allTransactions().filter(t => t.kind === "expense").reduce((s, t) => s + t.amount, 0);
}
function spentByCategory() {
  const out = {};
  for (const t of allTransactions()) if (t.kind === "expense") out[t.category] = (out[t.category] || 0) + t.amount;
  return out;
}
function allGoals() {
  const base = GOALS.map(g => ({ ...g, saved: g.saved + (store.goalAdds[g.id] || 0) }));
  return base.concat(store.newGoals.map(g => ({ ...g, saved: g.saved || 0 })));
}

/* ---------- routing ---------- */
const ROUTES = ["dashboard", "budgets", "transactions", "goals", "reports", "guide"];
function currentRoute() {
  const h = (location.hash || "#/dashboard").replace(/^#\/?/, "");
  return ROUTES.indexOf(h) === -1 ? "dashboard" : h;
}
function showRoute(route) {
  document.querySelectorAll(".view").forEach(v => { v.hidden = v.dataset.view !== route; });
  document.querySelectorAll(".mainnav a").forEach(a => a.classList.toggle("active", a.dataset.route === route));
  document.title = "Rumah Tangga — " + route[0].toUpperCase() + route.slice(1);
  window.scrollTo(0, 0);
  if (route === "dashboard") renderDashboard();
  if (route === "budgets") renderBudgets();
  if (route === "transactions") renderTransactions();
  if (route === "goals") renderGoals();
  if (route === "reports") renderReports();
}
window.addEventListener("hashchange", () => showRoute(currentRoute()));

/* ---------- dashboard ---------- */
function renderDashboard() {
  const income = monthIncome(), spent = monthSpending(), left = income - spent;
  const byCat = spentByCategory();
  const totalBudget = CATEGORIES.reduce((s, c) => s + budgetLimit(c), 0);
  document.getElementById("dash-cards").innerHTML =
    statCard("Income", formatRupiah(income), "4 sources, payday 25th", "good") +
    statCard("Spent so far", formatRupiah(spent), shortRupiah(left) + " left of income", spent > income ? "bad" : "") +
    statCard("Budget used", Math.round(spent / totalBudget * 100) + "%", "of " + formatRupiah(totalBudget) + " planned", spent > totalBudget ? "bad" : "warn") +
    statCard("Saved this month", formatRupiah(left > 0 ? left : 0), "moves to goals on the 25th", "good");

  const parts = CATEGORIES.map(c => ({ name: c.name, value: byCat[c.id] || 0, color: c.color }))
    .filter(p => p.value > 0).sort((a, b) => b.value - a.value);
  document.getElementById("dash-donut").innerHTML = donutChart(parts, 260);
  document.getElementById("dash-legend").innerHTML = parts.map(p =>
    '<span><span><span class="cat-dot" style="background:' + p.color + '"></span>' + escapeHtml(p.name) + '</span><b>' + formatRupiah(p.value) + '</b></span>').join("");

  const alerts = CATEGORIES.filter(isBudgetCategory).map(c => {
    const s = byCat[c.id] || 0, lim = budgetLimit(c), pct = lim ? s / lim : 0;
    return { c: c, spent: s, lim: lim, pct: pct };
  }).sort((a, b) => b.pct - a.pct).slice(0, 4);
  document.getElementById("dash-alerts").innerHTML = alerts.map(a => {
    const tag = a.pct > 1 ? '<span class="tag over">OVER BUDGET</span>'
      : a.pct === 1 ? '<span class="tag close">AT THE LIMIT</span>'
      : a.pct >= 0.8 ? '<span class="tag close">NEARLY THERE</span>' : '<span class="tag ok">ON TRACK</span>';
    return '<li><b>' + escapeHtml(a.c.name) + '</b>' + tag + '<br><span class="hint">' + formatRupiah(a.spent) + ' of ' + formatRupiah(a.lim) + ' (' + Math.round(a.pct * 100) + '%)</span></li>';
  }).join("");

  const recent = allTransactions().slice(0, 6);
  document.getElementById("dash-recent").innerHTML = txTableHead() + recent.map(txRow).join("");

  document.getElementById("dash-goals").innerHTML = allGoals().slice(0, 3).map(g => {
    const pct = Math.min(100, Math.round(g.saved / g.target * 100));
    return '<div class="goal-mini"><b>' + escapeHtml(g.name) + '</b>' + formatRupiah(g.saved) + ' of ' + formatRupiah(g.target)
      + '<div class="bar"><i style="width:' + pct + '%"></i></div><span class="hint">' + pct + '% — due ' + g.due + '</span></div>';
  }).join("");
}
function statCard(label, value, sub, tone) {
  return '<div class="stat ' + tone + '"><div class="label">' + label + '</div><div class="value">' + value + '</div><div class="sub">' + sub + '</div></div>';
}

/* ---------- budgets ---------- */
function renderBudgets() {
  const byCat = spentByCategory();
  const totalBudget = CATEGORIES.reduce((s, c) => s + budgetLimit(c), 0);
  const totalSpent = CATEGORIES.reduce((s, c) => s + (byCat[c.id] || 0), 0);
  document.getElementById("budget-summary").innerHTML =
    '<span>Total planned: <b>' + formatRupiah(totalBudget) + '</b></span>' +
    '<span>Spent so far: <b>' + formatRupiah(totalSpent) + '</b></span>' +
    '<span>Still to spend: <b>' + formatRupiah(Math.max(0, totalBudget - totalSpent)) + '</b></span>';
  document.getElementById("budget-grid").innerHTML = CATEGORIES.filter(isBudgetCategory).map(c => {
    const spent = byCat[c.id] || 0, lim = budgetLimit(c), pct = lim ? Math.min(100, spent / lim * 100) : 0;
    const cls = spent > lim ? "over" : spent / lim >= 0.8 ? "warn" : "";
    const leftTxt = spent > lim
      ? 'Over by ' + formatRupiah(spent - lim)
      : formatRupiah(lim - spent) + ' left';
    return '<div class="budget-card"><h3><span class="cat-dot" style="background:' + c.color + '"></span>' + escapeHtml(c.name) + '</h3>'
      + '<div class="spent">' + formatRupiah(spent) + '</div><div class="of">of ' + formatRupiah(lim) + ' planned</div>'
      + '<div class="bar"><i class="' + cls + '" style="width:' + pct + '%"></i></div>'
      + '<div class="left' + (spent > lim ? ' over' : '') + '">' + leftTxt + ' (' + Math.round(spent / lim * 100) + '%)</div>'
      + '<div class="edit"><label>Monthly limit <input type="number" min="0" step="50000" value="' + lim + '" data-cat="' + c.id + '" aria-label="Monthly limit for ' + escapeHtml(c.name) + '"></label>'
      + '<button class="btn small" type="button" data-save-cat="' + c.id + '">Save</button></div></div>';
  }).join("");
  document.querySelectorAll("[data-save-cat]").forEach(btn => {
    btn.addEventListener("click", () => {
      const input = document.querySelector('input[data-cat="' + btn.dataset.saveCat + '"]');
      const v = parseInt(input.value, 10);
      if (isNaN(v) || v < 0) { input.focus(); return; }
      store.budgets[btn.dataset.saveCat] = v;
      saveStore();
      renderBudgets();
    });
  });
}

/* ---------- transactions ---------- */
function txTableHead() {
  return '<thead><tr><th>Date</th><th>Description</th><th class="hide-mobile">Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>';
}
function txRow(t) {
  const cat = categoryById(t.category);
  const key = t.date + "|" + t.desc;
  const amountCell = t.kind === "income"
    ? '<td class="num pos">+' + formatRupiah(t.amount) + '</td>'
    : t.kind === "transfer"
      ? '<td class="num">&#8594; ' + formatRupiah(t.amount) + '</td>'
      : '<td class="num neg">\u2212' + formatRupiah(t.amount) + '</td>';
  return '<tr><td>' + t.date.slice(5) + '</td><td>' + escapeHtml(t.desc) + '</td>'
    + '<td class="hide-mobile"><span class="cat-dot" style="background:' + cat.color + '"></span>' + escapeHtml(cat.name) + '</td>'
    + amountCell
    + '<td><button class="linklike" type="button" data-del="' + escapeHtml(key) + '">Delete</button></td></tr>';
}
function renderTransactions() {
  const sel = document.getElementById("tx-category");
  if (sel.options.length === 0) {
    sel.innerHTML = CATEGORIES.filter(isBudgetCategory).map(c => '<option value="' + c.id + '">' + escapeHtml(c.name) + '</option>').join("");
  }
  const filt = document.getElementById("tx-filter");
  if (filt.options.length <= 1) {
    filt.innerHTML = '<option value="">All categories</option>' + CATEGORIES.map(c => '<option value="' + c.id + '">' + escapeHtml(c.name) + '</option>').join("");
  }
  const cat = filt.value, q = (document.getElementById("tx-search").value || "").toLowerCase();
  let list = allTransactions();
  if (cat) list = list.filter(t => t.category === cat);
  if (q) list = list.filter(t => t.desc.toLowerCase().indexOf(q) !== -1);
  document.getElementById("tx-count").textContent = list.length + " shown";
  document.getElementById("tx-table").innerHTML = txTableHead() + list.map(txRow).join("") + "</tbody>";
  document.querySelectorAll("[data-del]").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.del;
      const [date, desc] = key.split("|");
      const idx = store.extraTx.findIndex(t => t.date === date && t.desc === desc);
      if (idx !== -1) store.extraTx.splice(idx, 1);
      else if (store.deletedTx.indexOf(key) === -1) store.deletedTx.push(key);
      saveStore();
      renderTransactions();
    });
  });
}

/* ---------- goals ---------- */
function renderGoals() {
  document.getElementById("goal-grid").innerHTML = allGoals().map(g => {
    const pct = Math.min(100, Math.round(g.saved / g.target * 100));
    const done = g.saved >= g.target;
    return '<div class="goal-card"><h3>' + escapeHtml(g.name) + '</h3>'
      + '<div class="saved">' + formatRupiah(g.saved) + '</div><div class="of">of ' + formatRupiah(g.target) + ' target</div>'
      + '<div class="bar"><i style="width:' + pct + '%"></i></div>'
      + '<div class="hint">' + pct + '% saved · due ' + g.due + (g.note ? ' · ' + escapeHtml(g.note) : '') + '</div>'
      + (done ? '<p><b>Goal reached — well done!</b></p>'
        : '<div class="add-save"><input type="number" min="10000" step="10000" placeholder="100000" data-goal="' + g.id + '" aria-label="Amount to add to ' + escapeHtml(g.name) + '">'
        + '<button class="btn small" type="button" data-add-goal="' + g.id + '">Add savings</button></div>')
      + '</div>';
  }).join("");
  document.querySelectorAll("[data-add-goal]").forEach(btn => {
    btn.addEventListener("click", () => {
      const input = document.querySelector('input[data-goal="' + btn.dataset.addGoal + '"]');
      const v = parseInt(input.value, 10);
      if (isNaN(v) || v <= 0) { input.focus(); return; }
      const id = btn.dataset.addGoal;
      if (GOALS.some(g => g.id === id)) store.goalAdds[id] = (store.goalAdds[id] || 0) + v;
      else {
        const g = store.newGoals.find(x => x.id === id);
        if (g) g.saved = (g.saved || 0) + v;
      }
      saveStore();
      renderGoals();
    });
  });
}

/* ---------- reports ---------- */
function renderReports() {
  const hist = MONTHLY_HISTORY.map(m => {
    if (m.month === "Nov 2026") return { month: "Nov 2026", income: monthIncome(), spending: monthSpending() };
    return m;
  });
  document.getElementById("report-bars").innerHTML = barChart(hist);
  const byCat = spentByCategory();
  const top = CATEGORIES.map(c => ({ name: c.name, spent: byCat[c.id] || 0, color: c.color }))
    .sort((a, b) => b.spent - a.spent).slice(0, 5);
  document.getElementById("report-top").innerHTML = top.map((t, i) =>
    '<li><span class="cat-dot" style="background:' + t.color + '"></span><b>' + escapeHtml(t.name) + '</b> — ' + formatRupiah(t.spent) + '</li>').join("");
  document.getElementById("report-table").innerHTML =
    '<thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Saved</th></tr></thead><tbody>'
    + hist.map(m => '<tr><td>' + m.month + '</td><td class="num pos">' + formatRupiah(m.income) + '</td><td class="num neg">' + formatRupiah(m.spending) + '</td><td class="num">' + formatRupiah(m.income - m.spending) + '</td></tr>').join("") + '</tbody>';
}

/* ---------- forms ---------- */
function initForms() {
  const dateInput = document.getElementById("tx-date");
  dateInput.value = "2026-11-26";
  document.getElementById("tx-form").addEventListener("submit", e => {
    e.preventDefault();
    const tx = {
      date: dateInput.value,
      desc: document.getElementById("tx-desc").value.trim(),
      category: document.getElementById("tx-kind").value === "income" ? "income" : document.getElementById("tx-category").value,
      kind: document.getElementById("tx-kind").value,
      amount: parseInt(document.getElementById("tx-amount").value, 10),
    };
    if (!tx.desc || isNaN(tx.amount) || tx.amount <= 0) return;
    store.extraTx.push(tx);
    saveStore();
    e.target.reset();
    dateInput.value = "2026-11-26";
    renderTransactions();
  });
  document.getElementById("tx-filter").addEventListener("change", renderTransactions);
  document.getElementById("tx-search").addEventListener("input", renderTransactions);

  const goalDate = document.getElementById("goal-date");
  goalDate.value = "2027-12-31";
  document.getElementById("goal-form").addEventListener("submit", e => {
    e.preventDefault();
    const name = document.getElementById("goal-name").value.trim();
    const target = parseInt(document.getElementById("goal-target").value, 10);
    const due = goalDate.value;
    if (!name || isNaN(target) || target <= 0) return;
    store.newGoals.push({ id: "g" + Date.now(), name: name, saved: 0, target: target, due: due, note: "" });
    saveStore();
    e.target.reset();
    goalDate.value = "2027-12-31";
    renderGoals();
  });
}

initForms();
showRoute(currentRoute());
