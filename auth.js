/* ============================================
   auth.js — Login / Logout / Session
   ============================================ */

let currentUser = null;

function handleLogin() {
  const username = document.getElementById("loginUsername").value.trim();
  const password = document.getElementById("loginPassword").value.trim();
  const errorBox = document.getElementById("loginError");

  const db = DB.load();
  const user = db.users.find(u => u.username === username && u.password === password);

  if (user) {
    currentUser = user;
    errorBox.style.display = "none";
    document.getElementById("loginPage").style.display = "none";
    document.getElementById("appPage").style.display = "flex";
    document.getElementById("sidebarUsername").textContent = "👤 " + user.username;
    document.getElementById("sidebarEmail").textContent = user.email;
    navigate("dashboard");
  } else {
    errorBox.textContent = "Invalid username or password. Try: demo / demo123";
    errorBox.style.display = "block";
  }
}

function handleLogout() {
  currentUser = null;
  document.getElementById("appPage").style.display = "none";
  document.getElementById("loginPage").style.display = "flex";
  document.getElementById("loginUsername").value = "";
  document.getElementById("loginPassword").value = "";
}

// Allow pressing Enter to login
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("loginPassword").addEventListener("keydown", e => {
    if (e.key === "Enter") handleLogin();
  });
  document.getElementById("loginUsername").addEventListener("keydown", e => {
    if (e.key === "Enter") handleLogin();
  });
});
