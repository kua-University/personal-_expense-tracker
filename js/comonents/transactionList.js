import { formatMoney } from "../utils/calculations.js";
import { getCategoryInfo } from "../modules/categories.js";

export function renderTransactionRows(container, transactions, mode = "full") {
  if (!container) return;
  if (!transactions.length) { container.innerHTML = ""; return; }
  container.innerHTML = transactions.map(item => {
    const info = getCategoryInfo(item.category);
    const amountClass = item.type === "income" ? "amount-income" : "amount-expense";
    const sign = item.type === "income" ? "+" : "−";
    const date = new Date(`${item.date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    const description = escapeHTML(item.description);
    const category = escapeHTML(item.category);
    if (mode === "recent") {
      return `<tr><td><div class="transaction-name"><span class="transaction-symbol">${info.icon}</span><span>${description}<small>${item.type === "income" ? "Income" : "Expense"}</small></span></div></td><td><span class="category-pill">${category}</span></td><td>${date}</td><td class="${amountClass}">${sign}${formatMoney(item.amount)}</td><td></td></tr>`;
    }
    return `<tr><td><div class="transaction-name"><span class="transaction-symbol">${info.icon}</span><span>${description}<small>${escapeHTML(item.note || (item.type === "income" ? "Money received" : "Money spent"))}</small></span></div></td><td><span class="category-pill">${category}</span></td><td><span class="type-pill ${item.type}">${item.type}</span></td><td>${date}</td><td class="${amountClass}">${sign}${formatMoney(item.amount)}</td><td><div class="row-actions"><button class="row-action" data-edit="${item.id}">Edit</button><button class="row-action delete" data-delete="${item.id}">Delete</button></div></td></tr>`;
  }).join("");
}

function escapeHTML(value) { return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char])); }
