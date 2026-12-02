// AGRO-PICK LIVE ALERTS
// The browser talks to the local backend. The backend keeps the OpenWeather key private.
document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);
  const alertList = $("alertList");
  const openWeatherHost = $("openWeatherAlertList");
  const status = $("openWeatherStatus");
  const updated = $("openWeatherUpdated");
  const refreshButton = $("refreshWeatherAlerts");
  const filterButtons = [...document.querySelectorAll("[data-alert-filter]")];
  const REFRESH_INTERVAL_MS = 10 * 60 * 1000;
  const READ_KEY = "agropick-read-live-alerts-v1";
  const NOTIFIED_KEY = "agropick-known-live-alerts-v1";
  let activeFilter = "all";
  let liveAlerts = [];
  let loading = false;
  let knownAlertIds = null; // First successful check establishes a baseline; later new alerts trigger notifications.
  const NOTIFICATIONS_ENABLED_KEY = "agropick-notifications-enabled-v1";
  const notificationButton = $("enableBrowserNotifications");
  const storedNotificationSetting = localStorage.getItem(NOTIFICATIONS_ENABLED_KEY);
  // Preserve an existing browser-notification preference for returning users.
  let notificationsEnabled = storedNotificationSetting === null
    ? ("Notification" in window && Notification.permission === "granted")
    : storedNotificationSetting === "true";


  const safeText = value => String(value ?? "").replace(/[&<>"']/g, char =>
    ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[char])
  );
  const formatTime = seconds => seconds
    ? new Date(seconds * 1000).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })
    : "Time not supplied";
  const readIds = () => {
    try { return new Set(JSON.parse(localStorage.getItem(READ_KEY) || "[]")); }
    catch { return new Set(); }
  };
  const saveReadIds = ids => localStorage.setItem(READ_KEY, JSON.stringify([...ids]));


  function getKnownAlertIds() {
    try {
      const saved = localStorage.getItem(NOTIFIED_KEY);
      return saved === null ? null : new Set(JSON.parse(saved));
    } catch {
      return null;
    }
  }

  function saveKnownAlertIds(ids) {
    try { localStorage.setItem(NOTIFIED_KEY, JSON.stringify([...ids])); } catch {}
  }

  function showInPageNotification(item) {
    const region = $("alertToastRegion");
    if (!region) return;
    const toast = document.createElement("div");
    toast.className = "alert-toast";
    const title = document.createElement("strong");
    title.textContent = `New ${item.type.toLowerCase()}`;
    const location = document.createElement("span");
    location.textContent = item.location;
    const message = document.createElement("p");
    message.textContent = item.event || item.description || "A new official weather warning was received.";
    const close = document.createElement("button");
    close.type = "button";
    close.className = "alert-toast-close";
    close.setAttribute("aria-label", "Dismiss notification");
    close.textContent = "×";
    close.addEventListener("click", () => toast.remove());
    toast.append(close, title, location, message);
    region.prepend(toast);
    window.setTimeout(() => toast.remove(), 9000);
  }

  function notifyNewAlerts(items) {
    // OFF means no in-page pop-ups and no desktop/browser notifications.
    if (!notificationsEnabled) return;
    items.forEach(item => {
      showInPageNotification(item);
      if ("Notification" in window && Notification.permission === "granted") {
        try {
          const notice = new Notification(`AGRO-PICK: ${item.type}`, {
            body: `${item.location}: ${item.event || item.description || "A new weather warning was received."}`,
            tag: item.id
          });
          notice.onclick = () => {
            window.focus();
            notice.close();
            const matching = [...document.querySelectorAll(".alert-item")].find(node => node.dataset.id === item.id);
            matching?.scrollIntoView({ behavior: "smooth", block: "center" });
          };
        } catch (error) {
          console.warn("Browser notification could not be displayed:", error);
        }
      }
    });
  }

  function updateNotificationButton() {
    if (!notificationButton) return;
    notificationButton.textContent = notificationsEnabled
      ? "✓ Notifications Enabled"
      : "✕ Notifications Disabled";
    notificationButton.classList.toggle("is-enabled", notificationsEnabled);
    notificationButton.classList.toggle("is-disabled", !notificationsEnabled);
    notificationButton.setAttribute("aria-pressed", String(notificationsEnabled));
    notificationButton.title = notificationsEnabled
      ? "Notifications are ON. Click to turn AgroPick notifications off."
      : "Notifications are OFF. Click to turn AgroPick notifications on.";
    notificationButton.setAttribute("aria-label", notificationsEnabled
      ? "Notifications enabled. Turn notifications off"
      : "Notifications disabled. Turn notifications on");
  }

  function saveNotificationPreference() {
    try {
      localStorage.setItem(NOTIFICATIONS_ENABLED_KEY, String(notificationsEnabled));
    } catch (error) {
      console.warn("Could not save notification preference:", error);
    }
    updateNotificationButton();
  }

  async function toggleNotifications() {
    if (notificationsEnabled) {
      notificationsEnabled = false;
      saveNotificationPreference();
      status.textContent = "AgroPick notifications are disabled. No pop-up or browser notifications will be shown.";
      return;
    }

    // Ask permission only when the browser has not made a choice yet.
    if ("Notification" in window && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch (error) {
        console.warn("Browser notification permission request failed:", error);
      }
    }

    // Enable in-page alerts even if desktop notifications are unsupported/blocked.
    notificationsEnabled = true;
    saveNotificationPreference();

    if (!("Notification" in window)) {
      status.textContent = "AgroPick in-page notifications enabled. This browser does not support desktop notifications.";
    } else if (Notification.permission === "granted") {
      status.textContent = "AgroPick notifications enabled. New alerts can appear in this page and as browser notifications.";
    } else if (Notification.permission === "denied") {
      status.textContent = "AgroPick in-page notifications enabled. Desktop notifications are blocked in browser settings; allow them for this site to receive desktop pop-ups.";
    } else {
      status.textContent = "AgroPick in-page notifications enabled. Allow browser permission to receive desktop pop-ups.";
    }
  }

  function classify(alert) {
    const words = `${alert.event || ""} ${(alert.tags || []).join(" ")} ${alert.description || ""}`.toLowerCase();
    if (/flood|flash flood|inundat/.test(words)) return { category: "flood", icon: "🌊", type: "FLOOD WARNING" };
    if (/landslide|mudslide|debris flow/.test(words)) return { category: "landslide", icon: "⛰️", type: "LANDSLIDE WARNING" };
    if (/road|closure|transport/.test(words)) return { category: "road", icon: "🚧", type: "ROAD HAZARD" };
    return { category: "weather", icon: "☔", type: "WEATHER WARNING" };
  }

  function makeId(location, alert) {
    return [location, alert.event, alert.start, alert.end].join("|");
  }

  function updateCounters() {
    const read = readIds();
    const unreadCount = liveAlerts.filter(item => !read.has(item.id)).length;
    const count = category => liveAlerts.filter(item => item.category === category).length;
    $("weatherAlertTotal").textContent = count("weather");
    $("landslideAlertTotal").textContent = count("landslide");
    $("roadAlertTotal").textContent = count("road");
    $("floodAlertTotal").textContent = count("flood");
    $("unreadAlertTotal").textContent = unreadCount;
    $("totalAlerts").textContent = liveAlerts.length;
    ["sidebarAlertCount", "topAlertCount"].forEach(id => {
      const badge = $(id);
      if (badge) { badge.textContent = unreadCount; badge.hidden = unreadCount === 0; }
    });
  }

  function renderOfficialAlerts() {
    openWeatherHost.replaceChildren();
    if (!liveAlerts.length) {
      const empty = document.createElement("div");
      empty.className = "openweather-empty";
      empty.textContent = "No active government weather alerts were returned for the monitored locations. This does not mean conditions are safe.";
      openWeatherHost.appendChild(empty);
      return;
    }
    liveAlerts.forEach(item => {
      const card = document.createElement("article");
      card.className = "openweather-alert";
      card.innerHTML = `
        <div class="openweather-alert-top">
          <span class="openweather-tag">${safeText(item.location)}</span>
          <strong>${safeText(item.event || "Weather warning")}</strong>
        </div>
        <p class="openweather-source">Issued by: ${safeText(item.sender_name || "Weather agency")}</p>
        <p class="openweather-description">${safeText(item.description || "No description supplied by the source.")}</p>
        <div class="openweather-times">
          <span><b>Start:</b> ${safeText(formatTime(item.start))}</span>
          <span><b>End:</b> ${safeText(formatTime(item.end))}</span>
        </div>`;
      openWeatherHost.appendChild(card);
    });
  }

  function renderNotificationList() {
    const read = readIds();
    alertList.replaceChildren();
    const visible = liveAlerts.filter(item => {
      if (activeFilter === "all") return true;
      if (activeFilter === "unread") return !read.has(item.id);
      if (activeFilter === "weather") return item.category === "weather";
      if (activeFilter === "travel") return ["road", "landslide"].includes(item.category);
      if (activeFilter === "flood") return item.category === "flood";
      return true;
    });

    if (!visible.length) {
      const empty = document.createElement("p");
      empty.className = "alerts-empty";
      empty.textContent = activeFilter === "all"
        ? "No active official weather alerts were returned. Check local authorities for other hazards."
        : "No live notifications match this filter.";
      alertList.appendChild(empty);
      return;
    }

    visible.forEach(item => {
      const isUnread = !read.has(item.id);
      const article = document.createElement("article");
      article.className = `alert-item${isUnread ? " unread" : ""}`;
      article.dataset.category = item.category;
      article.dataset.id = item.id;
      article.tabIndex = 0;
      article.setAttribute("role", "button");
      article.setAttribute("aria-label", `${item.event}, ${item.location}. Mark as read.`);
      article.innerHTML = `
        <span class="alert-item-icon ${item.category === "flood" ? "flood-summary" : item.category === "landslide" ? "land-summary" : item.category === "road" ? "road-summary" : "weather-summary"}">${item.icon}</span>
        <div class="alert-item-content">
          <div class="alert-item-meta"><span class="alert-type">${safeText(item.type)}</span><time>${safeText(formatTime(item.start))}</time></div>
          <h3>${safeText(item.event || "Weather warning")} — ${safeText(item.location)}</h3>
          <p>${safeText(item.description || "Please check local conditions and official advisories before pickup.")}</p>
          <small>Source: ${safeText(item.sender_name || "OpenWeather government alert feed")} · Valid until ${safeText(formatTime(item.end))}</small>
        </div>
        ${isUnread ? '<span class="unread-dot" aria-label="Unread"></span>' : ""}`;
      const markRead = () => {
        const ids = readIds(); ids.add(item.id); saveReadIds(ids);
        updateCounters(); renderNotificationList();
      };
      article.addEventListener("click", markRead);
      article.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); markRead(); }
      });
      alertList.appendChild(article);
    });
  }

  function applyFilter(filter) {
    activeFilter = filter;
    filterButtons.forEach(button => {
      const selected = button.dataset.alertFilter === filter;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    renderNotificationList();
  }

  async function loadAlerts() {
    if (loading) return;
    loading = true;
    if (refreshButton) refreshButton.disabled = true;
    status.textContent = "Checking OpenWeather for official weather alerts…";
    try {
      const response = await fetch("/api/weather-alerts", {
        method: "GET",
        cache: "no-store",
        headers: { "Accept": "application/json" }
      });
      const responseText = await response.text();
      let result;
      try {
        result = JSON.parse(responseText);
      } catch {
        // A common cause is opening this page with VS Code Live Server.
        // Live Server serves HTML, but it cannot run the Node API route.
        if (responseText.trimStart().startsWith("<!DOCTYPE") || responseText.trimStart().startsWith("<html")) {
          throw new Error("The page is using VS Code Live Server, not the AGRO-PICK Node server. Stop Live Server, run `npm start` in the AGRO-PICK SYSTEM folder, then open http://localhost:3000/alerts.html.");
        }
        throw new Error(`The server returned a non-JSON response (HTTP ${response.status}). Check that you opened AGRO-PICK through http://localhost:3000.`);
      }
      if (!response.ok) throw new Error(result.error || `Server error (${response.status})`);
      const now = Date.now() / 1000;
      const fresh = [];
      (result.locations || []).forEach(locationResult => {
        (locationResult.alerts || []).forEach(alert => {
          if (alert.end && alert.end < now) return; // Do not display expired alerts.
          const classification = classify(alert);
          fresh.push({
            ...alert,
            location: locationResult.location,
            id: makeId(locationResult.location, alert),
            ...classification
          });
        });
      });
      // Deduplicate identical source alerts for the same location.
      const unique = new Map(fresh.map(item => [item.id, item]));
      liveAlerts = [...unique.values()].sort((a, b) => (b.start || 0) - (a.start || 0));

      const currentIds = new Set(liveAlerts.map(item => item.id));
      if (knownAlertIds === null) {
        // First successful check establishes a baseline; do not notify old alerts.
        knownAlertIds = new Set(currentIds);
      } else {
        const newlyReceived = liveAlerts.filter(item => !knownAlertIds.has(item.id));
        if (newlyReceived.length) notifyNewAlerts(newlyReceived);

        // Keep previously seen IDs even if an alert temporarily disappears.
        // This prevents the same warning from notifying again on a later refresh.
        currentIds.forEach(id => knownAlertIds.add(id));

        // Bound local storage growth while retaining a large recent history.
        const seenIds = [...knownAlertIds];
        if (seenIds.length > 500) {
          knownAlertIds = new Set(seenIds.slice(-500));
        }
      }
      saveKnownAlertIds(knownAlertIds);

      renderOfficialAlerts();
      updateCounters();
      renderNotificationList();
      const locationsChecked = (result.locations || []).filter(x => !x.error).length;
      const locationsFailed = (result.locations || []).filter(x => x.error);
      status.textContent = `${liveAlerts.length} active official alert(s) found across ${locationsChecked} monitored location(s).`;
      if (locationsFailed.length) {
        status.textContent += ` ${locationsFailed.length} location(s) could not be checked.`;
      }
      updated.textContent = `Last checked: ${new Date(result.updatedAt || Date.now()).toLocaleString("en-PH")} · Auto-check every 10 minutes`;
    } catch (error) {
      status.textContent = `Live alert service unavailable: ${error.message}`;
      openWeatherHost.innerHTML = '<div class="openweather-empty">Could not retrieve live alerts. Check that the AGRO-PICK server is running, the API key is configured, and One Call API access is active.</div>';
      updated.textContent = "Last check failed. Existing notifications are not being presented as current.";
    } finally {
      loading = false;
      if (refreshButton) refreshButton.disabled = false;
    }
  }

  knownAlertIds = getKnownAlertIds();
  filterButtons.forEach(button => button.addEventListener("click", () => applyFilter(button.dataset.alertFilter)));
  notificationButton?.addEventListener("click", toggleNotifications);
  updateNotificationButton();
  $("markAllRead")?.addEventListener("click", () => {
    saveReadIds(liveAlerts.map(item => item.id));
    updateCounters();
    renderNotificationList();
  });
  refreshButton?.addEventListener("click", loadAlerts);

  updateCounters();
  renderNotificationList();
  loadAlerts();
  window.setInterval(loadAlerts, REFRESH_INTERVAL_MS);
});
