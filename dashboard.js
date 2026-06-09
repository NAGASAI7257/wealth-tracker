/* ============================================
   dashboard.js — Dashboard Page
   ============================================ */

function renderDashboard() {
  const uid = currentUser.user_id;
  const db  = DB.load();
  const catMap = DB.getCategoryMap();
  const now = new Date();
  const mo  = thisMonth();

  const txns   = db.transactions.filter(t => t.user_id === uid);
  const thisMo = txns.filter(t => t.txn_date.startsWith(mo));

  const income  = thisMo.filter(t => t.type === "INCOME").reduce((s,t) => s + Number(t.amount), 0);
  const expense = thisMo.filter(t => t.type === "EXPENSE").reduce((s,t) => s + Number(t.amount), 0);
  const balance = income - expense;

  const invs       = db.investments.filter(i => i.user_id === uid);
  const totInvested = invs.reduce((s,i) => s + Number(i.invested_amount), 0);
  const totCurrent  = invs.reduce((s,i) => s + Number(i.current_value), 0);
  const netWorth   = balance + totCurrent;
  const retPct     = totInvested > 0 ? ((totCurrent - totInvested) / totInvested * 100).toFixed(1) : "0.0";

  // Expense by category this month
  const expByCat = {};
  thisMo.filter(t => t.type === "EXPENSE").forEach(t => {
    const k = catMap[t.category_id] || "Other";
    expByCat[k] = (expByCat[k] || 0) + Number(t.amount);
  });

  // Last 6 months bar data
  const months = lastNMonths(6);
  const barData = months.map(m => {
    const mo = txns.filter(t => t.txn_date.startsWith(m));
    return {
      label: new Date(m + "-01").toLocaleString("default", { month: "short" }),
      income:  mo.filter(t => t.type === "INCOME").reduce((s,t) => s + Number(t.amount), 0),
      expense: mo.filter(t => t.type === "EXPENSE").reduce((s,t) => s + Number(t.amount), 0)
    };
  });

  // Recent 5 transactions
  const recent = [...txns].sort((a,b) => b.txn_date.localeCompare(a.txn_date)).slice(0, 5);
  let recentHtml = "";
  recent.forEach(t => {
    const sign = t.type === "INCOME" ? "+" : "-";
    const cls  = t.type === "INCOME" ? "txn-amt-income" : "txn-amt-expense";
    recentHtml += `
      <div class="txn-quick-row">
        <div>
          <div class="txn-desc">${t.description}</div>
          <div class="txn-date">${t.txn_date} · <span class="badge badge-cat">${catMap[t.category_id] || "Other"}</span></div>
        </div>
        <div class="${cls}">${sign}${fmt(t.amount)}</div>
      </div>`;
  });

  document.getElementById("page-dashboard").innerHTML = `
    <div class="grid-4 mb-24">
      <div class="stat-card">
        <div><div class="stat-label">Monthly Income</div><div class="stat-value" style="color:var(--teal)">${fmtShort(income)}</div><div class="stat-sub">${mo}</div></div>
        <div class="stat-icon">💵</div>
      </div>
      <div class="stat-card">
        <div><div class="stat-label">Monthly Expenses</div><div class="stat-value" style="color:var(--red)">${fmtShort(expense)}</div><div class="stat-sub">${mo}</div></div>
        <div class="stat-icon">💸</div>
      </div>
      <div class="stat-card">
        <div><div class="stat-label">Net Balance</div><div class="stat-value" style="color:${balance >= 0 ? 'var(--teal)' : 'var(--red)'}">${fmtShort(balance)}</div></div>
        <div class="stat-icon">⚖️</div>
      </div>
      <div class="stat-card">
        <div><div class="stat-label">Net Worth</div><div class="stat-value">${fmtShort(netWorth)}</div></div>
        <div class="stat-icon">💎</div>
      </div>
    </div>

    <div class="grid-2 mb-24">
      <div class="stat-card">
        <div><div class="stat-label">Portfolio Value</div><div class="stat-value" style="color:${totCurrent >= totInvested ? 'var(--teal)' : 'var(--red)'}">${fmtShort(totCurrent)}</div><div class="stat-sub">Invested: ${fmtShort(totInvested)}</div></div>
        <div class="stat-icon">📈</div>
      </div>
      <div class="stat-card">
        <div><div class="stat-label">Portfolio Return</div><div class="stat-value" style="color:${totCurrent >= totInvested ? 'var(--green)' : 'var(--red)'}">${retPct}%</div><div class="stat-sub">Gain: ${fmt(totCurrent - totInvested)}</div></div>
        <div class="stat-icon">🏆</div>
      </div>
    </div>

    <div class="grid-2 mb-24">
      <div class="card">
        <div class="card-title">Income vs Expenses (6 months)</div>
        <div id="dashBarChart"></div>
      </div>
      <div class="card">
        <div class="card-title">Expense Breakdown — ${mo}</div>
        <div id="dashDonut"></div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Recent Transactions</div>
      ${recentHtml || '<p class="empty-state">No transactions yet.</p>'}
    </div>
  `;

  drawBarChart("dashBarChart", barData);
  if (Object.keys(expByCat).length > 0) {
    drawDonut("dashDonut", expByCat);
  } else {
    document.getElementById("dashDonut").innerHTML = "<p style='color:var(--muted);font-size:13px'>No expenses this month.</p>";
  }
}
