import { renderSummary, renderCategoryCards } from "./summary.js";
import { renderTransactionRows } from "../components/transactionList.js";
import { groupExpensesByCategory, formatMoney } from "../utils/calculations.js";
import { getCategoryInfo } from "./categories.js";

const palette = [
  "#635bdb",
  "#20b58a",
  "#efa64c",
  "#e4777d",
  "#6489e8",
  "#bd7cce",
  "#47b6a0",
  "#91a0b4",
];

export function renderDashboard(transactions, month) {
  const totals = renderSummary(transactions, month);
  const monthRows = transactions.filter((item) => item.date.startsWith(month));
  renderTransactionRows(
    document.getElementById("recentTransactions"),
    monthRows.slice(0, 5),
    "recent",
  );
  document
    .getElementById("recentEmpty")
    .classList.toggle("hidden", monthRows.length > 0);
  drawMonthlyChart(transactions);
  drawCategoryChart(monthRows);
  renderCategoryCards(transactions);
  return totals;
}

function drawMonthlyChart(transactions) {
  const canvas = document.getElementById("monthlyChart");
  const ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(rect.width, 280),
    height = 220,
    dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);
  const now = new Date();
  const labels = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const rows = transactions.filter((item) => item.date.startsWith(key));
    return {
      label: date.toLocaleDateString(undefined, { month: "short" }),
      income: rows
        .filter((x) => x.type === "income")
        .reduce((s, x) => s + x.amount, 0),
      expense: rows
        .filter((x) => x.type === "expense")
        .reduce((s, x) => s + x.amount, 0),
    };
  });
  const max = Math.max(...labels.flatMap((x) => [x.income, x.expense]), 100);
  const left = 37,
    right = 12,
    top = 12,
    bottom = 29,
    chartH = height - top - bottom,
    chartW = width - left - right;
  ctx.clearRect(0, 0, width, height);
  ctx.font = "10px DM Sans";
  ctx.textAlign = "right";
  ctx.fillStyle = getComputedStyle(document.body).getPropertyValue("--muted");
  for (let i = 0; i <= 4; i++) {
    const y = top + (chartH * i) / 4;
    ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue(
      "--line",
    );
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(width - right, y);
    ctx.stroke();
    ctx.fillText(compact(max * (1 - i / 4)), left - 8, y + 3);
  }
  const groupW = chartW / labels.length,
    barW = Math.min(15, groupW * 0.24);
  labels.forEach((item, i) => {
    const center = left + groupW * (i + 0.5);
    const incomeH = (item.income / max) * chartH,
      expenseH = (item.expense / max) * chartH;
    ctx.fillStyle = "#635bdb";
    roundedBar(
      ctx,
      center - barW - 2,
      top + chartH - incomeH,
      barW,
      incomeH,
      4,
    );
    ctx.fillStyle = "#20b58a";
    roundedBar(ctx, center + 2, top + chartH - expenseH, barW, expenseH, 4);
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue("--muted");
    ctx.textAlign = "center";
    ctx.fillText(item.label, center, height - 8);
  });
  document
    .getElementById("trendEmpty")
    .classList.toggle("hidden", transactions.length > 0);
}

function drawCategoryChart(transactions) {
  const canvas = document.getElementById("categoryChart"),
    ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect(),
    size = 155,
    dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(rect.width, 180) * dpr;
  canvas.height = size * dpr;
  ctx.scale(dpr, dpr);
  const width = canvas.width / dpr,
    groups = groupExpensesByCategory(transactions),
    entries = Object.entries(groups).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  ctx.clearRect(0, 0, width, size);
  const cx = width / 2,
    cy = size / 2,
    radius = 58,
    thickness = 15;
  if (total) {
    let angle = -Math.PI / 2;
    entries.forEach(([name, value], i) => {
      const next = angle + (value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, angle, next);
      ctx.strokeStyle =
        getCategoryInfo(name).color || palette[i % palette.length];
      ctx.lineWidth = thickness;
      ctx.lineCap = "butt";
      ctx.stroke();
      angle = next;
    });
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue(
      "--line",
    );
    ctx.lineWidth = thickness;
    ctx.stroke();
  }
  document.getElementById("donutCenter").innerHTML =
    `${formatMoney(total).replace(/\.00$/, "")}<small>spent</small>`;
  document
    .getElementById("categoryEmpty")
    .classList.toggle("hidden", total > 0);
  document.getElementById("categoryLegend").innerHTML = entries
    .slice(0, 4)
    .map(
      ([name, value], i) =>
        `<div class="legend-item"><i class="legend-dot" style="background:${getCategoryInfo(name).color || palette[i]}"></i><span>${escapeHTML(name)}</span><strong>${Math.round((value / total) * 100)}%</strong></div>`,
    )
    .join("");
}
function roundedBar(ctx, x, y, w, h, r) {
  if (h <= 0) return;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  ctx.fill();
}
function compact(value) {
  return value >= 1000
    ? `${(value / 1000).toFixed(1)}k`
    : Math.round(value).toString();
}
function escapeHTML(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
