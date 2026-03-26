const state = {
  profile: JSON.parse(localStorage.getItem("rss_profile") || "null") || {
    name: "Swayamsevak",
    shakha: "Saraswati Nagar Shakha",
    role: "Member",
    streak: 0
  },
  eventResponses: JSON.parse(localStorage.getItem("rss_event_responses") || "{}"),
  resourceType: "all",
  forumPosts: JSON.parse(localStorage.getItem("rss_forum_posts") || "[]"),
  volunteerPrefs: JSON.parse(localStorage.getItem("rss_volunteer_prefs") || "null"),
  notifications: JSON.parse(localStorage.getItem("rss_notifications") || "[]")
};

const shakhaData = {
  "Saraswati Nagar Shakha": {
    intro: "Focused on character building, seva outreach, and weekly baudhik sessions for all age groups.",
    contacts: [
      "Karyawah: Shri Arvind Joshi · +91-90000-11111",
      "Mukhya Shikshak: Shri Vivek Kulkarni · +91-90000-22222",
      "Seva Pramukh: Shri Mohan Patil · +91-90000-33333"
    ]
  },
  "Keshav Kendra Shakha": {
    intro: "A city-center shakha focusing on youth leadership, social harmony, and discipline.",
    contacts: [
      "Karyawah: Shri Dinesh Rao · +91-90000-44444",
      "Vyayam Pramukh: Shri Alok Sharma · +91-90000-55555"
    ]
  },
  "Rajpath Shakha": {
    intro: "This shakha coordinates civic service and inter-neighborhood activity drives.",
    contacts: ["Karyawah: Shri Prateek Mishra · +91-90000-66666"]
  }
};

const shakhaMap = {
  "411001": "Saraswati Nagar Shakha",
  "560001": "Keshav Kendra Shakha",
  "110001": "Rajpath Shakha"
};

const events = [
  { id: "ev1", title: "Weekly Milan", date: "Sunday 7:00 AM", place: "Saraswati Ground" },
  { id: "ev2", title: "Seva Activity", date: "Tuesday 5:30 PM", place: "Community Center" },
  { id: "ev3", title: "Baudhik Session", date: "Friday 8:00 PM", place: "Shakha Hall" }
];

const resources = [
  { title: "Shakha Karyapaddhati", type: "Booklet", level: "New" },
  { title: "Seva Leadership Notes", type: "Article", level: "Intermediate" },
  { title: "Sangathan and Society", type: "Video", level: "Intermediate" },
  { title: "Daily Niyam and Discipline", type: "Article", level: "New" },
  { title: "Baudhik Speaking Guide", type: "Handbook", level: "Advanced" }
];

const volunteerOptions = [
  { id: "vol1", title: "Evening Tuition Seva", skills: ["teaching"], time: "weekday-evening" },
  { id: "vol2", title: "Health Camp Support", skills: ["health", "logistics"], time: "weekend" },
  { id: "vol3", title: "Cleanliness Drive", skills: ["logistics"], time: "weekend" }
];

const i18n = {
  en: { greeting: "Namaste", label: "Shakha" },
  hi: { greeting: "नमस्ते", label: "शाखा" }
};

const loadingScreen = document.getElementById("loadingScreen");
const dashboard = document.getElementById("dashboard");
const greeting = document.getElementById("greeting");
const shakhaLabel = document.getElementById("shakhaLabel");
const streakLabel = document.getElementById("streakLabel");
const shakhaIntro = document.getElementById("shakhaIntro");
const shakhaContacts = document.getElementById("shakhaContacts");
const tabNav = document.getElementById("tabNav");
const locationInput = document.getElementById("locationInput");
const detectedShakha = document.getElementById("detectedShakha");
const registrationForm = document.getElementById("registrationForm");
const profileDialog = document.getElementById("profileDialog");
const profileForm = document.getElementById("profileForm");

function saveState() {
  localStorage.setItem("rss_profile", JSON.stringify(state.profile));
  localStorage.setItem("rss_event_responses", JSON.stringify(state.eventResponses));
  localStorage.setItem("rss_forum_posts", JSON.stringify(state.forumPosts));
  localStorage.setItem("rss_volunteer_prefs", JSON.stringify(state.volunteerPrefs));
  localStorage.setItem("rss_notifications", JSON.stringify(state.notifications));
}

function renderHeader() {
  greeting.textContent = `${i18n[document.getElementById("langSelect").value].greeting}, ${state.profile.name}!`;
  shakhaLabel.textContent = `${i18n[document.getElementById("langSelect").value].label}: ${state.profile.shakha}`;
  streakLabel.textContent = `Attendance streak: ${state.profile.streak} weeks`;
}

function renderShakhaInfo() {
  const info = shakhaData[state.profile.shakha] || shakhaData["Saraswati Nagar Shakha"];
  shakhaIntro.textContent = info.intro;
  shakhaContacts.innerHTML = info.contacts.map((c) => `<li>${c}</li>`).join("");
}

function renderEvents() {
  const filter = document.getElementById("eventFilter").value;
  const container = document.getElementById("events");
  const filtered = events.filter((event) => {
    if (filter === "all") return true;
    if (filter === "none") return !state.eventResponses[event.id];
    return state.eventResponses[event.id] === filter;
  });

  container.innerHTML = filtered
    .map((event) => {
      const status = state.eventResponses[event.id] || "none";
      return `<article class="event-item">
        <h4>${event.title}</h4>
        <p>${event.date} · ${event.place}</p>
        <p class="muted">Status: ${status === "none" ? "Not Responded" : status.toUpperCase()}</p>
        <div class="inline-actions">
          <button class="button" data-rsvp="going" data-id="${event.id}">Going</button>
          <button class="button" data-rsvp="maybe" data-id="${event.id}">Maybe</button>
          <button class="button" data-rsvp="none" data-id="${event.id}">Clear</button>
        </div>
      </article>`;
    })
    .join("");
}

function renderResources() {
  const term = document.getElementById("resourceSearch").value.toLowerCase();
  const list = document.getElementById("resourceList");

  const result = resources.filter((item) => {
    const searchMatch = item.title.toLowerCase().includes(term) || item.type.toLowerCase().includes(term);
    const typeMatch = state.resourceType === "all" || item.type === state.resourceType;
    return searchMatch && typeMatch;
  });

  list.innerHTML = result
    .map((item) => `<article class="resource-item"><h4>${item.title}</h4><span class="tag">${item.type}</span><span class="tag">${item.level}</span></article>`)
    .join("");
}

function renderResourceFilters() {
  const wrap = document.getElementById("resourceFilters");
  const types = ["all", ...new Set(resources.map((r) => r.type))];
  wrap.innerHTML = types.map((type) => `<button class="chip" data-type="${type}">${type}</button>`).join("");
}

function renderForum() {
  const list = document.getElementById("forumList");
  const posts = state.forumPosts.length ? state.forumPosts : [{ category: "Announcements", title: "Welcome", message: "Introduce yourself to the shakha members." }];
  list.innerHTML = posts
    .slice()
    .reverse()
    .map((post) => `<li><strong>${post.category}:</strong> ${post.title}<br/><span class="muted">${post.message}</span></li>`)
    .join("");
}

function renderVolunteer() {
  const wrap = document.getElementById("volunteerList");
  const prefs = state.volunteerPrefs;

  wrap.innerHTML = volunteerOptions
    .map((item) => {
      const matchedSkills = prefs?.skills ? item.skills.some((skill) => prefs.skills.includes(skill)) : false;
      const matchedTime = prefs?.availability === item.time;
      const score = (matchedSkills ? 1 : 0) + (matchedTime ? 1 : 0);
      const recommendation = score === 2 ? "Best Match" : score === 1 ? "Good Match" : "Open";

      return `<article class="volunteer-item">
        <h4>${item.title}</h4>
        <p><span class="tag">${item.time}</span>${item.skills.map((skill) => `<span class="tag">${skill}</span>`).join("")}</p>
        <p class="muted">${recommendation}</p>
        <button class="button">Sign Up</button>
      </article>`;
    })
    .join("");
}

function renderNotifications() {
  const noticeList = document.getElementById("noticeList");
  const notices = state.notifications.length
    ? state.notifications
    : [
        { text: "Weekly Milan starts Sunday at 7:00 AM", time: "Today" },
        { text: "New volunteer slots available for health camp", time: "Yesterday" }
      ];

  noticeList.innerHTML = notices.map((notice) => `<li>${notice.text}<br/><span class="muted">${notice.time}</span></li>`).join("");
}

function activateTab(name) {
  document.querySelectorAll(".tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.tab === name));
  document.querySelectorAll(".tab-panel").forEach((panel) => panel.classList.remove("active"));
  document.getElementById(`${name}Panel`).classList.add("active");
}

function initRegistrationStepper() {
  registrationForm.addEventListener("click", (event) => {
    const next = event.target.dataset.next;
    const prev = event.target.dataset.prev;
    if (!next && !prev) return;

    const currentStep = event.target.closest(".step");
    if (next) {
      if (![...currentStep.querySelectorAll("input[required]")].every((input) => input.reportValidity())) return;
      currentStep.classList.remove("active");
      registrationForm.querySelector(`[data-step="${next}"]`).classList.add("active");
    }

    if (prev) {
      currentStep.classList.remove("active");
      registrationForm.querySelector(`[data-step="${prev}"]`).classList.add("active");
    }
  });
}

function detectShakhaFromPin(rawPin) {
  const pin = rawPin.trim().slice(0, 6);
  return shakhaMap[pin] || "Nearest Shakha will be assigned";
}

document.getElementById("fontSize").addEventListener("input", (event) => {
  document.documentElement.style.fontSize = `${event.target.value}px`;
});

document.getElementById("langSelect").addEventListener("change", renderHeader);

document.getElementById("notifyBtn").addEventListener("click", async () => {
  if (!("Notification" in window)) {
    alert("Notifications are not supported in this browser.");
    return;
  }

  const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (permission === "granted") {
    new Notification("RSS Shakha Connect", { body: "Notifications enabled for your Shakha updates." });
    state.notifications.unshift({ text: "Notifications enabled successfully", time: new Date().toLocaleString() });
    saveState();
    renderNotifications();
  }
});

tabNav.addEventListener("click", (event) => {
  if (!event.target.dataset.tab) return;
  activateTab(event.target.dataset.tab);
});

document.querySelectorAll("[data-jump]").forEach((button) => {
  button.addEventListener("click", () => activateTab(button.dataset.jump));
});

document.getElementById("eventFilter").addEventListener("change", renderEvents);
document.getElementById("events").addEventListener("click", (event) => {
  if (!event.target.dataset.rsvp) return;
  state.eventResponses[event.target.dataset.id] = event.target.dataset.rsvp;
  saveState();
  renderEvents();
});

renderResourceFilters();
document.getElementById("resourceFilters").addEventListener("click", (event) => {
  if (!event.target.dataset.type) return;
  state.resourceType = event.target.dataset.type;
  renderResources();
});
document.getElementById("resourceSearch").addEventListener("input", renderResources);

document.getElementById("forumForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  state.forumPosts.push({
    category: data.get("category"),
    title: data.get("title"),
    message: data.get("message")
  });
  event.target.reset();
  saveState();
  renderForum();
});

document.getElementById("volunteerPrefsForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  state.volunteerPrefs = {
    skills: String(data.get("skills") || "").split(",").map((s) => s.trim()).filter(Boolean),
    availability: data.get("availability")
  };
  document.getElementById("prefsMessage").textContent = "Preferences saved. Opportunities updated.";
  saveState();
  renderVolunteer();
});

document.getElementById("notificationPrefsForm").addEventListener("submit", (event) => {
  event.preventDefault();
  document.getElementById("notificationMessage").textContent = "Notification preferences saved.";
});

locationInput.addEventListener("input", (event) => {
  detectedShakha.value = detectShakhaFromPin(event.target.value);
});

document.getElementById("geoBtn").addEventListener("click", () => {
  if (!("geolocation" in navigator)) {
    document.getElementById("regMessage").textContent = "Geolocation not available in this browser.";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    () => {
      detectedShakha.value = "Nearest Shakha (based on GPS)";
      document.getElementById("regMessage").textContent = "Location detected. Confirm and continue.";
    },
    () => {
      document.getElementById("regMessage").textContent = "Unable to detect location. Enter pincode manually.";
    }
  );
});

registrationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.getElementById("regMessage").textContent = `Thank you ${data.get("name")}. Registration completed for ${data.get("shakha") || state.profile.shakha}.`;
  event.target.reset();
  registrationForm.querySelectorAll(".step").forEach((step) => step.classList.remove("active"));
  registrationForm.querySelector('[data-step="1"]').classList.add("active");
});

document.getElementById("feedbackForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  localStorage.setItem("rss_feedback", JSON.stringify({ type: data.get("type"), message: data.get("feedback"), time: new Date().toISOString() }));
  document.getElementById("feedbackMessage").textContent = "Feedback received. Thank you for your suggestion.";
  event.target.reset();
});

document.getElementById("editProfileBtn").addEventListener("click", () => {
  profileForm.name.value = state.profile.name;
  profileForm.shakha.value = state.profile.shakha;
  profileForm.role.value = state.profile.role;
  profileForm.streak.value = state.profile.streak;
  profileDialog.showModal();
});

profileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(profileForm);
  state.profile = {
    name: data.get("name"),
    shakha: data.get("shakha"),
    role: data.get("role"),
    streak: Number(data.get("streak") || 0)
  };
  saveState();
  renderHeader();
  renderShakhaInfo();
  profileDialog.close();
});

setTimeout(() => {
  loadingScreen.style.display = "none";
  dashboard.hidden = false;
}, 1200);

initRegistrationStepper();
renderHeader();
renderShakhaInfo();
renderEvents();
renderResources();
renderForum();
renderVolunteer();
renderNotifications();
