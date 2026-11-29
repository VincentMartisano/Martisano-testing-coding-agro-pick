// AGRO-PICK ALERTS — filters, read status, counters and page navigation.
document.addEventListener("DOMContentLoaded", () => {
  const alertsSection = document.getElementById("alerts-section");
  const dashboardGrid = document.querySelector(".dashboard-grid");
  const welcome = document.querySelector(".welcome");
  const alertList = document.getElementById("alertList");

  if (!alertsSection || !alertList) {
    console.error("AGRO-PICK Alerts: missing #alerts-section or #alertList in dashboard.html");
    return;
  }

  const alertItems = Array.from(alertList.querySelectorAll(".alert-item"));
  const filterButtons = Array.from(document.querySelectorAll("[data-alert-filter]"));

  const counters = {
    weather: document.getElementById("weatherAlertTotal"),
    landslide: document.getElementById("landslideAlertTotal"),
    road: document.getElementById("roadAlertTotal"),
    unread: document.getElementById("unreadAlertTotal"),
    sidebar: document.getElementById("sidebarAlertCount"),
    top: document.getElementById("topAlertCount")
  };

  let currentFilter = "all";

  function showAlerts() {
    alertsSection.hidden = false;
    if (dashboardGrid) dashboardGrid.hidden = true;
    if (welcome) welcome.hidden = true;
    document.querySelectorAll(".side-nav a").forEach(link => link.classList.remove("selected"));
    const alertsLink = document.querySelector('.side-nav a[data-view="alerts"]');
    if (alertsLink) alertsLink.classList.add("selected");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showDashboard() {
    alertsSection.hidden = true;
    if (dashboardGrid) dashboardGrid.hidden = false;
    if (welcome) welcome.hidden = false;
    document.querySelectorAll(".side-nav a").forEach(link => link.classList.remove("selected"));
    const dashboardLink = document.querySelector('.side-nav a[href="dashboard.html"]');
    if (dashboardLink) dashboardLink.classList.add("selected");
  }

  function updateCounters() {
    const countCategory = category =>
      alertItems.filter(item => item.dataset.category === category).length;

    const unread = alertItems.filter(item => item.dataset.unread === "true").length;

    if (counters.weather) counters.weather.textContent = countCategory("weather");
    if (counters.landslide) counters.landslide.textContent = countCategory("landslide");
    if (counters.road) counters.road.textContent = countCategory("road");
    if (counters.unread) counters.unread.textContent = unread;

    [counters.sidebar, counters.top].forEach(counter => {
      if (!counter) return;
      counter.textContent = unread;
      counter.hidden = unread === 0;
    });
  }

  function applyFilter(filter) {
    currentFilter = filter;

    alertItems.forEach(item => {
      const category = item.dataset.category;
      const isUnread = item.dataset.unread === "true";
      let visible = true;

      if (filter === "unread") visible = isUnread;
      else if (filter === "weather") visible = category === "weather";
      else if (filter === "travel") visible = category === "road" || category === "landslide";

      item.hidden = !visible;
    });

    filterButtons.forEach(button => {
      const active = button.dataset.alertFilter === filter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    let emptyMessage = alertList.querySelector(".alerts-empty");
    const hasVisible = alertItems.some(item => !item.hidden);

    if (!hasVisible) {
      if (!emptyMessage) {
        emptyMessage = document.createElement("p");
        emptyMessage.className = "alerts-empty";
        emptyMessage.textContent = "No notifications found.";
        alertList.appendChild(emptyMessage);
      }
      emptyMessage.hidden = false;
    } else if (emptyMessage) {
      emptyMessage.hidden = true;
    }
  }

  function markAsRead(item) {
    item.dataset.unread = "false";
    item.classList.remove("unread");

    const dot = item.querySelector(".unread-dot");
    if (dot) dot.remove();

    updateCounters();
    applyFilter(currentFilter);
  }

  // Sidebar Alerts and top Alerts button.
  const alertsLink = document.querySelector('.side-nav a[data-view="alerts"]');
  if (alertsLink) {
    alertsLink.addEventListener("click", event => {
      event.preventDefault();
      showAlerts();
      applyFilter("all");
    });
  }

  const topAlertsButton = document.getElementById("topAlertsButton");
  if (topAlertsButton) {
    topAlertsButton.addEventListener("click", () => {
      showAlerts();
      applyFilter("all");
    });
  }

  // Return to the dashboard when its sidebar link is clicked.
  const dashboardLink = document.querySelector('.side-nav a[href="dashboard.html"]');
  if (dashboardLink) {
    dashboardLink.addEventListener("click", event => {
      event.preventDefault();
      showDashboard();
    });
  }

  // Filter buttons: All, Unread, Weather, Road & landslide.
  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      applyFilter(button.dataset.alertFilter);
    });
  });

  // Clicking an individual alert marks it as read.
  alertItems.forEach(item => {
    item.addEventListener("click", () => markAsRead(item));
    item.setAttribute("tabindex", "0");
    item.setAttribute("role", "button");
    item.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        markAsRead(item);
      }
    });
  });

  // Mark every notification as read.
  const markAllButton = document.getElementById("markAllRead");
  if (markAllButton) {
    markAllButton.addEventListener("click", () => {
      alertItems.forEach(item => {
        item.dataset.unread = "false";
        item.classList.remove("unread");
        const dot = item.querySelector(".unread-dot");
        if (dot) dot.remove();
      });
      updateCounters();
      applyFilter(currentFilter);
    });
  }

  updateCounters();
  applyFilter("all");
});
