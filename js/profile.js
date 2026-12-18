function applyTheme() {
  document.documentElement.classList.toggle("dark", localStorage.getItem("darkMode") === "true");
}
applyTheme();

function safeProfile() {
  try {
    const value = JSON.parse(localStorage.getItem("profile") || "null");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("profileForm");
  const name = document.getElementById("name");
  const email = document.getElementById("email");
  const budget = document.getElementById("budget");
  const darkMode = document.getElementById("darkMode");
  const error = document.getElementById("profileError");
  const success = document.getElementById("profileSuccess");
  const profile = safeProfile();

  name.value = profile.name || "";
  email.value = profile.email || "";
  budget.value = profile.budget != null ? profile.budget : (localStorage.getItem("budget") || "");
  darkMode.checked = localStorage.getItem("darkMode") === "true";

  darkMode.addEventListener("change", () => {
    localStorage.setItem("darkMode", String(darkMode.checked));
    applyTheme();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    error.classList.add("hidden");
    success.classList.add("hidden");
    const nameValue = name.value.trim();
    const emailValue = email.value.trim();
    const budgetValue = Number(budget.value);
    if (!nameValue) {
      error.textContent = "Please enter your name.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      error.textContent = "Please enter a valid email address.";
    } else if (!Number.isFinite(budgetValue) || budgetValue < 0) {
      error.textContent = "Monthly budget must be zero or greater.";
    } else {
      localStorage.setItem("profile", JSON.stringify({ name: nameValue, email: emailValue, budget: budgetValue }));
      localStorage.setItem("budget", String(budgetValue));
      success.textContent = "Profile saved successfully.";
      success.classList.remove("hidden");
      return;
    }
    error.classList.remove("hidden");
  });
});
