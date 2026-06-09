/* ============================================
   budget.js — Budget Planner Page
   Set monthly limits, track spending
   ============================================ */

function renderBudget() {
  const uid    = currentUser.user_id;
  const mo     = thisMonth();
  const catMap = DB.getCategoryMap();
  const expenseCats = DB.getCategories().filter(c => c.category_id <= 7);
  const catOpts = expenseCats.map(c =>
    `<option value="${c.category_id}">${c.name}</option>`
  ).join("");

  document.getElementById("page-budget").innerHTML = `
    <div class="flex-between mb-20">
      <p style="color:var(--muted);font-size:13px">Month: <strong>${mo}</strong></p>
      <button class="btn-primary" onclick="toggleBudgetForm()">+ Set Budget</button>
    </div>

    <div id="budgetFormWrap" style="display:none">
      <div class="form-card mb-20">
        <div class="form-inline-2">
          <div class="form-group">
            <label>Category</label>
            <select id="bCat">${catOpts}</select>
          </div>
          <div class="form-group">
            <label>Monthly Limit (₹)</label>
            <input type="number" id="bLimit" placeholder="e.g. 5000" />
          </div>
        </div>
        <div class="form-actions">
          <button class="btn-teal" onclick="saveBudget()">Save Budget</button>
          <button class="btn-cancel" onclick="toggleBudgetForm()">Cancel</button>
        </div>
      </div>
    </div>

    <div id="budgetList"></div>
  `;

  loadBudgetList();
}

function toggleBudgetForm() {
  const wrap = document.getElementById("budgetFormWrap");
  wrap.style.display = wrap.style.display === "none" ? "block" : "none";
}

function saveBudget() {
  const cat   = Number(document.getElementById("bCat").value);
  const limit = Number(document.getElementById("bLimit").value);
  if (!limit || limit <= 0) return notify("Enter a valid limit amount", "error");

  DB.saveBudget({
    user_id: currentUser.user_id,
    category_id: cat,
    month_year: thisMonth(),
    limit_amount: limit
  });
  notify("Budget saved");
  toggleBudgetForm();
  loadBudgetList();
}

function deleteBudget(id) {
  DB.deleteBudget(id);
  notify("Budget removed");
  loadBudgetList();
}

function loadBudgetList() {
  const uid    = currentUser.user_id;
  const mo     = thisMonth();
  const catMap = DB.getCategoryMap();
  const budgets = DB.getBudgets(uid, mo);

  // Calculate spent per category this month
  const spentMap = {};
  DB.getTransactions(uid)
    .filter(t => t.type === "EXPENSE" && t.txn_date.startsWith(mo))
    .forEach(t => { spentMap[t.category_id] = (spentMap[t.category_id] || 0) + Number(t.amount); });

  const container = document.getElementById("budgetList");

  if (budgets.length === 0) {
    container.innerHTML = `<div class="card"><p class="empty-state">No budgets set for ${mo}. Add one above!</p></div>`;
    return;
  }

  container.innerHTML = budgets.map(b => {
    const spent  = spentMap[b.category_id] || 0;
    const pct    = Math.min((spent / b.limit_amount) * 100, 100);
    const over   = spent > b.limit_amount;
    const warn   = pct >= 80 && !over;
    const barCls = over ? "progress-red" : warn ? "progress-amber" : "progress-teal";
    const badge  = over
      ? `<span class="badge badge-over">⚠️ OVER BUDGET</span>`
      : warn ? `<span class="badge badge-warn">⚠️ 80% used</span>` : "";

    return `
      <div class="budget-card mb-16">
        <div class="flex-between mb-16">
          <div>
            <span class="budget-name">${catMap[b.category_id]}</span>
            ${badge}
          </div>
          <div class="flex-gap">
            <span style="font-size:13px;color:var(--muted)">${fmt(spent)} / ${fmt(b.limit_amount)}</span>
            <button class="btn-icon" onclick="deleteBudget(${b.budget_id})">🗑️</button>
          </div>
        </div>
        <div class="progress-track">
          <div class="progress-fill ${barCls}" style="width:${pct}%"></div>
        </div>
        <div class="flex-between" style="margin-top:6px;font-size:12px;color:var(--muted)">
          <span>Spent: <strong>${pct.toFixed(0)}%</strong></span>
          <span>Remaining: <strong>${fmt(Math.max(b.limit_amount - spent, 0))}</strong></span>
        </div>
      </div>`;
  }).join("");
}
