import { initializeTransactions, getAllTransactions, addTransaction, updateTransaction, deleteTransaction, findTransaction } from "./modules/transactions.js";
import { initializeNavigation } from "./components/navigation.js";
import { initializeTransactionForm } from "./components/transactionForm.js";
import { renderDashboard } from "./modules/dashboard.js";
import { renderTransactionRows } from "./components/transactionList.js";
import { filterTransactions } from "./modules/filters.js";
import { populateCategoryFilter } from "./modules/categories.js";
import { getTheme, saveTheme } from "./utils/storage.js";
import { formatMoney } from "./utils/calculations.js";

let transactions = initializeTransactions(() => refresh());
let showView;
const today = new Date();
const currentMonth = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}`;

document.getElementById("todayLabel").textContent = today.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
document.getElementById("dashboardMonth").value = currentMonth;
document.getElementById("reportMonth").value = currentMonth;
document.getElementById("monthFilter").value = currentMonth;

showView = initializeNavigation();
populateCategoryFilter(document.getElementById("categoryFilter"));
const form = initializeTransactionForm({
  onSave: data => { addTransaction(data); notify("Transaction added successfully."); },
  onEdit: (id,data) => { updateTransaction(id,data); notify("Transaction updated."); }
});

document.getElementById("quickAddBtn").addEventListener("click", () => form.open());
document.querySelectorAll("[data-add]").forEach(button => button.addEventListener("click", () => form.open()));
document.getElementById("dashboardMonth").addEventListener("change", refresh);
document.getElementById("reportMonth").addEventListener("change", () => {
  const month = document.getElementById("reportMonth").value || currentMonth;
  const totals = renderDashboard(transactions, month);
  document.getElementById("reportIncome").textContent = formatMoney(totals.income);
  document.getElementById("reportExpenses").textContent = formatMoney(totals.expenses);
  document.getElementById("reportBalance").textContent = formatMoney(totals.balance);
});
["searchInput","typeFilter","categoryFilter","monthFilter"].forEach(id => {
  document.getElementById(id).addEventListener("input", renderAllTransactions);
  document.getElementById(id).addEventListener("change", renderAllTransactions);
});
document.getElementById("clearFilters").addEventListener("click", () => {
  document.getElementById("searchInput").value = "";
  document.getElementById("typeFilter").value = "all";
  document.getElementById("categoryFilter").value = "all";
  document.getElementById("monthFilter").value = "";
  renderAllTransactions();
});

document.getElementById("allTransactions").addEventListener("click", event => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) {
    const item = findTransaction(editButton.dataset.edit);
    if (item) form.open(item);
  }
  if (deleteButton) {
    const item = findTransaction(deleteButton.dataset.delete);
    if (item && confirm(`Delete "${item.description}"? This cannot be undone.`)) {
      deleteTransaction(item.id);
      notify("Transaction deleted.");
    }
  }
});

document.getElementById("themeToggle").addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  document.body.classList.toggle("dark", next === "dark");
  saveTheme(next);
  refresh();
});
document.body.classList.toggle("dark", getTheme() === "dark");
window.addEventListener("resize", debounce(refresh, 160));

function refresh() {
  transactions = getAllTransactions();
  const month = document.getElementById("dashboardMonth").value || currentMonth;
  renderDashboard(transactions, month);
  renderAllTransactions();
}
function renderAllTransactions() {
  const filters = {
    query: document.getElementById("searchInput").value,
    type: document.getElementById("typeFilter").value,
    category: document.getElementById("categoryFilter").value,
    month: document.getElementById("monthFilter").value
  };
  const rows = filterTransactions(transactions, filters);
  renderTransactionRows(document.getElementById("allTransactions"), rows, "full");
  document.getElementById("transactionsEmpty").classList.toggle("hidden", rows.length > 0);
  document.getElementById("tableFooter").textContent = `${rows.length} transaction${rows.length === 1 ? "" : "s"} found`;
}
let toastTimer;
function notify(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function debounce(fn, delay) { let timer; return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); }; }

refresh();
