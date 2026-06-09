/* ============================================
   transactions.js — Transactions Page
   Full CRUD: Add / Edit / Delete / Filter
   ============================================ */

let txnEditId = null;

function renderTransactions() {
  const uid    = currentUser.user_id;
  const catMap = DB.getCategoryMap();
  const cats   = DB.getCategories();

  const catOptions = cats.map(c =>
    `<option value="${c.category_id}">${c.name}</option>`
  ).join("");

  document.getElementById("page-transactions").innerHTML = `
    <div class="filter-bar">
      <div class="flex-gap">
        <input class="search-input" type="text" id="txnSearch" placeholder="🔍 Search..." oninput="filterTransactions()" />
        <select id="txnTypeFilter" onchange="filterTransactions()">
          <option value="ALL">All Types</option>
          <option value="INCOME">Income</option>
          <option value="EXPENSE">Expense</option>
        </select>
      </div>
      <button class="btn-primary" onclick="openTxnForm()">+ Add Transaction</button>
    </div>

    <div id="txnFormWrap" style="display:none"></div>

    <div class="card">
      <table class="data-table" id="txnTable">
        <thead>
          <tr>
            <th>Date</th><th>Description</th><th>Category</th>
            <th>Type</th><th>Payment</th><th>Amount</th><th>Actions</th>
          </tr>
        </thead>
        <tbody id="txnTableBody"></tbody>
      </table>
    </div>
  `;

  loadTxnTable();
}

function openTxnForm(txn = null) {
  txnEditId = txn ? txn.txn_id : null;
  const cats = DB.getCategories();
  const catOpts = cats.map(c =>
    `<option value="${c.category_id}" ${txn && txn.category_id === c.category_id ? "selected" : ""}>${c.name}</option>`
  ).join("");

  const today = new Date().toISOString().split("T")[0];
  const v = txn || { amount:"", type:"EXPENSE", category_id:1, txn_date:today, description:"", payment_mode:"UPI" };

  document.getElementById("txnFormWrap").style.display = "block";
  document.getElementById("txnFormWrap").innerHTML = `
    <div class="form-card">
      <h3>${txnEditId ? "Edit" : "Add"} Transaction</h3>
      <div class="form-inline">
        <div class="form-group">
          <label>Amount (₹)</label>
          <input type="number" id="fAmount" value="${v.amount}" placeholder="0" />
        </div>
        <div class="form-group">
          <label>Type</label>
          <select id="fType">
            <option value="INCOME"  ${v.type==="INCOME"  ? "selected":""}>INCOME</option>
            <option value="EXPENSE" ${v.type==="EXPENSE" ? "selected":""}>EXPENSE</option>
          </select>
        </div>
        <div class="form-group">
          <label>Category</label>
          <select id="fCat">${catOpts}</select>
        </div>
        <div class="form-group">
          <label>Date</label>
          <input type="date" id="fDate" value="${v.txn_date}" />
        </div>
        <div class="form-group">
          <label>Payment Mode</label>
          <select id="fPayment">
            ${["UPI","Bank Transfer","Card","Cash","Net Banking"].map(m =>
              `<option ${v.payment_mode===m?"selected":""}>${m}</option>`
            ).join("")}
          </select>
        </div>
        <div class="form-group">
          <label>Description</label>
          <input type="text" id="fDesc" value="${v.description}" placeholder="Notes..." />
        </div>
      </div>
      <div class="form-actions">
        <button class="btn-teal" onclick="saveTxn()">Save</button>
        <button class="btn-cancel" onclick="closeTxnForm()">Cancel</button>
      </div>
    </div>`;
}

function closeTxnForm() {
  txnEditId = null;
  document.getElementById("txnFormWrap").style.display = "none";
  document.getElementById("txnFormWrap").innerHTML = "";
}

function saveTxn() {
  const amount = Number(document.getElementById("fAmount").value);
  const desc   = document.getElementById("fDesc").value.trim();
  if (!amount || amount <= 0) return notify("Enter a valid amount", "error");
  if (!desc)                  return notify("Description is required", "error");

  const data = {
    user_id:      currentUser.user_id,
    amount,
    type:         document.getElementById("fType").value,
    category_id:  Number(document.getElementById("fCat").value),
    txn_date:     document.getElementById("fDate").value,
    description:  desc,
    payment_mode: document.getElementById("fPayment").value
  };

  if (txnEditId) {
    DB.updateTransaction(txnEditId, data);
    notify("Transaction updated");
  } else {
    DB.addTransaction(data);
    notify("Transaction added");
  }

  closeTxnForm();
  loadTxnTable();
}

function deleteTxn(id) {
  if (!confirm("Delete this transaction?")) return;
  DB.deleteTransaction(id);
  notify("Transaction deleted");
  loadTxnTable();
}

function editTxn(id) {
  const txn = DB.load().transactions.find(t => t.txn_id === id);
  if (txn) openTxnForm(txn);
}

function filterTransactions() { loadTxnTable(); }

function loadTxnTable() {
  const uid    = currentUser.user_id;
  const catMap = DB.getCategoryMap();
  const search = (document.getElementById("txnSearch")?.value || "").toLowerCase();
  const type   = document.getElementById("txnTypeFilter")?.value || "ALL";

  let txns = DB.getTransactions(uid)
    .filter(t => type === "ALL" || t.type === type)
    .filter(t => !search || t.description.toLowerCase().includes(search))
    .sort((a,b) => b.txn_date.localeCompare(a.txn_date));

  const tbody = document.getElementById("txnTableBody");
  if (!tbody) return;

  if (txns.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-state">No transactions found.</td></tr>`;
    return;
  }

  tbody.innerHTML = txns.map(t => `
    <tr>
      <td class="td-muted">${t.txn_date}</td>
      <td class="td-bold">${t.description}</td>
      <td><span class="badge badge-cat">${catMap[t.category_id] || "Other"}</span></td>
      <td><span class="badge badge-${t.type.toLowerCase()}">${t.type}</span></td>
      <td class="td-muted">${t.payment_mode || "-"}</td>
      <td style="font-weight:700;color:${t.type==="INCOME"?"var(--teal)":"var(--red)"}">
        ${t.type==="INCOME" ? "+" : "-"}${fmt(t.amount)}
      </td>
      <td class="td-actions">
        <button class="btn-icon" onclick="editTxn(${t.txn_id})">✏️</button>
        <button class="btn-icon" onclick="deleteTxn(${t.txn_id})">🗑️</button>
      </td>
    </tr>`).join("");
}
