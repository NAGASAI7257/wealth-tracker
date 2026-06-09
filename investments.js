/* ============================================
   investments.js — Investment Tracker Page
   Stocks, MF, FD, Real Estate
   ============================================ */

let invEditId = null;

function renderInvestments() {
  const uid  = currentUser.user_id;
  const invs = DB.getInvestments(uid);

  const totInvested = invs.reduce((s,i) => s + Number(i.invested_amount), 0);
  const totCurrent  = invs.reduce((s,i) => s + Number(i.current_value), 0);
  const retPct      = totInvested > 0 ? ((totCurrent - totInvested) / totInvested * 100).toFixed(1) : "0.0";
  const retColor    = totCurrent >= totInvested ? "var(--green)" : "var(--red)";

  document.getElementById("page-investments").innerHTML = `
    <div class="grid-3 mb-20">
      <div class="stat-card">
        <div><div class="stat-label">Total Invested</div><div class="stat-value">${fmtShort(totInvested)}</div></div>
        <div class="stat-icon">💰</div>
      </div>
      <div class="stat-card">
        <div><div class="stat-label">Current Value</div><div class="stat-value" style="color:${totCurrent >= totInvested ? 'var(--teal)' : 'var(--red)'}">${fmtShort(totCurrent)}</div></div>
        <div class="stat-icon">📊</div>
      </div>
      <div class="stat-card">
        <div><div class="stat-label">Overall Return</div><div class="stat-value" style="color:${retColor}">${retPct}%</div><div class="stat-sub">Gain: ${fmt(totCurrent - totInvested)}</div></div>
        <div class="stat-icon">📈</div>
      </div>
    </div>

    <div class="flex-between mb-20">
      <div></div>
      <button class="btn-primary" onclick="openInvForm()">+ Add Investment</button>
    </div>

    <div id="invFormWrap" style="display:none"></div>
    <div id="invList"></div>
  `;

  loadInvList();
}

function openInvForm(inv = null) {
  invEditId = inv ? inv.inv_id : null;
  const today = new Date().toISOString().split("T")[0];
  const v = inv || { asset_name:"", asset_type:"STOCK", invested_amount:"", current_value:"", purchase_date:today, broker:"" };

  document.getElementById("invFormWrap").style.display = "block";
  document.getElementById("invFormWrap").innerHTML = `
    <div class="form-card mb-20">
      <h3>${invEditId ? "Edit" : "Add"} Investment</h3>
      <div class="form-inline">
        <div class="form-group">
          <label>Asset Name</label>
          <input type="text" id="iName" value="${v.asset_name}" placeholder="e.g. Infosys Ltd" />
        </div>
        <div class="form-group">
          <label>Asset Type</label>
          <select id="iType">
            <option value="STOCK"      ${v.asset_type==="STOCK"?"selected":""}>Stock</option>
            <option value="MF"         ${v.asset_type==="MF"?"selected":""}>Mutual Fund</option>
            <option value="FD"         ${v.asset_type==="FD"?"selected":""}>Fixed Deposit</option>
            <option value="REALESTATE" ${v.asset_type==="REALESTATE"?"selected":""}>Real Estate</option>
          </select>
        </div>
        <div class="form-group">
          <label>Broker / Institution</label>
          <input type="text" id="iBroker" value="${v.broker}" placeholder="e.g. Zerodha" />
        </div>
        <div class="form-group">
          <label>Invested Amount (₹)</label>
          <input type="number" id="iInvested" value="${v.invested_amount}" />
        </div>
        <div class="form-group">
          <label>Current Value (₹)</label>
          <input type="number" id="iCurrent" value="${v.current_value}" />
        </div>
        <div class="form-group">
          <label>Purchase Date</label>
          <input type="date" id="iPurchaseDate" value="${v.purchase_date}" />
        </div>
      </div>
      <div class="form-actions">
        <button class="btn-teal" onclick="saveInv()">Save</button>
        <button class="btn-cancel" onclick="closeInvForm()">Cancel</button>
      </div>
    </div>`;
}

function closeInvForm() {
  invEditId = null;
  document.getElementById("invFormWrap").style.display = "none";
  document.getElementById("invFormWrap").innerHTML = "";
}

function saveInv() {
  const name     = document.getElementById("iName").value.trim();
  const invested = Number(document.getElementById("iInvested").value);
  const current  = Number(document.getElementById("iCurrent").value);
  if (!name)              return notify("Asset name is required", "error");
  if (invested <= 0)      return notify("Enter valid invested amount", "error");
  if (current < 0)        return notify("Current value cannot be negative", "error");

  const data = {
    user_id: currentUser.user_id,
    asset_name:       name,
    asset_type:       document.getElementById("iType").value,
    broker:           document.getElementById("iBroker").value.trim(),
    invested_amount:  invested,
    current_value:    current,
    purchase_date:    document.getElementById("iPurchaseDate").value
  };

  if (invEditId) {
    DB.updateInvestment(invEditId, data);
    notify("Investment updated");
  } else {
    DB.addInvestment(data);
    notify("Investment added");
  }
  closeInvForm();
  renderInvestments();
}

function deleteInv(id) {
  if (!confirm("Delete this investment?")) return;
  DB.deleteInvestment(id);
  notify("Investment removed");
  renderInvestments();
}

function editInv(id) {
  const inv = DB.getInvestments(currentUser.user_id).find(i => i.inv_id === id);
  if (inv) openInvForm(inv);
}

function loadInvList() {
  const invs = DB.getInvestments(currentUser.user_id);
  const container = document.getElementById("invList");

  if (invs.length === 0) {
    container.innerHTML = `<div class="card"><p class="empty-state">No investments yet. Add your first investment above!</p></div>`;
    return;
  }

  container.innerHTML = `<div class="grid-1">` + invs.map(i => {
    const ret   = ((Number(i.current_value) - Number(i.invested_amount)) / Number(i.invested_amount) * 100).toFixed(1);
    const gain  = Number(i.current_value) - Number(i.invested_amount);
    const color = gain >= 0 ? "var(--green)" : "var(--red)";
    const bg    = INV_TYPE_COLORS[i.asset_type] || "var(--navy)";
    return `
      <div class="inv-card">
        <div class="flex-gap">
          <div class="inv-type-badge" style="background:${bg}">${i.asset_type}</div>
          <div>
            <div style="font-weight:700;font-size:15px;color:var(--navy)">${i.asset_name}</div>
            <div class="inv-meta">📅 ${i.purchase_date} &nbsp;·&nbsp; 🏦 ${i.broker || "—"}</div>
          </div>
        </div>
        <div class="inv-stats">
          <div>
            <div class="inv-stat-label">Invested</div>
            <div class="inv-stat-value">${fmt(i.invested_amount)}</div>
          </div>
          <div>
            <div class="inv-stat-label">Current</div>
            <div class="inv-stat-value" style="color:${gain >= 0 ? 'var(--teal)' : 'var(--red)'}">${fmt(i.current_value)}</div>
          </div>
          <div style="text-align:right;min-width:80px">
            <div class="inv-stat-label">Return</div>
            <div class="inv-stat-value" style="color:${color}">${Number(ret) >= 0 ? "+" : ""}${ret}%</div>
            <div style="font-size:11px;color:${color}">${gain >= 0 ? "+" : ""}${fmt(gain)}</div>
          </div>
          <div>
            <button class="btn-icon" onclick="editInv(${i.inv_id})">✏️</button>
            <button class="btn-icon" onclick="deleteInv(${i.inv_id})">🗑️</button>
          </div>
        </div>
      </div>`;
  }).join("") + `</div>`;
}
