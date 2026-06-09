/* ============================================
   reports.js — Reports & Analytics Page
   Charts + CSV Export
   ============================================ */

function renderReports() {
  const uid    = currentUser.user_id;
  const catMap = DB.getCategoryMap();
  const txns   = DB.getTransactions(uid);
  const invs   = DB.getInvestments(uid);

  const totIncome  = txns.filter(t => t.type === "INCOME").reduce((s,t) => s + Number(t.amount), 0);
  const totExpense = txns.filter(t => t.type === "EXPENSE").reduce((s,t) => s + Number(t.amount), 0);
  const totCurrent = invs.reduce((s,i) => s + Number(i.current_value), 0);
  const goals      = DB.getGoals(uid);

  const invTypeNames = { STOCK:"Stocks", MF:"Mutual Funds", FD:"Fixed Deposits", REALESTATE:"Real Estate" };
  const invByType = {};
  invs.forEach(i => { invByType[invTypeNames[i.asset_type] || i.asset_type] = (invByType[invTypeNames[i.asset_type] || i.asset_type] || 0) + Number(i.current_value); });
  const totInvMap = Object.values(invByType).reduce((a,b) => a + b, 0);

  let invPortHtml = "";
  if (invs.length === 0) {
    invPortHtml = "<p style='color:var(--muted);font-size:13px'>No investments yet.</p>";
  } else {
    invPortHtml = Object.entries(invByType).map(([type, val], i) => `
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
        <div style="width:10px;height:10px;border-radius:2px;background:${CAT_COLORS[i]};flex-shrink:0"></div>
        <span style="flex:1;font-size:13px;color:var(--navy)">${type}</span>
        <span style="font-size:13px;font-weight:600">${fmt(val)}</span>
        <span style="font-size:12px;color:var(--muted);min-width:36px">${totInvMap > 0 ? ((val/totInvMap)*100).toFixed(0) : 0}%</span>
      </div>`).join("");
  }

  document.getElementById("page-reports").innerHTML = `
    <div class="flex-between mb-20">
      <div></div>
      <button class="btn-teal" onclick="exportCSV()">⬇️ Export CSV</button>
    </div>

    <div class="grid-2 mb-16">
      <div class="card">
        <div class="card-title">Monthly Income vs Expenses</div>
        <div id="reportBarChart"></div>
      </div>
      <div class="card">
        <div class="card-title">Expense by Category (All Time)</div>
        <div id="reportCatBar"></div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Investment Portfolio Breakdown</div>
        ${invPortHtml}
      </div>
      <div class="card">
        <div class="card-title">Summary Statistics</div>
        <div class="stat-row"><span class="stat-row-label">Total Transactions</span><span class="stat-row-value">${txns.length}</span></div>
        <div class="stat-row"><span class="stat-row-label">Total Income (All Time)</span><span class="stat-row-value" style="color:var(--teal)">${fmt(totIncome)}</span></div>
        <div class="stat-row"><span class="stat-row-label">Total Expenses (All Time)</span><span class="stat-row-value" style="color:var(--red)">${fmt(totExpense)}</span></div>
        <div class="stat-row"><span class="stat-row-label">Net Savings (All Time)</span><span class="stat-row-value">${fmt(totIncome - totExpense)}</span></div>
        <div class="stat-row"><span class="stat-row-label">Portfolio Value</span><span class="stat-row-value">${fmt(totCurrent)}</span></div>
        <div class="stat-row"><span class="stat-row-label">Active Savings Goals</span><span class="stat-row-value">${goals.filter(g => g.saved_amount < g.target_amount).length}</span></div>
      </div>
    </div>
  `;

  // Build bar chart data — last 6 months
  const months  = lastNMonths(6);
  const barData = months.map(m => ({
    label:   new Date(m + "-01").toLocaleString("default", { month: "short" }),
    income:  txns.filter(t => t.type === "INCOME"  && t.txn_date.startsWith(m)).reduce((s,t) => s + Number(t.amount), 0),
    expense: txns.filter(t => t.type === "EXPENSE" && t.txn_date.startsWith(m)).reduce((s,t) => s + Number(t.amount), 0)
  }));
  drawBarChart("reportBarChart", barData);

  // Category horizontal bar
  const catMap2 = DB.getCategoryMap();
  const byCat = {};
  txns.filter(t => t.type === "EXPENSE").forEach(t => {
    const k = catMap2[t.category_id] || "Other";
    byCat[k] = (byCat[k] || 0) + Number(t.amount);
  });
  drawHorizBar("reportCatBar", byCat);
}

function exportCSV() {
  const uid    = currentUser.user_id;
  const catMap = DB.getCategoryMap();
  const txns   = DB.getTransactions(uid).sort((a,b) => b.txn_date.localeCompare(a.txn_date));

  const rows = [["Date","Description","Type","Category","Amount","Payment Mode"]];
  txns.forEach(t => rows.push([
    t.txn_date,
    `"${t.description}"`,
    t.type,
    catMap[t.category_id] || "Other",
    t.amount,
    t.payment_mode || ""
  ]));

  const csv  = rows.map(r => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href     = url;
  a.download = "wealth_tracker_transactions.csv";
  a.click();
  URL.revokeObjectURL(url);
  notify("CSV exported successfully!");
}
