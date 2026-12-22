export function filterTransactions(transactions, filters = {}) {
  const query = (filters.query || "").trim().toLowerCase();
  return transactions.filter(item => {
    const matchesQuery = !query || `${item.description} ${item.category} ${item.note || ""}`.toLowerCase().includes(query);
    const matchesType = !filters.type || filters.type === "all" || item.type === filters.type;
    const matchesCategory = !filters.category || filters.category === "all" || item.category === filters.category;
    const matchesMonth = !filters.month || item.date.startsWith(filters.month);
    return matchesQuery && matchesType && matchesCategory && matchesMonth;
  });
}
