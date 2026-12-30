import { populateCategorySelect } from "../modules/categories.js";

export function initializeTransactionForm({ onSave, onEdit }) {
  const modal = document.getElementById("transactionModal");
  const form = document.getElementById("transactionForm");
  const typeInputs = [...document.querySelectorAll('input[name="type"]')];
  const category = document.getElementById("category");

  function currentType() {
    return typeInputs.find((input) => input.checked)?.value || "expense";
  }
  function refreshCategories(selected = "") {
    populateCategorySelect(category, currentType(), selected);
  }
  function open(transaction = null) {
    form.reset();
    document.getElementById("transactionId").value = transaction?.id || "";
    document.getElementById("modalTitle").textContent = transaction
      ? "Edit transaction"
      : "Add transaction";
    document.getElementById("saveTransaction").textContent = transaction
      ? "Update transaction"
      : "Save transaction";
    typeInputs.forEach(
      (input) =>
        (input.checked = input.value === (transaction?.type || "expense")),
    );
    document.getElementById("description").value =
      transaction?.description || "";
    document.getElementById("amount").value = transaction?.amount ?? "";
    document.getElementById("date").value =
      transaction?.date || new Date().toISOString().slice(0, 10);
    document.getElementById("note").value = transaction?.note || "";
    refreshCategories(transaction?.category || "");
    modal.classList.remove("hidden");
    setTimeout(() => document.getElementById("description").focus(), 50);
  }
  function close() {
    modal.classList.add("hidden");
  }

  typeInputs.forEach((input) =>
    input.addEventListener("change", () => refreshCategories()),
  );
  document.getElementById("closeModal").addEventListener("click", close);
  document.getElementById("cancelModal").addEventListener("click", close);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = {
      type: currentType(),
      description: document.getElementById("description").value.trim(),
      amount: Number(document.getElementById("amount").value),
      date: document.getElementById("date").value,
      category: category.value,
      note: document.getElementById("note").value.trim(),
    };
    if (
      !data.description ||
      !data.date ||
      !Number.isFinite(data.amount) ||
      data.amount <= 0
    )
      return;
    const id = document.getElementById("transactionId").value;
    if (id) onEdit(id, data);
    else onSave(data);
    close();
  });
  return { open, close };
}
