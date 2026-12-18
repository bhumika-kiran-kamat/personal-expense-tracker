function applyTheme() {
  document.documentElement.classList.toggle("dark", localStorage.getItem("darkMode") === "true");
}
applyTheme();

function getTransactions() {
  try {
    const value = JSON.parse(localStorage.getItem("transactions") || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function formatRupees(value) {
  const safe = Number.isFinite(value) ? value : 0;
  if (safe < 0) return "-₹" + Math.abs(safe).toLocaleString("en-IN", { maximumFractionDigits: 2 });
  return "₹" + safe.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function normalizedType(value) {
  return String(value || "").trim().toLowerCase() === "income" ? "Income" : "Expense";
}

document.addEventListener("DOMContentLoaded", () => {
  let transactions = getTransactions();
  const profile = (() => {
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch { return {}; }
  })();
  const demoSession = (() => {
    try { return JSON.parse(localStorage.getItem("demoSession") || "{}") || {}; } catch { return {}; }
  })();

  document.getElementById("welcomeName").textContent =
    "Welcome, " + (profile.name || demoSession.email?.split("@")[0] || "User");

  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("demoSession");
    window.location.href = "login.html";
  });

  function calculate() {
    let income = 0;
    let expense = 0;
    transactions.forEach((item) => {
      const amount = Number(item.amount);
      if (!Number.isFinite(amount)) return;
      if (String(item.type).toLowerCase() === "income") income += amount;
      else if (String(item.type).toLowerCase() === "expense") expense += amount;
    });
    return { income, expense, balance: income - expense };
  }

  function animateValue(element, target) {
    const start = 0;
    const duration = 650;
    const startTime = performance.now();
    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (target - start) * eased;
      element.textContent = formatRupees(current);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function renderSummary() {
    const totals = calculate();
    animateValue(document.getElementById("balance"), totals.balance);
    animateValue(document.getElementById("income"), totals.income);
    animateValue(document.getElementById("expense"), totals.expense);
    const balanceElement = document.getElementById("balance");
    balanceElement.className = totals.balance < 0
      ? "mt-3 text-3xl font-bold text-red-500"
      : "mt-3 text-3xl font-bold text-green-600";

    const now = new Date();
    const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const currentExpenses = transactions
      .filter((item) => String(item.type).toLowerCase() === "expense" && String(item.date).startsWith(monthPrefix))
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const budget = Number(localStorage.getItem("budget"));
    const status = document.getElementById("budgetStatus");
    const progress = document.getElementById("budgetProgress");

    if (!Number.isFinite(budget) || budget <= 0) {
      status.textContent = "No monthly budget set. Add a budget from Profile.";
      status.className = "mb-2 text-sm text-amber-600 dark:text-amber-400";
      progress.className = "h-full w-0 rounded-full bg-green-500 transition-all duration-700";
      return;
    }
    const percentage = (currentExpenses / budget) * 100;
    const display = Math.round(percentage * 10) / 10;
    const remaining = budget - currentExpenses;
    status.textContent = `${formatRupees(currentExpenses)} spent · ${display}% used · ${remaining >= 0 ? formatRupees(remaining) + " remaining" : "Exceeded by " + formatRupees(-remaining)}`;
    status.className = remaining < 0
      ? "mb-2 text-sm font-semibold text-red-600"
      : "mb-2 text-sm text-slate-500 dark:text-slate-300";
    progress.className = remaining < 0
      ? "h-full rounded-full bg-red-500 transition-all duration-700"
      : "h-full rounded-full bg-green-500 transition-all duration-700";
    requestAnimationFrame(() => { progress.style.width = Math.min(percentage, 100) + "%"; });
  }

  function renderRecent() {
    const container = document.getElementById("recentTransactions");
    container.innerHTML = "";
    if (!transactions.length) {
      container.innerHTML = '<p class="rounded-lg bg-slate-50 p-4 text-center text-slate-500 dark:bg-slate-700 dark:text-slate-300">No transactions found. Add your first transaction!</p>';
      return;
    }
    transactions.slice().reverse().slice(0, 5).forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "slide-in flex flex-col gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between";
      row.style.animationDelay = `${index * 60}ms`;
      const normalized = normalizedType(item.type);
      const amountColor = normalized === "Income" ? "text-green-600" : "text-red-500";
      row.innerHTML = `
        <div class="min-w-0"><p class="font-semibold">${escapeHtml(item.title)}</p><p class="text-xs text-slate-500 dark:text-slate-300">${escapeHtml(item.category)} · ${escapeHtml(item.date)} · ${normalized}</p></div>
        <div class="flex items-center justify-between gap-3 sm:justify-end"><span class="font-bold ${amountColor}">${formatRupees(Number(item.amount))}</span><button type="button" class="delete-btn rounded-lg bg-red-500 px-3 py-2 text-xs font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-red-600" data-id="${escapeHtml(item.id)}">Delete</button></div>`;
      container.appendChild(row);
    });
    container.querySelectorAll(".delete-btn").forEach((button) => {
      button.addEventListener("click", () => {
        transactions = transactions.filter((item) => String(item.id) !== String(button.dataset.id));
        localStorage.setItem("transactions", JSON.stringify(transactions));
        renderRecent();
        renderSummary();
      });
    });
  }

  function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = String(value);
    return div.innerHTML;
  }

  renderSummary();
  renderRecent();
});
