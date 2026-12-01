// AGRO-PICK Calendar JavaScript
document.addEventListener("DOMContentLoaded", () => {
  const monthYear = document.getElementById("monthYear");
  const calendarDays = document.getElementById("calendarDays");
  const prevMonthButton = document.getElementById("prevMonth");
  const nextMonthButton = document.getElementById("nextMonth");
  const todayButton = document.getElementById("todayButton");
  const eventForm = document.getElementById("eventForm");
  const eventNameInput = document.getElementById("eventName");
  const eventDateInput = document.getElementById("eventDate");
  const eventCategoryInput = document.getElementById("eventCategory");
  const eventNotesInput = document.getElementById("eventNotes");
  const eventList = document.getElementById("eventList");
  const eventCount = document.getElementById("eventCount");
  const selectedDateLabel = document.getElementById("selectedDateLabel");
  const formMessage = document.getElementById("formMessage");
  const todayLabel = document.getElementById("todayLabel");

  // Stop safely if this script is accidentally loaded on another page.
  if (!monthYear || !calendarDays || !eventForm || !eventNameInput || !eventDateInput || !eventCategoryInput || !eventNotesInput || !eventList || !eventCount || !selectedDateLabel || !formMessage) {
    console.error("Calendar setup failed: one or more required HTML elements are missing.");
    return;
  }

  const today = new Date();
  let visibleYear = today.getFullYear();
  let visibleMonth = today.getMonth();
  let selectedDate = toDateKey(today);

  // Read previously saved events from this browser.
  function loadEvents() {
    try {
      const saved = JSON.parse(localStorage.getItem("agropickCalendarEvents") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      console.error("Could not read saved calendar events:", error);
      return [];
    }
  }

  let events = loadEvents();

  function saveEvents() {
    try {
      localStorage.setItem("agropickCalendarEvents", JSON.stringify(events));
      return true;
    } catch (error) {
      console.error("Could not save calendar events:", error);
      formMessage.textContent = "Could not save. Check your browser storage settings.";
      return false;
    }
  }

  // Convert a date into YYYY-MM-DD using local date values.
  function toDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatDate(dateKey) {
    const [year, month, day] = dateKey.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("en-PH", {
      month: "long", day: "numeric", year: "numeric"
    });
  }

  function renderCalendar() {
    calendarDays.replaceChildren();

    const firstWeekday = new Date(visibleYear, visibleMonth, 1).getDay();
    const daysInMonth = new Date(visibleYear, visibleMonth + 1, 0).getDate();

    monthYear.textContent = new Date(visibleYear, visibleMonth, 1)
      .toLocaleDateString("en-PH", { month: "long", year: "numeric" });

    // Empty cells before the first day of the month.
    for (let i = 0; i < firstWeekday; i++) {
      const emptyCell = document.createElement("div");
      emptyCell.className = "calendar-day empty";
      emptyCell.setAttribute("aria-hidden", "true");
      calendarDays.appendChild(emptyCell);
    }

    // Create one button for each date.
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(visibleYear, visibleMonth, day);
      const dateKey = toDateKey(date);
      const dayButton = document.createElement("button");
      dayButton.type = "button";
      dayButton.className = "calendar-day";
      dayButton.setAttribute("aria-label", formatDate(dateKey));

      if (dateKey === toDateKey(today)) dayButton.classList.add("today");
      if (dateKey === selectedDate) dayButton.classList.add("selected");

      const number = document.createElement("span");
      number.className = "day-number";
      number.textContent = String(day);
      dayButton.appendChild(number);

      const dayEvents = events.filter(event => event.date === dateKey);
      dayEvents.slice(0, 2).forEach(event => {
        const eventLabel = document.createElement("span");
        eventLabel.className = "day-event";
        eventLabel.textContent = event.name;
        dayButton.appendChild(eventLabel);
      });

      if (dayEvents.length > 2) {
        const more = document.createElement("span");
        more.className = "day-event";
        more.textContent = `+${dayEvents.length - 2} more`;
        dayButton.appendChild(more);
      }

      dayButton.addEventListener("click", () => {
        selectedDate = dateKey;
        eventDateInput.value = dateKey;
        renderCalendar();
        renderEvents();
      });

      calendarDays.appendChild(dayButton);
    }
  }

  function renderEvents() {
    // Show every saved activity in YOUR SCHEDULE, not only the selected date.
    const scheduledEvents = [...events].sort((a, b) => {
      const dateOrder = a.date.localeCompare(b.date);
      return dateOrder || a.name.localeCompare(b.name);
    });

    eventList.replaceChildren();
    eventCount.textContent = String(scheduledEvents.length);
    selectedDateLabel.textContent = "All scheduled farm activities";

    if (scheduledEvents.length === 0) {
      const empty = document.createElement("div");
      empty.className = "calendar-empty";
      empty.textContent = "No activities scheduled yet. Add an activity above to see it here.";
      eventList.appendChild(empty);
      return;
    }

    scheduledEvents.forEach(event => {
      const item = document.createElement("article");
      item.className = "calendar-event-item";

      const info = document.createElement("div");
      info.className = "calendar-event-info";

      const title = document.createElement("strong");
      title.textContent = event.name;

      const meta = document.createElement("small");
      meta.textContent = `${event.category} · ${formatDate(event.date)}`;

      info.append(title, meta);

      if (event.notes) {
        const notes = document.createElement("p");
        notes.textContent = event.notes;
        info.appendChild(notes);
      }

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "delete-event";
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", () => {
        events = events.filter(savedEvent => savedEvent.id !== event.id);
        if (saveEvents()) {
          renderCalendar();
          renderEvents();
        }
      });

      item.append(info, deleteButton);
      eventList.appendChild(item);
    });
  }

  // Previous month.
  prevMonthButton.addEventListener("click", () => {
    visibleMonth--;
    if (visibleMonth < 0) {
      visibleMonth = 11;
      visibleYear--;
    }
    renderCalendar();
  });

  // Next month.
  nextMonthButton.addEventListener("click", () => {
    visibleMonth++;
    if (visibleMonth > 11) {
      visibleMonth = 0;
      visibleYear++;
    }
    renderCalendar();
  });

  // Return to the current month and date.
  todayButton.addEventListener("click", () => {
    visibleYear = today.getFullYear();
    visibleMonth = today.getMonth();
    selectedDate = toDateKey(today);
    eventDateInput.value = selectedDate;
    renderCalendar();
    renderEvents();
  });

  // Add a new farm activity.
  eventForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = eventNameInput.value.trim();
    const date = eventDateInput.value;
    const category = eventCategoryInput.value;
    const notes = eventNotesInput.value.trim();

    if (!name || !date) {
      formMessage.textContent = "Please enter an activity name and date.";
      return;
    }

    const newEvent = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name,
      date,
      category,
      notes
    };

    events.push(newEvent);
    if (!saveEvents()) return;

    selectedDate = date;
    const [year, month] = date.split("-").map(Number);
    visibleYear = year;
    visibleMonth = month - 1;

    eventNameInput.value = "";
    eventNotesInput.value = "";
    formMessage.textContent = "Activity added successfully.";

    renderCalendar();
    renderEvents();
  });

  // Set initial date values and display the calendar.
  eventDateInput.value = selectedDate;
  todayLabel.textContent = today.toLocaleDateString("en-PH", {
    weekday: "long", month: "long", day: "numeric", year: "numeric"
  });

  renderCalendar();
  renderEvents();
});
