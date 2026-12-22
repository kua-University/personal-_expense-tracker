export const CATEGORIES = {
  expense: [
    { name: "Food & Dining", icon: "🍽", color: "#f0a34a" },
    { name: "Transportation", icon: "🚗", color: "#6489e8" },
    { name: "Shopping", icon: "🛍", color: "#bd7cce" },
    { name: "Bills & Utilities", icon: "⚡", color: "#e4777d" },
    { name: "Entertainment", icon: "🎬", color: "#47b6a0" },
    { name: "Health", icon: "♡", color: "#e48eb1" },
    { name: "Education", icon: "📚", color: "#8c83dc" },
    { name: "Other", icon: "◈", color: "#91a0b4" },
  ],
  income: [
    { name: "Salary", icon: "💼", color: "#19a879" },
    { name: "Freelance", icon: "💻", color: "#6489e8" },
    { name: "Investment", icon: "📈", color: "#bd7cce" },
    { name: "Gift", icon: "🎁", color: "#e0a24d" },
    { name: "Other", icon: "◈", color: "#91a0b4" },
  ],
};

export function getCategoryInfo(name) {
  return (
    [...CATEGORIES.expense, ...CATEGORIES.income].find(
      (item) => item.name === name,
    ) || { name, icon: "◈", color: "#91a0b4" }
  );
}

export function populateCategorySelect(select, type, selected = "") {
  const options = CATEGORIES[type] || CATEGORIES.expense;
  select.innerHTML = options
    .map(
      (item) =>
        `<option value="${item.name}" ${item.name === selected ? "selected" : ""}>${item.icon} ${item.name}</option>`,
    )
    .join("");
}

export function populateCategoryFilter(select) {
  const names = [
    ...new Set(
      [...CATEGORIES.expense, ...CATEGORIES.income].map((item) => item.name),
    ),
  ];
  select.innerHTML =
    '<option value="all">All categories</option>' +
    names.map((name) => `<option value="${name}">${name}</option>`).join("");
}
