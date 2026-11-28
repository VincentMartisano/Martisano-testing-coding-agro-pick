// AGRO-PICK demo system - NO DATABASE.
// Accounts and login session are stored only in this browser using localStorage.
// This is for classroom/demo use, not secure production authentication.

const USERS_KEY = "agropick_demo_users";
const SESSION_KEY = "agropick_demo_session";

function getUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function showMessage(element, message, isError = false) {
  if (!element) return;
  element.textContent = message;
  element.style.display = "block";
  element.classList.toggle("error", isError);
}

// Home page mobile navigation
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const opened = navLinks.classList.toggle("show");
    menuToggle.setAttribute("aria-expanded", String(opened));
  });
}

// Login page show/hide password
const togglePassword = document.getElementById("togglePassword");
const passwordInput = document.getElementById("password");
if (togglePassword && passwordInput) {
  togglePassword.addEventListener("click", () => {
    const show = passwordInput.type === "password";
    passwordInput.type = show ? "text" : "password";
    togglePassword.textContent = show ? "◎" : "◉";
    togglePassword.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });
}

// Register page show/hide password controls
const showAllPasswords = document.getElementById("showAllPasswords");
const registerPasswordFields = [
  document.getElementById("registerPassword"),
  document.getElementById("confirmPassword")
].filter(Boolean);

if (showAllPasswords) {
  showAllPasswords.addEventListener("change", () => {
    registerPasswordFields.forEach(field => {
      field.type = showAllPasswords.checked ? "text" : "password";
    });
  });
}

document.querySelectorAll(".register-password-toggle").forEach(button => {
  button.addEventListener("click", () => {
    const field = document.getElementById(button.dataset.toggle);
    if (!field) return;
    const show = field.type === "password";
    field.type = show ? "text" : "password";
    button.textContent = show ? "◎" : "◉";
    button.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });
});

// Registration: save a demo account in this browser only.
const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");
if (registerForm && registerMessage) {
  registerForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!name || !email || !password || !confirmPassword) {
      showMessage(registerMessage, "Please complete all fields.", true);
      return;
    }
    if (password.length < 8) {
      showMessage(registerMessage, "Password must be at least 8 characters.", true);
      return;
    }
    if (password !== confirmPassword) {
      showMessage(registerMessage, "Passwords do not match. Please try again.", true);
      return;
    }

    const users = getUsers();
    if (users.some(user => user.email === email)) {
      showMessage(registerMessage, "This email is already registered. Please login.", true);
      return;
    }

    users.push({ name, email, password });
    saveUsers(users);
    showMessage(registerMessage, "Registration successful! You can now login.");
    registerForm.reset();
    if (showAllPasswords) showAllPasswords.checked = false;
    registerPasswordFields.forEach(field => field.type = "password");
    window.setTimeout(() => { window.location.href = "login.html"; }, 1000);
  });
}

// Login: compare against the browser's locally saved demo accounts.
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
if (loginForm && loginMessage) {
  loginForm.addEventListener("submit", event => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const user = getUsers().find(item => item.email === email && item.password === password);

    if (!user) {
      showMessage(loginMessage, "Incorrect email or password. Please register first.", true);
      return;
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify({
      name: user.name,
      email: user.email
    }));
    showMessage(loginMessage, "Login successful! Opening dashboard...");
    window.setTimeout(() => { window.location.href = "dashboard.html"; }, 700);
  });
}

// Dashboard: display the current browser session and handle logout.
const greeting = document.querySelector(".welcome h1");
if (greeting) {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    if (session && session.name) greeting.textContent = `Good day, ${session.name}!`;
  } catch (error) {
    // Keep the default dashboard greeting if session data is unavailable.
  }
}

const logoutLink = document.getElementById("logoutLink");
if (logoutLink) {
  logoutLink.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
  });
}
