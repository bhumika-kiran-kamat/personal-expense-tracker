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
  return "₹" + Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

document.addEventListener("DOMContentLoaded", () => {
  const transactions = getTransactions();
  const categories = ["Food", "Travel", "Shopping", "Bills", "Entertainment", "Health", "Education", "Others"];
  const colors = ["#22c55e", "#3b82f6", "#f97316", "#ef4444", "#8b5cf6", "#14b8a6", "#eab308", "#64748b"];
  let income = 0;
  let totalExpense = 0;
  const categoryTotals = Object.fromEntries(categories.map((category) => [category, 0]));
  const monthlyTotals = {};

  transactions.forEach((item) => {
    const amount = Number(item.amount);
    if (!Number.isFinite(amount)) return;
    const type = String(item.type || "").trim().toLowerCase();
    if (type === "income") income += amount;
    if (type === "expense") {
      totalExpense += amount;
      if (categoryTotals[item.category] !== undefined) categoryTotals[item.category] += amount;
      const date = String(item.date || "");
      if (/^\d{4}-\d{2}/.test(date)) {
        const month = date.slice(0, 7);
        monthlyTotals[month] = (monthlyTotals[month] || 0) + amount;
      }
    }
  });

  document.getElementById("analyticsIncome").textContent = formatRupees(income);
  document.getElementById("analyticsExpense").textContent = formatRupees(totalExpense);

  const highest = categories.reduce((best, category) =>
    categoryTotals[category] > categoryTotals[best] ? category : best, categories[0]);
  document.getElementById("highestCategory").textContent =
    totalExpense > 0 ? `${highest} · ${formatRupees(categoryTotals[highest])}` : "None";

  const donut = document.getElementById("donutChart");
  const legend = document.getElementById("categoryLegend");
  let cursor = 0;
  const segments = [];
  categories.forEach((category, index) => {
    const amount = categoryTotals[category];
    const percentage = totalExpense ? (amount / totalExpense) * 100 : 0;
    const end = cursor + percentage;
    if (percentage > 0) segments.push(`${colors[index]} ${cursor}% ${end}%`);
    cursor = end;
  });
  donut.style.background = segments.length ? `conic-gradient(${segments.join(",")})` : "conic-gradient(#e2e8f0 0% 100%)";
  donut.innerHTML = `<div class="flex h-full w-full items-center justify-center rounded-full"><div class="flex h-[72%] w-[72%] items-center justify-center rounded-full bg-white text-center dark:bg-slate-800"><div><p class="text-xs text-slate-500 dark:text-slate-300">Expenses</p><p class="font-bold">${formatRupees(totalExpense)}</p></div></div></div>`;

  legend.innerHTML = "";
  categories.forEach((category, index) => {
    const amount = categoryTotals[category];
    const percentage = totalExpense ? (amount / totalExpense) * 100 : 0;
    const row = document.createElement("div");
    row.className = "flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-700";
    row.innerHTML = `<div class="flex min-w-0 items-center gap-2"><span class="h-3 w-3 shrink-0 rounded-full" style="background:${colors[index]}"></span><span class="truncate text-sm">${category}</span></div><div class="text-right text-xs"><span class="font-bold">${formatRupees(amount)}</span><span class="ml-1 text-slate-400">${percentage.toFixed(1)}%</span></div>`;
    legend.appendChild(row);
  });

  const bars = document.getElementById("monthlyBars");
  bars.innerHTML = "";
  const months = Object.keys(monthlyTotals).sort();
  if (!months.length) {
    bars.innerHTML = '<p class="m-auto self-center text-sm text-slate-500 dark:text-slate-300">No expense data available.</p>';
    return;
  }
  const max = Math.max(...months.map((month) => monthlyTotals[month]), 1);
  months.forEach((month) => {
    const wrapper = document.createElement("div");
    wrapper.className = "flex h-full min-w-12 flex-1 flex-col items-center justify-end";
    const amount = monthlyTotals[month];
    const height = Math.max((amount / max) * 82, 4);
    const monthLabel = new Date(`${month}-01T00:00:00`).toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
    wrapper.innerHTML = `<span class="mb-1 text-[10px] font-bold">${formatRupees(amount)}</span><div class="bar-grow w-full max-w-10 rounded-t-lg bg-green-500 transition-all hover:bg-green-600" style="height:${height}%"></div><span class="mt-2 text-xs">${monthLabel}</span>`;
    bars.appendChild(wrapper);
  });
});
