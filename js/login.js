function applyTheme() {
  document.documentElement.classList.toggle("dark", localStorage.getItem("darkMode") === "true");
}
applyTheme();

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  const email = document.getElementById("email");
  const password = document.getElementById("password");
  const remember = document.getElementById("rememberMe");
  const toggle = document.getElementById("togglePassword");
  const error = document.getElementById("loginError");

  toggle.addEventListener("click", () => {
    const show = password.type === "password";
    password.type = show ? "text" : "password";
    toggle.textContent = show ? "Hide" : "Show";
    toggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    error.classList.add("hidden");
    const emailValue = email.value.trim();
    if (!emailValue || !password.value) {
      error.textContent = "Please enter both email and password.";
      error.classList.remove("hidden");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      error.textContent = "Please enter a valid email address.";
      error.classList.remove("hidden");
      email.focus();
      return;
    }
    localStorage.setItem("demoSession", JSON.stringify({ email: emailValue, remember: remember.checked }));
    window.location.href = "dashboard.html";
  });
});
