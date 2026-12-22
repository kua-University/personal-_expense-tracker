export const CURRENCY = "USD";

export function formatMoney(value) {
  return new Intl.NumberFormat(undefined, {
    style: "currency", currency: CURRENCY, minimumFractionDigits: 2
  }).format(Number(value) || 0);
}

export function monthKey(date) {
  return String(date || "").slice(0, 7);
}

export function getMonthlyTotals(transactions, month) {
  const rows = transactions.filter(item => monthKey(item.date) === month);
  const income = rows.filter(item => item.type === "income").reduce((sum, item) => sum + Number(item.amount), 0);
  const expenses = rows.filter(item => item.type === "expense").reduce((sum, item) => sum + Number(item.amount), 0);
  return { income, expenses, balance: income - expenses, count: rows.length, rows };
}

export function groupExpensesByCategory(transactions) {
  return transactions.filter(item => item.type === "expense").reduce((groups, item) => {
    groups[item.category] = (groups[item.category] || 0) + Number(item.amount);
    return groups;
  }, {});
}

export function monthName(month) {
  if (!month) return "";
  const [year, m] = month.split("-").map(Number);
  return new Date(year, m - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
}
