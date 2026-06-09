/* ============================================
   utils.js — Helper Functions
   ============================================ */

const CAT_COLORS = [
  "#1B3A6B","#0E7C7B","#E8A838","#E24B4A",
  "#97C459","#534AB7","#D85A30","#1D9E75",
  "#D4537E","#378ADD"
];

const INV_TYPE_COLORS = {
  STOCK: "#1B3A6B",
  MF:    "#0E7C7B",
  FD:    "#E8A838",
  REALESTATE: "#97C459"
};

// Format number as Indian Rupee — ₹1,23,456
function fmt(n) {
  return "₹" + Number(n).toLocaleString("en-IN");
}

// Short format — ₹1.2L or ₹45K
function fmtShort(n) {
  n = Number(n);
  if (n >= 100000) return "₹" + (n / 100000).toFixed(1) + "L";
  if (n >= 1000)   return "₹" + (n / 1000).toFixed(1) + "K";
  return "₹" + n;
}

// Get YYYY-MM of current month
function thisMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

// Get last N months as YYYY-MM strings
function lastNMonths(n) {
  const months = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return months;
}

// Show toast notification
function notify(msg, type = "success") {
  const toast = document.getElementById("toast");
  toast.textContent = (type === "success" ? "✅ " : "❌ ") + msg;
  toast.className = "toast toast-" + type;
  toast.style.display = "block";
  setTimeout(() => { toast.style.display = "none"; }, 3000);
}

// Draw a simple SVG donut chart
function drawDonut(containerId, data) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  if (total === 0) {
    document.getElementById(containerId).innerHTML = "<p style='color:var(--muted);font-size:13px'>No data.</p>";
    return;
  }

  let cumulative = 0;
  const slices = entries.map(([k, v], i) => {
    const pct = v / total;
    const start = cumulative;
    cumulative += pct;
    return { k, v, pct, start, color: CAT_COLORS[i % CAT_COLORS.length] };
  });

  const polar = (pct, r) => {
    const a = pct * 2 * Math.PI - Math.PI / 2;
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
  };

  let paths = "";
  slices.forEach(s => {
    const [x1, y1] = polar(s.start, 38);
    const [x2, y2] = polar(s.start + s.pct, 38);
    const lg = s.pct > 0.5 ? 1 : 0;
    paths += `<path d="M50,50 L${x1},${y1} A38,38,0,${lg},1,${x2},${y2} Z" fill="${s.color}" stroke="#fff" stroke-width="1"><title>${s.k}: ${fmt(s.v)}</title></path>`;
  });

  let legendHtml = "";
  slices.slice(0, 6).forEach(s => {
    legendHtml += `<div class="donut-row">
      <div class="donut-color" style="background:${s.color}"></div>
      <span class="donut-name">${s.k}</span>
      <span class="donut-pct">${(s.pct * 100).toFixed(0)}%</span>
    </div>`;
  });

  document.getElementById(containerId).innerHTML = `
    <div class="donut-wrap">
      <svg viewBox="0 0 100 100" style="width:120px;flex-shrink:0">
        ${paths}
        <circle cx="50" cy="50" r="20" fill="#fff"/>
        <text x="50" y="53" text-anchor="middle" font-size="6" font-weight="bold" fill="#1B3A6B">Total</text>
        <text x="50" y="60" text-anchor="middle" font-size="5" fill="#6B7280">${fmtShort(total)}</text>
      </svg>
      <div class="donut-legend">${legendHtml}</div>
    </div>`;
}

// Draw a simple bar chart
function drawBarChart(containerId, monthData) {
  const max = Math.max(...monthData.map(d => Math.max(d.income, d.expense)), 1);
  let barsHtml = "";
  monthData.forEach(d => {
    const incH = Math.max((d.income / max) * 120, d.income > 0 ? 4 : 0);
    const expH = Math.max((d.expense / max) * 120, d.expense > 0 ? 4 : 0);
    barsHtml += `
      <div class="bar-group">
        <div class="bar-pair">
          <div class="bar bar-income"  style="height:${incH}px" title="${fmt(d.income)}"></div>
          <div class="bar bar-expense" style="height:${expH}px" title="${fmt(d.expense)}"></div>
        </div>
        <div class="bar-label">${d.label}</div>
      </div>`;
  });

  document.getElementById(containerId).innerHTML = `
    <div class="chart-legend">
      <span><span class="legend-dot" style="background:var(--teal)"></span>Income</span>
      <span><span class="legend-dot" style="background:var(--red)"></span>Expense</span>
    </div>
    <div class="bar-chart">${barsHtml}</div>`;
}

// Draw horizontal bar chart (for reports category breakdown)
function drawHorizBar(containerId, data) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]).slice(0, 7);
  const max = Math.max(...entries.map(e => e[1]), 1);
  let html = "";
  entries.forEach(([k, v], i) => {
    const pct = (v / max) * 100;
    html += `
      <div style="margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px">
          <span style="color:var(--navy);font-weight:500">${k}</span>
          <span style="color:var(--muted)">${fmt(v)}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%;background:${CAT_COLORS[i % CAT_COLORS.length]}"></div>
        </div>
      </div>`;
  });
  document.getElementById(containerId).innerHTML = html;
}
