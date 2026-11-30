// AGRO-PICK ALERTS — standalone page filters, read status and counters.
document.addEventListener("DOMContentLoaded", () => {
  const alertList = document.getElementById("alertList");
  if (!alertList) return;

  const items = [...alertList.querySelectorAll(".alert-item")];
  const filterButtons = [...document.querySelectorAll("[data-alert-filter]")];
  const $ = id => document.getElementById(id);
  let activeFilter = "all";

  function updateCounters() {
    const count = category => items.filter(item => item.dataset.category === category).length;
    const unread = items.filter(item => item.dataset.unread === "true").length;
    $("weatherAlertTotal").textContent = count("weather");
    $("landslideAlertTotal").textContent = count("landslide");
    $("roadAlertTotal").textContent = count("road");
    $("floodAlertTotal").textContent = count("flood");
    $("unreadAlertTotal").textContent = unread;
    $("totalAlerts").textContent = items.length;

    ["sidebarAlertCount", "topAlertCount"].forEach(id => {
      const badge = $(id);
      badge.textContent = unread;
      badge.hidden = unread === 0;
    });
  }

  function applyFilter(filter) {
    activeFilter = filter;
    items.forEach(item => {
      const category = item.dataset.category;
      const unread = item.dataset.unread === "true";
      let show = true;
      if (filter === "unread") show = unread;
      else if (filter === "weather") show = category === "weather";
      else if (filter === "travel") show = ["road", "landslide"].includes(category);
      else if (filter === "flood") show = category === "flood";
      item.hidden = !show;
    });

    filterButtons.forEach(button => {
      const selected = button.dataset.alertFilter === filter;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });

    let empty = alertList.querySelector(".alerts-empty");
    if (!items.some(item => !item.hidden)) {
      if (!empty) {
        empty = document.createElement("p");
        empty.className = "alerts-empty";
        empty.textContent = "No notifications found.";
        alertList.appendChild(empty);
      }
      empty.hidden = false;
    } else if (empty) empty.hidden = true;
  }

  function markRead(item) {
    item.dataset.unread = "false";
    item.classList.remove("unread");
    item.querySelector(".unread-dot")?.remove();
    updateCounters();
    applyFilter(activeFilter);
  }

  filterButtons.forEach(button =>
    button.addEventListener("click", () => applyFilter(button.dataset.alertFilter))
  );

  items.forEach(item => {
    item.addEventListener("click", () => markRead(item));
    item.tabIndex = 0;
    item.setAttribute("role", "button");
    item.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        markRead(item);
      }
    });
  });

  $("markAllRead").addEventListener("click", () => {
    items.forEach(item => {
      item.dataset.unread = "false";
      item.classList.remove("unread");
      item.querySelector(".unread-dot")?.remove();
    });
    updateCounters();
    applyFilter(activeFilter);
  });

  updateCounters();
  applyFilter("all");
});
