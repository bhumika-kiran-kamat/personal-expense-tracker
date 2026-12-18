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

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = String(value);
  return div.innerHTML;
}

function formatRupees(value) {
  return "₹" + Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function normalizedType(value) {
  return String(value || "").trim().toLowerCase() === "income" ? "Income" : "Expense";
}

document.addEventListener("DOMContentLoaded", () => {
  let transactions = getTransactions();
  const tbody = document.getElementById("historyData");
  const search = document.getElementById("searchInput");
  const category = document.getElementById("categoryFilter");
  const type = document.getElementById("typeFilter");
  const sort = document.getElementById("sortFilter");

  function render() {
    let rows = transactions.filter((item) =>
      String(item.title || "").toLowerCase().includes(search.value.trim().toLowerCase()) &&
      (!category.value || item.category === category.value) &&
      (!type.value || normalizedType(item.type) === type.value)
    );
    rows.sort((a, b) => {
      if (sort.value === "oldest") return String(a.date).localeCompare(String(b.date));
      if (sort.value === "highest") return Number(b.amount) - Number(a.amount);
      if (sort.value === "lowest") return Number(a.amount) - Number(b.amount);
      return String(b.date).localeCompare(String(a.date));
    });

    tbody.innerHTML = "";
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="p-6 text-center text-slate-500 dark:text-slate-300">No transactions found.</td></tr>';
      return;
    }
    rows.forEach((item) => {
      const tr = document.createElement("tr");
      tr.className = "fade-in border-b border-slate-100 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-700";
      const normalized = normalizedType(item.type);
      tr.innerHTML = `
        <td class="p-4 font-semibold">${escapeHtml(item.title)}</td>
        <td class="p-4 ${normalized === "Income" ? "text-green-600" : "text-red-500"}">${formatRupees(item.amount)}</td>
        <td class="p-4">${escapeHtml(item.category)}</td>
        <td class="p-4">${escapeHtml(item.date)}</td>
        <td class="p-4"><span class="rounded-full px-2 py-1 text-xs font-bold ${normalized === "Income" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}">${normalized}</span></td>
        <td class="p-4"><button type="button" class="delete-btn rounded-lg bg-[#ef4444] px-3 py-2 text-sm font-bold text-white transition-all hover:bg-[#dc2626] active:scale-95" data-id="${escapeHtml(item.id)}">Delete</button></td>`;
      tbody.appendChild(tr);
    });
    tbody.querySelectorAll(".delete-btn").forEach((button) => {
      button.addEventListener("click", () => {
        transactions = transactions.filter((item) => String(item.id) !== String(button.dataset.id));
        localStorage.setItem("transactions", JSON.stringify(transactions));
        render();
      });
    });
  }

  [search, category, type, sort].forEach((control) => control.addEventListener("input", render));
  render();
});
