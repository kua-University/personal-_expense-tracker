export function initializeNavigation() {
  const links = document.querySelectorAll("[data-view]");
  const views = document.querySelectorAll(".view");
  const title = document.getElementById("pageTitle");
  links.forEach((link) =>
    link.addEventListener("click", () => showView(link.dataset.view)),
  );
  document
    .querySelectorAll("[data-go]")
    .forEach((button) =>
      button.addEventListener("click", () => showView(button.dataset.go)),
    );
  function showView(name) {
    views.forEach((view) =>
      view.classList.toggle("active", view.id === `${name}View`),
    );
    links.forEach((link) =>
      link.classList.toggle("active", link.dataset.view === name),
    );
    if (title)
      title.textContent =
        {
          dashboard: "Dashboard",
          transactions: "Transactions",
          categories: "Categories",
          reports: "Monthly summary",
        }[name] || "Dashboard";
    document.getElementById("sidebar").classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  document
    .getElementById("mobileMenu")
    .addEventListener("click", () =>
      document.getElementById("sidebar").classList.toggle("open"),
    );
  return showView;
}
