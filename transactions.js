import { getTransactions, saveTransactions } from "../utils/storage.js";

let transactions = getTransactions();
let onChange = () => {};

export function initializeTransactions(callback) {
  onChange = callback;
  return [...transactions];
}

export function getAllTransactions() {
  return [...transactions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
}

export function addTransaction(data) {
  const transaction = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    ...data,
    amount: Number(data.amount),
    createdAt: Date.now()
  };
  transactions.push(transaction);
  persist();
  return transaction;
}

export function updateTransaction(id, data) {
  transactions = transactions.map(item => item.id === id
    ? { ...item, ...data, amount: Number(data.amount), updatedAt: Date.now() }
    : item);
  persist();
}

export function deleteTransaction(id) {
  transactions = transactions.filter(item => item.id !== id);
  persist();
}

export function findTransaction(id) {
  return transactions.find(item => item.id === id);
}

function persist() {
  saveTransactions(transactions);
  onChange(getAllTransactions());
}