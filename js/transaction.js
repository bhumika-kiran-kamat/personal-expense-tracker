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

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("transactionForm");
  const title = document.getElementById("title");
  const amount = document.getElementById("amount");
  const category = document.getElementById("category");
  const date = document.getElementById("date");
  const type = document.getElementById("type");
  const error = document.getElementById("formError");
  const success = document.getElementById("formSuccess");
  const incomeButton = document.getElementById("incomeTypeBtn");
  const expenseButton = document.getElementById("expenseTypeBtn");
  date.value = new Date().toISOString().slice(0, 10);

  function selectType(selectedType) {
    type.value = selectedType;
    incomeButton.className = selectedType === "Income"
      ? "rounded-xl border-2 border-green-500 bg-green-500 px-3 py-3 font-bold text-white ring-2 ring-green-200 transition-all"
      : "rounded-xl border-2 border-green-500 bg-green-50 px-3 py-3 font-bold text-green-700 transition-all hover:bg-green-100";
    expenseButton.className = selectedType === "Expense"
      ? "rounded-xl border-2 border-red-500 bg-red-500 px-3 py-3 font-bold text-white ring-2 ring-red-200 transition-all"
      : "rounded-xl border-2 border-red-500 bg-red-50 px-3 py-3 font-bold text-red-700 transition-all hover:bg-red-100";
  }

  incomeButton.addEventListener("click", () => selectType("Income"));
  expenseButton.addEventListener("click", () => selectType("Expense"));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    error.classList.add("hidden");
    success.classList.add("hidden");

    const titleValue = title.value.trim();
    const amountValue = Number(amount.value);
    if (!titleValue) {
      error.textContent = "Please enter a transaction title.";
    } else if (!Number.isFinite(amountValue) || amountValue <= 0) {
      error.textContent = "Amount must be greater than zero.";
    } else if (!category.value) {
      error.textContent = "Please select a category.";
    } else if (!date.value) {
      error.textContent = "Please select a date.";
    } else if (!type.value) {
      error.textContent = "Please select a transaction type.";
    } else {
      const transactions = getTransactions();
      transactions.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
        title: titleValue,
        amount: amountValue,
        category: category.value,
        date: date.value,
        type: type.value
      });
      localStorage.setItem("transactions", JSON.stringify(transactions));
      form.reset();
      date.value = new Date().toISOString().slice(0, 10);
      selectType("");
      success.textContent = "Transaction saved successfully.";
      success.classList.remove("hidden");
      return;
    }
    error.classList.remove("hidden");
  });
});
