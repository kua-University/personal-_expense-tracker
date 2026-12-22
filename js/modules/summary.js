import { formatMoney, getMonthlyTotals, groupExpensesByCategory, monthName } from "../utils/calculations.js";
import { getCategoryInfo } from "./categories.js";

export function renderSummary(transactions, month) {
  const totals = getMonthlyTotals(transactions, month);
  setText("totalIncome", formatMoney(totals.income));
  setText("totalExpenses", formatMoney(totals.expenses));
  setText("netBalance", formatMoney(totals.balance));
  setText("transactionCount", totals.count);
  setText("reportIncome", formatMoney(totals.income));
  setText("reportExpenses", formatMoney(totals.expenses));
  setText("reportBalance", formatMoney(totals.balance));
  renderBreakdown(totals, month);
  return totals;
}

function renderBreakdown(totals, month) {
  const container = document.getElementById("monthlyBreakdown");
  if (!container) return;
  const rows = [
    ["Selected period", monthName(month)],
    ["Income transactions", totals.rows.filter(item => item.type === "income").length],
    ["Expense transactions", totals.rows.filter(item => item.type === "expense").length],
    ["Total income", formatMoney(totals.income)],
    ["Total expenses", formatMoney(totals.expenses)],
    ["Net balance", formatMoney(totals.balance)]
  ];
  container.innerHTML = rows.map(([label, value]) => `<div class="breakdown-row"><span>${label}</span><strong>${value}</strong></div>`).join("");
}

export function renderCategoryCards(transactions) {
  const container = document.getElementById("categoryCards");
  const totals = groupExpensesByCategory(transactions);
  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const max = Math.max(...entries.map(([, value]) => value), 1);
  if (!entries.length) {
    container.innerHTML = '<article class="panel"><div class="empty-state"><div class="empty-illustration">◈</div><strong>No category spending yet</strong><p>Your expense categories will appear here.</p></div></article>';
    return;
  }
  container.innerHTML = entries.map(([name, amount]) => {
    const info = getCategoryInfo(name);
    const percent = amount / max * 100;
    return `<article class="category-card"><div class="category-card-top"><span class="category-card-icon" style="background:${info.color}20;color:${info.color}">${info.icon}</span><div><h3>${escapeHTML(name)}</h3><p>Expense category</p></div></div><div class="category-card-amount">${formatMoney(amount)}</div><div class="progress-track"><div class="progress-fill" style="width:${percent}%;background:${info.color}"></div></div><div class="category-card-foot"><span>Relative spending</span><strong>${Math.round(percent)}%</strong></div></article>`;
  }).join("");
}

function setText(id, value) { const el = document.getElementById(id); if (el) el.textContent = value; }
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char])); }