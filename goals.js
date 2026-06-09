/* ============================================
   goals.js — Savings Goals Page
   ============================================ */

let contributeGoalId = null;

function renderGoals() {
  document.getElementById("page-goals").innerHTML = `
    <div class="flex-between mb-20">
      <div></div>
      <button class="btn-primary" onclick="toggleGoalForm()">+ New Goal</button>
    </div>

    <div id="goalFormWrap" style="display:none">
      <div class="form-card mb-20">
        <h3>Create New Savings Goal</h3>
        <div class="form-inline-4">
          <div class="form-group">
            <label>Goal Name</label>
            <input type="text" id="gName" placeholder="e.g. Emergency Fund" />
          </div>
          <div class="form-group">
            <label>Target Amount (₹)</label>
            <input type="number" id="gTarget" placeholder="300000" />
          </div>
          <div class="form-group">
            <label>Already Saved (₹)</label>
            <input type="number" id="gSaved" placeholder="0" value="0" />
          </div>
          <div class="form-group">
            <label>Target Date</label>
            <input type="date" id="gDate" />
          </div>
        </div>
        <div class="form-actions">
          <button class="btn-teal" onclick="saveGoal()">Create Goal</button>
          <button class="btn-cancel" onclick="toggleGoalForm()">Cancel</button>
        </div>
      </div>
    </div>

    <div id="goalList"></div>
  `;
  loadGoalList();
}

function toggleGoalForm() {
  const wrap = document.getElementById("goalFormWrap");
  wrap.style.display = wrap.style.display === "none" ? "block" : "none";
}

function saveGoal() {
  const name   = document.getElementById("gName").value.trim();
  const target = Number(document.getElementById("gTarget").value);
  const saved  = Number(document.getElementById("gSaved").value) || 0;
  const date   = document.getElementById("gDate").value;

  if (!name)        return notify("Goal name is required", "error");
  if (target <= 0)  return notify("Enter a valid target amount", "error");
  if (!date)        return notify("Target date is required", "error");

  DB.addGoal({ user_id: currentUser.user_id, name, target_amount: target, saved_amount: saved, target_date: date });
  notify("Goal created!");
  toggleGoalForm();
  loadGoalList();
}

function deleteGoal(id) {
  if (!confirm("Delete this goal?")) return;
  DB.deleteGoal(id);
  notify("Goal deleted");
  loadGoalList();
}

function openContribute(id) {
  contributeGoalId = id;
  loadGoalList();
}

function submitContribution(id) {
  const amt = Number(document.getElementById("contribAmt_" + id).value);
  if (!amt || amt <= 0) return notify("Enter a valid amount", "error");

  const goal = DB.getGoals(currentUser.user_id).find(g => g.goal_id === id);
  if (!goal) return;

  const newSaved = Math.min(Number(goal.saved_amount) + amt, Number(goal.target_amount));
  DB.updateGoal(id, { saved_amount: newSaved });
  notify(`₹${amt.toLocaleString("en-IN")} added to "${goal.name}"`);
  contributeGoalId = null;
  loadGoalList();
}

function cancelContribute() {
  contributeGoalId = null;
  loadGoalList();
}

function loadGoalList() {
  const goals = DB.getGoals(currentUser.user_id);
  const container = document.getElementById("goalList");

  if (goals.length === 0) {
    container.innerHTML = `<div class="card"><p class="empty-state">No goals yet. Create your first savings goal!</p></div>`;
    return;
  }

  container.innerHTML = `<div class="grid-2">` + goals.map(g => {
    const pct      = Math.min((Number(g.saved_amount) / Number(g.target_amount)) * 100, 100);
    const done     = pct >= 100;
    const remaining = Number(g.target_amount) - Number(g.saved_amount);
    const daysLeft  = Math.max(0, Math.ceil((new Date(g.target_date) - new Date()) / 86400000));
    const monthsLeft = daysLeft / 30;
    const monthlyNeeded = monthsLeft > 0 ? (remaining / monthsLeft).toFixed(0) : remaining;
    const barCls = done ? "progress-green" : "progress-teal";
    const topBorder = done ? "var(--light-green)" : "var(--teal)";

    const contributeSection = !done ? (
      contributeGoalId === g.goal_id
        ? `<div class="flex-gap" style="margin-top:10px">
            <input type="number" id="contribAmt_${g.goal_id}" placeholder="Amount (₹)" style="flex:1;padding:8px 12px;border:1.5px solid #E5E7EB;border-radius:8px;font-size:13px" />
            <button class="btn-teal" style="padding:8px 14px" onclick="submitContribution(${g.goal_id})">Add</button>
            <button class="btn-cancel" style="padding:8px 10px" onclick="cancelContribute()">✕</button>
           </div>`
        : `<button class="btn-primary" style="margin-top:10px;padding:8px 16px;font-size:13px" onclick="openContribute(${g.goal_id})">+ Contribute</button>`
    ) : "";

    return `
      <div class="goal-card" style="border-top-color:${topBorder}">
        <div class="flex-between" style="margin-bottom:12px">
          <div>
            <div class="goal-title">${g.name}</div>
            <div class="goal-meta">📅 Target: ${g.target_date}</div>
          </div>
          <div class="flex-gap">
            ${done ? `<span class="badge badge-done">✅ Completed!</span>` : ""}
            <button class="btn-icon" onclick="deleteGoal(${g.goal_id})">🗑️</button>
          </div>
        </div>
        <div class="flex-between" style="font-size:13px;margin-bottom:8px">
          <span>Saved: <strong style="color:var(--teal)">${fmt(g.saved_amount)}</strong></span>
          <span>Target: <strong style="color:var(--navy)">${fmt(g.target_amount)}</strong></span>
        </div>
        <div class="progress-track" style="height:14px;margin-bottom:8px">
          <div class="progress-fill ${barCls}" style="width:${pct}%"></div>
        </div>
        <div class="flex-between" style="font-size:12px;color:var(--muted)">
          <span><strong>${pct.toFixed(0)}%</strong> achieved</span>
          ${!done ? `<span>Need <strong>${fmt(monthlyNeeded)}/mo</strong> · ${daysLeft} days left</span>` : ""}
        </div>
        ${contributeSection}
      </div>`;
  }).join("") + `</div>`;
}
