/* ============================================
   app.js — Main App Controller
   Navigation, Sidebar Toggle
   ============================================ */

const PAGE_TITLES = {
  dashboard:    "Dashboard",
  transactions: "Transactions",
  budget:       "Budget Planner",
  investments:  "Investments",
  goals:        "Savings Goals",
  reports:      "Reports & Analytics"
};

const PAGE_RENDERERS = {
  dashboard:    renderDashboard,
  transactions: renderTransactions,
  budget:       renderBudget,
  investments:  renderInvestments,
  goals:        renderGoals,
  reports:      renderReports
};

function navigate(pageName) {
  // Hide all pages
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  // Deactivate all nav buttons
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));

  // Show selected page
  document.getElementById("page-" + pageName).classList.add("active");
  // Highlight nav button
  const navBtn = document.getElementById("nav-" + pageName);
  if (navBtn) navBtn.classList.add("active");

  // Update topbar title
  document.getElementById("pageTitle").textContent = PAGE_TITLES[pageName] || pageName;

  // Render page content
  if (PAGE_RENDERERS[pageName]) {
    PAGE_RENDERERS[pageName]();
  }
}

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("collapsed");
}
