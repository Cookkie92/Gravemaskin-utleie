const menuBtn = document.querySelector("#menuBtn");
const navLinks = document.querySelector("#navLinks");
const filterButtons = document.querySelectorAll(".filter-btn");
const cards = document.querySelectorAll(".card");
const calendarGrid = document.querySelector("#calendarGrid");
const monthTitle = document.querySelector("#monthTitle");
const prevMonth = document.querySelector("#prevMonth");
const nextMonth = document.querySelector("#nextMonth");
const equipmentSelect = document.querySelector("#equipmentSelect");
const bookingItem = document.querySelector("#bookingItem");
const bookingDates = document.querySelector("#bookingDates");
const bookingForm = document.querySelector("#bookingForm");
const bookingMessage = document.querySelector("#bookingMessage");
const selectItemLinks = document.querySelectorAll("[data-select-item]");
const adminSelectedDate = document.querySelector("#adminSelectedDate");
const adminButtons = document.querySelectorAll("[data-admin-status]");

let currentDate = new Date(2026, 5, 1);
let selectedDates = [];
let adminDateKey = null;

const monthNames = [
  "Januar", "Februar", "Mars", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Desember"
];

const statusText = {
  available: "Ledig",
  booked: "Opptatt",
  pending: "Forespurt"
};

const demoStatuses = {
  "Minigraver 1.8 tonn": {
    "2026-06-05": "booked",
    "2026-06-06": "booked",
    "2026-06-13": "pending",
    "2026-06-19": "booked",
    "2026-06-20": "booked",
    "2026-06-21": "booked",
    "2026-06-27": "pending"
  },
  "Gravemaskin 3.5 tonn": {
    "2026-06-02": "booked",
    "2026-06-03": "booked",
    "2026-06-11": "pending",
    "2026-06-22": "booked",
    "2026-06-23": "booked"
  },
  "Skuffer og pigghammer": {
    "2026-06-07": "pending",
    "2026-06-14": "booked",
    "2026-06-15": "booked"
  },
  "Maskinhenger": {
    "2026-06-01": "booked",
    "2026-06-08": "booked",
    "2026-06-29": "pending"
  }
};

menuBtn.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    cards.forEach((card) => {
      const category = card.dataset.category;
      card.style.display = filter === "alle" || filter === category ? "block" : "none";
    });
  });
});

selectItemLinks.forEach((link) => {
  link.addEventListener("click", () => {
    equipmentSelect.value = link.dataset.selectItem;
    updateBookingItem();
    selectedDates = [];
    renderCalendar();
  });
});

function toKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getStatus(key) {
  const item = equipmentSelect.value;
  return demoStatuses[item]?.[key] || "available";
}

function setStatus(key, status) {
  const item = equipmentSelect.value;
  if (!demoStatuses[item]) {
    demoStatuses[item] = {};
  }

  if (status === "available") {
    delete demoStatuses[item][key];
  } else {
    demoStatuses[item][key] = status;
  }
}

function renderCalendar() {
  calendarGrid.innerHTML = "";

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  monthTitle.textContent = `${monthNames[month]} ${year}`;

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let startOffset = firstDay.getDay() - 1;
  if (startOffset < 0) startOffset = 6;

  for (let i = 0; i < startOffset; i++) {
    const empty = document.createElement("div");
    empty.className = "day muted";
    calendarGrid.appendChild(empty);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const key = toKey(year, month, day);
    const status = getStatus(key);

    const dayEl = document.createElement("button");
    dayEl.type = "button";
    dayEl.className = `day ${status}`;
    dayEl.dataset.key = key;
    dayEl.innerHTML = `<strong>${day}</strong><span class="status">${statusText[status]}</span>`;

    if (selectedDates.includes(key)) {
      dayEl.classList.add("selected");
    }

    dayEl.addEventListener("click", () => {
      adminDateKey = key;
      adminSelectedDate.textContent = `Valgt dato: ${key}`;

      if (status === "available") {
        if (selectedDates.includes(key)) {
          selectedDates = selectedDates.filter((date) => date !== key);
        } else {
          selectedDates.push(key);
        }

        selectedDates.sort();
        bookingDates.value = selectedDates.join(", ");
      }

      renderCalendar();
    });

    calendarGrid.appendChild(dayEl);
  }
}

function updateBookingItem() {
  bookingItem.value = equipmentSelect.value;
}

prevMonth.addEventListener("click", () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  selectedDates = [];
  bookingDates.value = "";
  renderCalendar();
});

nextMonth.addEventListener("click", () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  selectedDates = [];
  bookingDates.value = "";
  renderCalendar();
});

equipmentSelect.addEventListener("change", () => {
  selectedDates = [];
  bookingDates.value = "";
  updateBookingItem();
  renderCalendar();
});

adminButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!adminDateKey) {
      adminSelectedDate.textContent = "Velg en dato i kalenderen først.";
      return;
    }

    setStatus(adminDateKey, button.dataset.adminStatus);
    selectedDates = selectedDates.filter((date) => date !== adminDateKey);
    bookingDates.value = selectedDates.join(", ");
    renderCalendar();
  });
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  bookingMessage.textContent =
    "Demo: Forespørselen er ikke sendt enda. I ekte versjon kobles dette til e-post, Google Sheet, Firebase eller et adminsystem.";

  bookingForm.reset();
  selectedDates = [];
  updateBookingItem();
  renderCalendar();
});

updateBookingItem();
renderCalendar();
