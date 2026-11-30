/* =========================================================
   LifeOS AI — Next-Gen Personal Productivity Workspace
   Pure HTML5 + CSS3 + Vanilla JavaScript (Beginner-Friendly)
   All user data is stored locally in browser localStorage.
   ========================================================= */

// ---------------------------------------------------------
// 1. HELPER FUNCTIONS & LOCALSTORAGE UTILITIES
// ---------------------------------------------------------
function $(id) {
  return document.getElementById(id);
}

// Returns today's date in YYYY-MM-DD format
function today() {
  return new Date().toLocaleDateString("en-CA");
}

// Shifts a YYYY-MM-DD date string by "daysOffset" days
function shiftDate(baseDateStr, daysOffset) {
  var parts = baseDateStr.split("-");
  var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  d.setDate(d.getDate() + daysOffset);
  return d.toLocaleDateString("en-CA");
}

// Escapes HTML special characters to keep innerHTML safe from XSS
function esc(text) {
  return String(text == null ? "" : text).replace(/[&<>"']/g, function (ch) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
  });
}

// Reads and parses JSON from localStorage with a safe fallback
function load(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}

// Saves any value as JSON into localStorage
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Shows a temporary toast notification in the top-right corner
function showToast(message) {
  var box = $("toastBox");
  if (!box) return;
  var el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  box.appendChild(el);
  setTimeout(function () {
    if (el.parentNode) el.parentNode.removeChild(el);
  }, 3000);
}

// Formats plain/markdown-like AI responses safely into readable HTML
function formatAIText(text) {
  var safe = esc(text);
  safe = safe.replace(/^###\s+(.+)$/gm, "<strong>$1</strong>");
  safe = safe.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  safe = safe.replace(/`([^`]+)`/g, "<code>$1</code>");
  return safe;
}

// Soft synthesized chime when Pomodoro finishes (no external audio needed)
function playSoftChime() {
  try {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    var ctx = new AudioCtx();
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch (err) {
    // Ignore if audio playback is blocked
  }
}

// ---------------------------------------------------------
// 2. DEMO DATA, THEME & ACCENT MANAGEMENT
// ---------------------------------------------------------
function initDemo(force) {
  if (!force && localStorage.getItem("lifeos_ready") === "1") return;

  var t = today();
  var yesterday = shiftDate(t, -1);
  var twoDaysAgo = shiftDate(t, -2);
  var tomorrow = shiftDate(t, 1);
  var nextWeek = shiftDate(t, 5);

  save("lifeos_user", { name: "Shaurya", email: "shaurya@example.com" });

  save("lifeos_tasks", [
    { id: 101, title: "Finish Web Dev Mini-Project", category: "Study", priority: "High", due: t, done: false },
    { id: 102, title: "Practice DSA Array Problems", category: "Study", priority: "High", due: tomorrow, done: false },
    { id: 103, title: "Prepare Project Presentation", category: "Work", priority: "Medium", due: nextWeek, done: false },
    { id: 104, title: "Read JavaScript Notes", category: "Study", priority: "Low", due: yesterday, done: true },
    { id: 105, title: "Clean Desk & Organize Files", category: "Personal", priority: "Low", due: t, done: true }
  ]);

  save("lifeos_goals", [
    {
      id: 201,
      title: "Build Full Portfolio & Projects",
      type: "Professional",
      date: shiftDate(t, 14),
      milestones: [
        { id: 1, text: "Design glassmorphism UI layout", done: true },
        { id: 2, text: "Connect Gemini AI & Scanner", done: true },
        { id: 3, text: "Deploy live on GitHub Pages", done: false },
        { id: 4, text: "Add project screenshots", done: false }
      ]
    },
    {
      id: 202,
      title: "Stay Consistent with Daily Coding",
      type: "Personal",
      date: shiftDate(t, 20),
      milestones: [
        { id: 1, text: "Solve 15 array problems", done: true },
        { id: 2, text: "Build 3 mini web apps", done: false },
        { id: 3, text: "Review JavaScript DOM concepts", done: false }
      ]
    }
  ]);

  save("lifeos_habits", [
    { id: 301, name: "Code 1 Hour", frequency: "Daily", history: [twoDaysAgo, yesterday, t] },
    { id: 302, name: "Morning Walk 20 Min", frequency: "Daily", history: [yesterday, t] },
    { id: 303, name: "Revise Class Notes", frequency: "Daily", history: [twoDaysAgo, yesterday] }
  ]);

  save("lifeos_transactions", [
    { id: 401, type: "income", name: "Monthly Allowance", cat: "Salary", amount: 6000, date: twoDaysAgo },
    { id: 402, type: "expense", name: "Canteen Lunch & Coffee", cat: "Food", amount: 850, date: yesterday },
    { id: 403, type: "expense", name: "Metro & Bus Pass", cat: "Travel", amount: 450, date: yesterday },
    { id: 404, type: "expense", name: "Reference Books & Prints", cat: "Study", amount: 620, date: t },
    { id: 405, type: "expense", name: "Mobile Recharge", cat: "Bills", amount: 299, date: t }
  ]);

  save("lifeos_budget", 3500);
  save("lifeos_ai_chat", []);
  save("lifeos_pomo_sessions", 1);
  localStorage.setItem("lifeos_ready", "1");
}

function setTheme(themeName) {
  var theme = themeName === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("lifeos_theme", theme);

  var btn = $("themeToggleBtn");
  if (btn) btn.textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";

  if ($("sec-analytics") && $("sec-analytics").style.display === "block") {
    renderAnalytics();
  }
}

function toggleTheme() {
  var current = document.documentElement.getAttribute("data-theme") || "dark";
  setTheme(current === "dark" ? "light" : "dark");
}

function setAccent(accentName) {
  var allowed = ["indigo", "emerald", "cyan", "rose"];
  var accent = allowed.indexOf(accentName) !== -1 ? accentName : "indigo";
  document.documentElement.setAttribute("data-accent", accent);
  localStorage.setItem("lifeos_accent", accent);
  showToast("Accent updated to " + accent);
}

// ---------------------------------------------------------
// 3. NAVIGATION, AUTH, USER CARD & COMMAND PALETTE
// ---------------------------------------------------------
var SECTION_TITLES = {
  dashboard: "Dashboard",
  tasks: "Smart Task Manager",
  goals: "Goal Management",
  habits: "Habit Tracker",
  finance: "Finance Manager (₹)",
  scanner: "Smart AI Scanner",
  ai: "AI Life Assistant",
  analytics: "Analytics",
  settings: "Settings"
};

function updateSidebarUserCard() {
  var user = load("lifeos_user", { name: "Student", email: "Local Workspace" });
  var name = user.name || "Student";
  if ($("sidebarUser")) $("sidebarUser").textContent = name;
  if ($("sidebarEmail")) $("sidebarEmail").textContent = user.email || "Local Workspace";
  if ($("userAvatar")) $("userAvatar").textContent = name.charAt(0).toUpperCase();
}

function openAuthModal() {
  var user = load("lifeos_user", { name: "", email: "" });
  if ($("userNameInput")) $("userNameInput").value = user.name || "";
  if ($("userEmailInput")) $("userEmailInput").value = user.email || "";
  $("authModal").style.display = "flex";
}

function closeAuthModal() {
  $("authModal").style.display = "none";
}

function demoLogin() {
  initDemo(false);
  localStorage.setItem("lifeos_in", "1");
  closeAuthModal();
  launchAppShell();
  showToast("Logged into Demo Workspace!");
}

function logout() {
  stopCamera();
  localStorage.setItem("lifeos_in", "0");
  $("appPage").style.display = "none";
  $("landingPage").style.display = "block";
}

function launchAppShell() {
  $("landingPage").style.display = "none";
  $("appPage").style.display = "flex";
  updateSidebarUserCard();
  showSection("dashboard");
}

function toggleMobileSidebar(open) {
  var sb = $("sidebar");
  var bd = $("sidebarBackdrop");
  if (!sb || !bd) return;
  if (open) {
    sb.classList.add("open");
    bd.classList.add("open");
  } else {
    sb.classList.remove("open");
    bd.classList.remove("open");
  }
}

function showSection(name) {
  if (!SECTION_TITLES[name]) name = "dashboard";
  if (name !== "scanner") stopCamera();

  Object.keys(SECTION_TITLES).forEach(function (sec) {
    var el = $("sec-" + sec);
    var link = $("link-" + sec);
    var mnav = $("mnav-" + sec);
    if (el) el.style.display = sec === name ? "block" : "none";
    if (link) link.className = sec === name ? "active" : "";
    if (mnav) mnav.className = sec === name ? "active" : "";
  });

  if ($("pageTitle")) $("pageTitle").textContent = SECTION_TITLES[name];
  toggleMobileSidebar(false);

  if (name === "dashboard") renderDashboard();
  if (name === "tasks") renderTasks();
  if (name === "goals") renderGoals();
  if (name === "habits") renderHabits();
  if (name === "finance") renderFinance();
  if (name === "ai") renderAI();
  if (name === "analytics") renderAnalytics();
  if (name === "settings") renderSettings();
}

function updateLiveClock() {
  var now = new Date();
  var clock = $("liveClock");
  var dashDate = $("dashDate");
  if (clock) {
    clock.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  if (dashDate) {
    dashDate.textContent = now.toLocaleDateString(undefined, {
      weekday: "long", year: "numeric", month: "long", day: "numeric"
    }) + " • " + now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }
}

// Command Palette (Ctrl+K / Cmd+K Quick Launcher)
var cmdMatches = [];
var cmdSelectedIdx = 0;

function openCmdPalette() {
  $("cmdModal").style.display = "flex";
  $("cmdSearchInput").value = "";
  cmdSelectedIdx = 0;
  renderCmdResults();
  setTimeout(function () { $("cmdSearchInput").focus(); }, 20);
}

function closeCmdPalette() {
  $("cmdModal").style.display = "none";
}

function renderCmdResults() {
  var q = ($("cmdSearchInput").value || "").trim().toLowerCase();
  var actions = [
    { label: "📊 Open Dashboard", tag: "Page", fn: function () { showSection("dashboard"); } },
    { label: "✅ Open Smart Tasks", tag: "Page", fn: function () { showSection("tasks"); } },
    { label: "🎯 Open Goal Management", tag: "Page", fn: function () { showSection("goals"); } },
    { label: "🔥 Open Habit Tracker", tag: "Page", fn: function () { showSection("habits"); } },
    { label: "💰 Open Finance (₹)", tag: "Page", fn: function () { showSection("finance"); } },
    { label: "📷 Open Smart AI Scanner", tag: "Page", fn: function () { showSection("scanner"); } },
    { label: "✨ Open AI Assistant", tag: "Page", fn: function () { showSection("ai"); } },
    { label: "📈 Open Analytics Charts", tag: "Page", fn: function () { showSection("analytics"); } },
    { label: "⚙️ Open Settings & API Key", tag: "Page", fn: function () { showSection("settings"); } },
    { label: "🌓 Toggle Light / Dark Theme", tag: "Action", fn: function () { toggleTheme(); } },
    { label: "📥 Export JSON Backup", tag: "Action", fn: function () { exportAllData(); } }
  ];

  cmdMatches = actions.filter(function (a) {
    return !q || a.label.toLowerCase().indexOf(q) !== -1;
  });

  if (q) {
    cmdMatches.push({
      label: '✨ Ask LifeOS AI: "' + $("cmdSearchInput").value.trim() + '"',
      tag: "Gemini",
      fn: function () {
        var prompt = $("cmdSearchInput").value.trim();
        showSection("ai");
        askAI(prompt);
      }
    });
  }

  if (cmdSelectedIdx >= cmdMatches.length) cmdSelectedIdx = 0;

  $("cmdResults").innerHTML = cmdMatches.map(function (item, idx) {
    return '<button type="button" class="cmd-item ' + (idx === cmdSelectedIdx ? "selected" : "") +
      '" onclick="runCmdAction(' + idx + ')">' +
      "<span>" + esc(item.label) + "</span>" +
      "<kbd>" + esc(item.tag) + "</kbd>" +
      "</button>";
  }).join("");
}

function runCmdAction(index) {
  var item = cmdMatches[index];
  closeCmdPalette();
  if (item && typeof item.fn === "function") item.fn();
}

function handleCmdKey(event) {
  if (event.key === "Escape") {
    closeCmdPalette();
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    if (cmdMatches.length) cmdSelectedIdx = (cmdSelectedIdx + 1) % cmdMatches.length;
    renderCmdResults();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    if (cmdMatches.length) cmdSelectedIdx = (cmdSelectedIdx - 1 + cmdMatches.length) % cmdMatches.length;
    renderCmdResults();
  } else if (event.key === "Enter") {
    event.preventDefault();
    runCmdAction(cmdSelectedIdx);
  }
}

// ---------------------------------------------------------
// 4. MODULE 1: PERSONAL DASHBOARD & SVG POMODORO TIMER
// ---------------------------------------------------------
var POMO_CIRCUMFERENCE = 364.42; // 2 * PI * 58
var pomoMode = "focus";
var pomoTotalSeconds = 25 * 60;
var pomoSeconds = 25 * 60;
var pomoInterval = null;

function formatPomoTime(totalSec) {
  var mins = Math.floor(totalSec / 60);
  var secs = totalSec % 60;
  return (mins < 10 ? "0" : "") + mins + ":" + (secs < 10 ? "0" : "") + secs;
}

function updatePomoUI() {
  if ($("pomoDisplay")) $("pomoDisplay").textContent = formatPomoTime(pomoSeconds);
  if ($("pomoSessions")) $("pomoSessions").textContent = String(load("lifeos_pomo_sessions", 0));
  if ($("pomoFocusBtn")) $("pomoFocusBtn").className = "seg-btn " + (pomoMode === "focus" ? "active" : "");
  if ($("pomoBreakBtn")) $("pomoBreakBtn").className = "seg-btn " + (pomoMode === "break" ? "active" : "");
  if ($("pomoStateLabel")) $("pomoStateLabel").textContent = pomoMode === "focus" ? "FOCUS SESSION" : "BREAK TIME";

  var ring = $("pomoRingProgress");
  if (ring && pomoTotalSeconds > 0) {
    var fraction = pomoSeconds / pomoTotalSeconds;
    ring.style.strokeDashoffset = String(POMO_CIRCUMFERENCE * (1 - fraction));
  }
}

function setPomoMode(mode) {
  pausePomodoro();
  pomoMode = mode === "break" ? "break" : "focus";
  pomoTotalSeconds = pomoMode === "break" ? 5 * 60 : 25 * 60;
  pomoSeconds = pomoTotalSeconds;
  updatePomoUI();
}

function startPomodoro() {
  if (pomoInterval) return;
  pomoInterval = setInterval(function () {
    if (pomoSeconds > 0) {
      pomoSeconds--;
      updatePomoUI();
      return;
    }
    pausePomodoro();
    playSoftChime();
    if (pomoMode === "focus") {
      var sessions = Number(load("lifeos_pomo_sessions", 0)) + 1;
      save("lifeos_pomo_sessions", sessions);
      showToast("Focus session complete! Take a 5-minute break.");
      setPomoMode("break");
    } else {
      showToast("Break finished! Ready for the next session.");
      setPomoMode("focus");
    }
  }, 1000);
}

function pausePomodoro() {
  if (pomoInterval) {
    clearInterval(pomoInterval);
    pomoInterval = null;
  }
}

function resetPomodoro() {
  setPomoMode(pomoMode);
}

function renderDashboard() {
  var user = load("lifeos_user", { name: "Student" });
  var tasks = load("lifeos_tasks", []);
  var goals = load("lifeos_goals", []);
  var habits = load("lifeos_habits", []);
  var fin = getFinanceTotals(load("lifeos_transactions", []), load("lifeos_budget", 0));

  var hour = new Date().getHours();
  var greet = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";
  $("welcomeText").textContent = greet + ", " + (user.name || "Student") + "!";

  var pendingTasks = tasks.filter(function (t) { return !t.done; });
  var t = today();
  var habitsDoneToday = habits.filter(function (h) {
    return Array.isArray(h.history) && h.history.indexOf(t) !== -1;
  }).length;
  var habitPct = habits.length ? Math.round((habitsDoneToday / habits.length) * 100) : 0;

  $("dTasks").textContent = String(pendingTasks.length);
  $("dHabitPct").textContent = habitPct + "%";
  $("dBalance").textContent = "₹" + fin.balance;
  $("dGoals").textContent = String(goals.length);

  var upcoming = [];
  pendingTasks.forEach(function (task) {
    upcoming.push({ label: task.title, kind: "Task", date: task.due || t, meta: task.priority || "Medium" });
  });
  goals.forEach(function (goal) {
    var pct = getGoalProgress(goal);
    if (pct < 100) {
      upcoming.push({ label: goal.title, kind: "Goal", date: goal.date || t, meta: pct + "%" });
    }
  });
  upcoming.sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });

  $("dashDeadlines").innerHTML = upcoming.slice(0, 5).map(function (item) {
    return "<li>" +
      '<div><b>' + esc(item.label) + '</b> <span class="badge">' + esc(item.kind) + "</span></div>" +
      '<span class="muted">' + esc(item.date) + " • " + esc(item.meta) + "</span>" +
      "</li>";
  }).join("") || "<li class='muted'>No upcoming deadlines! You are all caught up.</li>";

  updateLiveClock();
  updatePomoUI();
}

// ---------------------------------------------------------
// 5. MODULE 2: SMART TASK MANAGER + VOICE INPUT
// ---------------------------------------------------------
function setTaskStatusFilter(status, btnEl) {
  $("tFilter").value = status;
  var pills = $("taskFilterPills");
  if (pills) {
    var buttons = pills.querySelectorAll(".seg-btn");
    for (var i = 0; i < buttons.length; i++) buttons[i].classList.remove("active");
  }
  if (btnEl) btnEl.classList.add("active");
  renderTasks();
}

function renderTasks() {
  var statusFilter = $("tFilter").value;
  var catFilter = $("tCatFilter").value;
  var search = ($("tSearch").value || "").trim().toLowerCase();

  var list = load("lifeos_tasks", []).filter(function (t) {
    var statusOk = statusFilter === "pending" ? !t.done : statusFilter === "done" ? t.done : true;
    var catOk = catFilter === "all" ? true : (t.category || "Personal") === catFilter;
    var searchOk = !search || String(t.title).toLowerCase().indexOf(search) !== -1;
    return statusOk && catOk && searchOk;
  });

  $("taskBody").innerHTML = list.map(function (t) {
    var pClass = t.priority === "High" ? "badge-high" : t.priority === "Low" ? "badge-low" : "badge-med";
    return "<tr>" +
      '<td><input type="checkbox" style="width:auto;margin:0;accent-color:var(--accent);" ' + (t.done ? "checked" : "") + ' onchange="toggleTask(' + t.id + ')"></td>' +
      '<td class="' + (t.done ? "done-text" : "") + '"><b>' + esc(t.title) + "</b></td>" +
      '<td><span class="badge">' + esc(t.category || "Personal") + "</span></td>" +
      '<td><span class="badge ' + pClass + '">' + esc(t.priority || "Medium") + "</span></td>" +
      '<td class="muted">' + esc(t.due) + "</td>" +
      '<td><div class="quick-actions"><button class="btn btn-glass btn-sm" onclick="editTask(' + t.id + ')">Edit</button>' +
      '<button class="btn btn-red" onclick="deleteTask(' + t.id + ')">Delete</button></div></td>' +
      "</tr>";
  }).join("") || '<tr><td colspan="6" class="muted">No matching tasks found.</td></tr>';
}

function toggleTask(id) {
  var list = load("lifeos_tasks", []);
  list.forEach(function (t) { if (t.id === id) t.done = !t.done; });
  save("lifeos_tasks", list);
  renderTasks();
}

function editTask(id) {
  var task = load("lifeos_tasks", []).filter(function (t) { return t.id === id; })[0];
  if (!task) return;
  $("tEditId").value = String(task.id);
  $("tTitle").value = task.title;
  $("tCategory").value = task.category || "Personal";
  $("tPriority").value = task.priority || "Medium";
  $("tDate").value = task.due || today();
  $("tSubmitBtn").textContent = "Update Task";
  $("tCancelEdit").style.display = "inline-flex";
  $("tTitle").focus();
}

function cancelTaskEdit() {
  $("tEditId").value = "";
  $("tTitle").value = "";
  $("tSubmitBtn").textContent = "Add Task";
  $("tCancelEdit").style.display = "none";
}

function deleteTask(id) {
  var list = load("lifeos_tasks", []).filter(function (t) { return t.id !== id; });
  save("lifeos_tasks", list);
  if ($("tEditId").value === String(id)) cancelTaskEdit();
  renderTasks();
  showToast("Task deleted");
}

function startVoiceTask() {
  var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    showToast("Voice input is not supported in this browser. Try Chrome or Edge.");
    return;
  }

  var btn = $("voiceTaskBtn");
  var recognition = new SpeechRec();
  recognition.lang = "en-IN";
  recognition.interimResults = false;
  btn.classList.add("listening");
  btn.textContent = "🎙 Listening...";

  recognition.onresult = function (event) {
    var spokenText = event.results[0][0].transcript.trim();
    if (spokenText) {
      $("tTitle").value = spokenText;
      showToast('Heard: "' + spokenText + '" — click Add Task to save');
    }
  };
  recognition.onerror = function () {
    showToast("Could not capture voice. Check microphone permission.");
  };
  recognition.onend = function () {
    btn.classList.remove("listening");
    btn.textContent = "🎤 Voice-to-Task";
  };
  recognition.start();
}

// ---------------------------------------------------------
// 6. MODULE 3: GOAL MANAGEMENT (WITH MILESTONES)
// ---------------------------------------------------------
function getGoalProgress(goal) {
  var ms = Array.isArray(goal.milestones) ? goal.milestones : [];
  if (ms.length === 0) return Number(goal.progress) || 0;
  var doneCount = ms.filter(function (m) { return m.done; }).length;
  return Math.round((doneCount / ms.length) * 100);
}

function renderGoals() {
  var goals = load("lifeos_goals", []);
  $("goalList").innerHTML = goals.map(function (g) {
    var pct = getGoalProgress(g);
    var ms = Array.isArray(g.milestones) ? g.milestones : [];
    var msHtml = ms.map(function (m) {
      return "<li>" +
        '<label><input type="checkbox" ' + (m.done ? "checked" : "") + ' onchange="toggleMilestone(' + g.id + "," + m.id + ')">' +
        '<span class="' + (m.done ? "done-text" : "") + '">' + esc(m.text) + "</span></label>" +
        '<button type="button" class="btn btn-glass btn-sm" onclick="deleteMilestone(' + g.id + "," + m.id + ')">✕</button>' +
        "</li>";
    }).join("") || "<li class='muted'>No milestones yet. Add one below!</li>";

    return '<div class="glass-card">' +
      '<div class="card-head">' +
      "<h3>" + esc(g.title) + "</h3>" +
      '<span class="badge">' + esc(g.type || "Personal") + "</span>" +
      "</div>" +
      '<p class="muted">Target: ' + esc(g.date) + " • <b>" + pct + "% Complete</b></p>" +
      '<div class="bar-bg"><div class="bar-fill" style="width:' + pct + '%;"></div></div>' +
      '<ul class="milestone-list">' + msHtml + "</ul>" +
      '<div class="row" style="margin-top:10px;">' +
      '<input type="text" id="msInput-' + g.id + '" placeholder="Add milestone..." onkeydown="if(event.key===\'Enter\'){event.preventDefault();addMilestone(' + g.id + ');}">' +
      '<button type="button" class="btn btn-primary btn-sm" onclick="addMilestone(' + g.id + ')">+ Step</button>' +
      '<button type="button" class="btn btn-red" onclick="deleteGoal(' + g.id + ')">Delete</button>' +
      "</div>" +
      "</div>";
  }).join("") || '<div class="glass-card muted">No goals created yet. Add your first goal above!</div>';
}

function addMilestone(goalId) {
  var input = $("msInput-" + goalId);
  var text = input ? input.value.trim() : "";
  if (!text) return;

  var goals = load("lifeos_goals", []);
  goals.forEach(function (g) {
    if (g.id === goalId) {
      if (!Array.isArray(g.milestones)) g.milestones = [];
      g.milestones.push({ id: Date.now(), text: text, done: false });
    }
  });
  save("lifeos_goals", goals);
  renderGoals();
}

function toggleMilestone(goalId, msId) {
  var goals = load("lifeos_goals", []);
  goals.forEach(function (g) {
    if (g.id === goalId && Array.isArray(g.milestones)) {
      g.milestones.forEach(function (m) {
        if (m.id === msId) m.done = !m.done;
      });
    }
  });
  save("lifeos_goals", goals);
  renderGoals();
}

function deleteMilestone(goalId, msId) {
  var goals = load("lifeos_goals", []);
  goals.forEach(function (g) {
    if (g.id === goalId && Array.isArray(g.milestones)) {
      g.milestones = g.milestones.filter(function (m) { return m.id !== msId; });
    }
  });
  save("lifeos_goals", goals);
  renderGoals();
}

function deleteGoal(goalId) {
  var goals = load("lifeos_goals", []).filter(function (g) { return g.id !== goalId; });
  save("lifeos_goals", goals);
  renderGoals();
  showToast("Goal removed");
}

// ---------------------------------------------------------
// 7. MODULE 4: HABIT TRACKER (STREAKS + 7-DAY TRACKER)
// ---------------------------------------------------------
function calculateHabitStreak(history, referenceDate) {
  if (!Array.isArray(history) || history.length === 0) return 0;
  var set = {};
  history.forEach(function (d) { set[d] = true; });

  var cursor = set[referenceDate] ? referenceDate : shiftDate(referenceDate, -1);
  var streak = 0;
  while (set[cursor]) {
    streak++;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}

function getLast7Days() {
  var t = today();
  var days = [];
  for (var i = 6; i >= 0; i--) {
    var dStr = shiftDate(t, -i);
    var parts = dStr.split("-");
    var dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    days.push({
      date: dStr,
      label: dt.toLocaleDateString(undefined, { weekday: "short" })
    });
  }
  return days;
}

function renderHabits() {
  var t = today();
  var days = getLast7Days();
  var habits = load("lifeos_habits", []);

  $("habitList").innerHTML = habits.map(function (h) {
    var history = Array.isArray(h.history) ? h.history : [];
    var doneToday = history.indexOf(t) !== -1;
    var streak = calculateHabitStreak(history, t);

    var stripHtml = days.map(function (d) {
      var isDone = history.indexOf(d.date) !== -1;
      return '<button type="button" class="day-pill ' + (isDone ? "done" : "") + '" onclick="toggleHabitDate(' + h.id + ",'" + d.date + '\')" title="' + d.date + '">' +
        esc(d.label) + "<br>" + (isDone ? "✓" : "·") + "</button>";
    }).join("");

    return '<div class="glass-card">' +
      '<div class="card-head">' +
      "<h3>" + esc(h.name) + "</h3>" +
      '<span class="badge">' + esc(h.frequency || "Daily") + "</span>" +
      "</div>" +
      "<p>Current Streak: <b>🔥 " + streak + " day(s)</b></p>" +
      '<div class="week-strip">' + stripHtml + "</div>" +
      '<div class="quick-actions">' +
      '<button type="button" class="btn ' + (doneToday ? "btn-glass" : "btn-primary") + '" onclick="toggleHabitDate(' + h.id + ",'" + t + '\')">' + (doneToday ? "✓ Completed Today" : "Mark Done Today") + "</button>" +
      '<button type="button" class="btn btn-red" onclick="deleteHabit(' + h.id + ')">Delete</button>' +
      "</div>" +
      "</div>";
  }).join("") || '<div class="glass-card muted">No habits yet. Start building a daily streak!</div>';
}

function toggleHabitDate(habitId, dateStr) {
  var habits = load("lifeos_habits", []);
  habits.forEach(function (h) {
    if (h.id !== habitId) return;
    if (!Array.isArray(h.history)) h.history = [];
    var idx = h.history.indexOf(dateStr);
    if (idx === -1) h.history.push(dateStr);
    else h.history.splice(idx, 1);
  });
  save("lifeos_habits", habits);
  renderHabits();
}

function deleteHabit(habitId) {
  var habits = load("lifeos_habits", []).filter(function (h) { return h.id !== habitId; });
  save("lifeos_habits", habits);
  renderHabits();
  showToast("Habit deleted");
}

// ---------------------------------------------------------
// 8. MODULE 5: FINANCE MANAGER (₹ INR)
// ---------------------------------------------------------
function getFinanceTotals(list, budget) {
  var income = 0;
  var expense = 0;
  var cats = {};
  var topCat = "None";
  var topAmt = 0;

  (list || []).forEach(function (tx) {
    var amt = Number(tx.amount) || 0;
    if (tx.type === "income") {
      income += amt;
    } else {
      expense += amt;
      var c = tx.cat || "Other";
      cats[c] = (cats[c] || 0) + amt;
    }
  });

  Object.keys(cats).forEach(function (c) {
    if (cats[c] > topAmt) {
      topAmt = cats[c];
      topCat = c;
    }
  });

  return {
    income: income,
    expense: expense,
    balance: income - expense,
    budget: Number(budget) || 0,
    cats: cats,
    topCat: topCat,
    topAmt: topAmt
  };
}

function renderFinance() {
  var list = load("lifeos_transactions", []);
  var fin = getFinanceTotals(list, load("lifeos_budget", 0));

  $("fIncome").textContent = "₹" + fin.income;
  $("fExpense").textContent = "₹" + fin.expense;
  $("fBalance").textContent = "₹" + fin.balance;
  $("fTopCat").textContent = fin.topCat === "None" ? "None" : fin.topCat + " (₹" + fin.topAmt + ")";
  $("bInput").value = String(fin.budget);

  var pctBudget = fin.budget > 0 ? Math.min(100, Math.round((fin.expense / fin.budget) * 100)) : 0;
  $("budgetBarFill").style.width = pctBudget + "%";
  $("budgetBarFill").style.background = fin.budget > 0 && fin.expense > fin.budget
    ? "var(--red)"
    : "linear-gradient(90deg, var(--accent), var(--accent-2))";

  var remainingBudget = fin.budget - fin.expense;
  $("budgetText").textContent = "Monthly Budget: ₹" + fin.budget + " • Spent: ₹" + fin.expense +
    (fin.budget > 0 ? " • Remaining Budget: ₹" + remainingBudget : "");
  $("budgetAlert").style.display = fin.budget > 0 && fin.expense > fin.budget ? "block" : "none";

  $("catBars").innerHTML = Object.keys(fin.cats).map(function (c) {
    var pct = fin.expense ? Math.round((fin.cats[c] / fin.expense) * 100) : 0;
    var isTop = c === fin.topCat;
    return '<div style="margin-bottom:12px;">' +
      "<p>" + esc(c) + ": <b>₹" + fin.cats[c] + "</b> (" + pct + "%)" +
      (isTop ? ' <span class="badge badge-high">🔥 Highest Spend</span>' : "") + "</p>" +
      '<div class="bar-bg"><div class="bar-fill" style="width:' + pct + '%;' + (isTop ? "background:var(--red);" : "") + '"></div></div>' +
      "</div>";
  }).join("") || '<p class="muted">No expenses logged yet.</p>';

  $("txBody").innerHTML = list.slice().reverse().map(function (tx) {
    var sign = tx.type === "income" ? "+" : "-";
    return "<tr>" +
      "<td><b>" + esc(tx.name) + "</b></td>" +
      '<td><span class="badge">' + esc(tx.cat) + "</span></td>" +
      "<td>" + esc(tx.type) + "</td>" +
      '<td class="' + (tx.type === "income" ? "text-green" : "text-red") + '"><b>' + sign + "₹" + tx.amount + "</b></td>" +
      '<td><button class="btn btn-red" onclick="deleteTx(' + tx.id + ')">Delete</button></td>' +
      "</tr>";
  }).join("") || '<tr><td colspan="5" class="muted">No transactions yet.</td></tr>';
}

function deleteTx(id) {
  var list = load("lifeos_transactions", []).filter(function (tx) { return tx.id !== id; });
  save("lifeos_transactions", list);
  renderFinance();
  showToast("Transaction deleted");
}

// ---------------------------------------------------------
// 9. MODULE 6: SMART AI SCANNER (GEMINI VISION + FALLBACK)
// ---------------------------------------------------------
var scannerMode = "bill";
var scanImageDataUrl = "";
var cameraStream = null;
var scannedTasksDraft = [];

function setScannerMode(mode) {
  scannerMode = mode === "notes" ? "notes" : "bill";
  $("scanModeBill").className = "seg-btn " + (scannerMode === "bill" ? "active" : "");
  $("scanModeNotes").className = "seg-btn " + (scannerMode === "notes" ? "active" : "");
  $("scanModeDesc").textContent = scannerMode === "bill"
    ? "Upload a bill or capture a photo to extract ₹ amount, merchant, and category into Finance."
    : "Upload handwritten notes or a printed list to turn items directly into Tasks.";
  $("scanResultBox").style.display = "none";
}

function loadScanImageFile(file) {
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function (e) {
    scanImageDataUrl = e.target.result;
    $("scanPreviewImg").src = scanImageDataUrl;
    $("scanPreviewImg").style.display = "block";
    stopCamera();
  };
  reader.readAsDataURL(file);
}

function handleScanFile(event) {
  var file = event.target.files && event.target.files[0];
  loadScanImageFile(file);
}

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast("Camera requires HTTPS or localhost. Use Upload Image instead.");
    return;
  }
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    $("scanVideo").srcObject = cameraStream;
    $("scanVideo").style.display = "block";
    $("captureBtn").style.display = "inline-flex";
    $("stopCamBtn").style.display = "inline-flex";
    $("scanPreviewImg").style.display = "none";
  } catch (err) {
    showToast("Unable to access camera. Please use Upload Image.");
  }
}

function captureCamera() {
  var video = $("scanVideo");
  var canvas = $("scanCanvas");
  if (!video.videoWidth) return;
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);
  scanImageDataUrl = canvas.toDataURL("image/jpeg", 0.85);
  $("scanPreviewImg").src = scanImageDataUrl;
  $("scanPreviewImg").style.display = "block";
  stopCamera();
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(function (track) { track.stop(); });
    cameraStream = null;
  }
  if ($("scanVideo")) $("scanVideo").style.display = "none";
  if ($("captureBtn")) $("captureBtn").style.display = "none";
  if ($("stopCamBtn")) $("stopCamBtn").style.display = "none";
}

function parseJsonFromGemini(rawText) {
  var cleaned = String(rawText || "").replace(/```json/gi, "").replace(/```/g, "").trim();
  return JSON.parse(cleaned);
}

async function runGeminiScan(forceDemo) {
  var apiKey = (localStorage.getItem("lifeos_gemini_key") || "").trim();

  if (forceDemo || !apiKey) {
    if (!forceDemo && !apiKey) {
      showToast("No Gemini key found — showing demo scan preview.");
    }
    if (scannerMode === "bill") {
      showBillScanResult({ title: "Campus Cafe & Snacks", amount: 245, category: "Food" });
    } else {
      showNotesScanResult([
        { title: "Revise DBMS Normalization Notes", priority: "High", category: "Study" },
        { title: "Submit Web Dev Project Report", priority: "Medium", category: "Study" },
        { title: "Buy Lab Practical Notebook", priority: "Low", category: "Personal" }
      ]);
    }
    return;
  }

  if (!scanImageDataUrl) {
    showToast("Please upload or capture an image first (or click Run Demo Scan).");
    return;
  }

  var btn = $("runScanBtn");
  btn.disabled = true;
  btn.textContent = "⏳ Scanning with Gemini...";
  if ($("scanBeamOverlay")) $("scanBeamOverlay").style.display = "block";

  try {
    var split = scanImageDataUrl.split(",");
    var mimeMatch = split[0].match(/data:(.*?);/);
    var mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
    var base64Data = split[1];

    var prompt = scannerMode === "bill"
      ? 'Analyze this receipt/bill image. Return ONLY valid JSON with keys: {"title": "merchant or item name", "amount": number_in_inr, "category": "Food|Travel|Bills|Shopping|Study|Other"}.'
      : 'Read the handwritten notes or to-do list in this image. Return ONLY valid JSON: {"tasks": [{"title": "task description", "priority": "High|Medium|Low", "category": "Study|Work|Personal"}]}.';

    var replyText = await callGeminiAPI(prompt, base64Data, mimeType);
    var parsed = parseJsonFromGemini(replyText);

    if (scannerMode === "bill") {
      showBillScanResult({
        title: parsed.title || "Scanned Expense",
        amount: Number(parsed.amount) || 0,
        category: parsed.category || "Other"
      });
    } else {
      showNotesScanResult(Array.isArray(parsed.tasks) ? parsed.tasks : []);
    }
    showToast("Gemini scan complete!");
  } catch (err) {
    showToast("Scan error: " + (err.message || "Could not parse image"));
  } finally {
    btn.disabled = false;
    btn.textContent = "✨ Scan with Gemini Vision";
    if ($("scanBeamOverlay")) $("scanBeamOverlay").style.display = "none";
  }
}

function showBillScanResult(data) {
  $("scanResultBox").style.display = "block";
  $("scanResultTitle").textContent = "Extracted Bill / Receipt Details";
  var cats = ["Food", "Travel", "Bills", "Shopping", "Study", "Other"];
  var opts = cats.map(function (c) {
    return '<option value="' + c + '"' + (data.category === c ? " selected" : "") + ">" + c + "</option>";
  }).join("");

  $("scanResultContent").innerHTML =
    '<div class="form-grid">' +
    '<input type="text" id="scannedBillTitle" value="' + esc(data.title) + '" placeholder="Merchant / Item">' +
    '<input type="number" id="scannedBillAmt" value="' + esc(data.amount) + '" min="1" step="0.01" placeholder="Amount ₹">' +
    '<select id="scannedBillCat">' + opts + "</select>" +
    '<button type="button" class="btn btn-primary" onclick="saveScannedBill()">💰 Add to Finance</button>' +
    "</div>";
}

function saveScannedBill() {
  var title = $("scannedBillTitle").value.trim();
  var amt = Number($("scannedBillAmt").value);
  var cat = $("scannedBillCat").value;
  if (!title || isNaN(amt) || amt <= 0) {
    showToast("Enter a valid bill title and ₹ amount.");
    return;
  }
  var list = load("lifeos_transactions", []);
  list.push({ id: Date.now(), type: "expense", name: title, cat: cat, amount: amt, date: today() });
  save("lifeos_transactions", list);
  showToast("Added ₹" + amt + " expense to Finance!");
  showSection("finance");
}

function showNotesScanResult(tasks) {
  scannedTasksDraft = tasks;
  $("scanResultBox").style.display = "block";
  $("scanResultTitle").textContent = "Extracted Tasks from Notes";

  if (!tasks.length) {
    $("scanResultContent").innerHTML = '<p class="muted">No tasks detected in the image.</p>';
    return;
  }

  $("scanResultContent").innerHTML = tasks.map(function (t, i) {
    return '<div class="row" style="margin-bottom:8px;">' +
      '<input type="checkbox" id="scanTaskCheck-' + i + '" checked style="width:auto;flex:0;accent-color:var(--accent);">' +
      '<input type="text" id="scanTaskTitle-' + i + '" value="' + esc(t.title) + '">' +
      '<span class="badge">' + esc(t.priority || "Medium") + " • " + esc(t.category || "Study") + "</span>" +
      "</div>";
  }).join("") + '<button type="button" class="btn btn-primary" style="margin-top:8px;" onclick="saveScannedTasks()">✅ Add Selected to Tasks</button>';
}

function saveScannedTasks() {
  var list = load("lifeos_tasks", []);
  var added = 0;
  scannedTasksDraft.forEach(function (t, i) {
    var cb = $("scanTaskCheck-" + i);
    var inp = $("scanTaskTitle-" + i);
    if (cb && cb.checked && inp && inp.value.trim()) {
      list.push({
        id: Date.now() + i,
        title: inp.value.trim(),
        category: t.category || "Study",
        priority: t.priority || "Medium",
        due: today(),
        done: false
      });
      added++;
    }
  });
  save("lifeos_tasks", list);
  showToast("Added " + added + " scanned task(s)!");
  showSection("tasks");
}

// ---------------------------------------------------------
// 10. MODULE 7: AI LIFE ASSISTANT (GEMINI + REAL DATA)
// ---------------------------------------------------------
function buildUserDataContext() {
  var user = load("lifeos_user", { name: "Student" });
  var tasks = load("lifeos_tasks", []);
  var goals = load("lifeos_goals", []).map(function (g) {
    return { title: g.title, type: g.type, date: g.date, progressPct: getGoalProgress(g) };
  });
  var t = today();
  var habits = load("lifeos_habits", []).map(function (h) {
    return { name: h.name, frequency: h.frequency, streak: calculateHabitStreak(h.history, t), doneToday: (h.history || []).indexOf(t) !== -1 };
  });
  var fin = getFinanceTotals(load("lifeos_transactions", []), load("lifeos_budget", 0));

  return JSON.stringify({
    user: user.name,
    today: t,
    pendingTasks: tasks.filter(function (x) { return !x.done; }),
    completedTasksCount: tasks.filter(function (x) { return x.done; }).length,
    goals: goals,
    habits: habits,
    financeINR: fin
  });
}

function getAIDataAnswer(query) {
  var q = String(query || "").toLowerCase();
  var tasks = load("lifeos_tasks", []).filter(function (t) { return !t.done; });
  var allTasks = load("lifeos_tasks", []);
  var goals = load("lifeos_goals", []);
  var habits = load("lifeos_habits", []);
  var t = today();
  var fin = getFinanceTotals(load("lifeos_transactions", []), load("lifeos_budget", 0));

  var weight = { High: 3, Medium: 2, Low: 1 };
  tasks.sort(function (a, b) { return (weight[b.priority] || 2) - (weight[a.priority] || 2); });

  if (q.indexOf("spend") !== -1 || q.indexOf("budget") !== -1 || q.indexOf("finance") !== -1 || q.indexOf("money") !== -1) {
    var status = fin.budget > 0 && fin.expense > fin.budget ? "OVER BUDGET!" : "Within budget.";
    return "💸 **Spending Analysis (INR):**\n• Income: ₹" + fin.income + " | Expense: ₹" + fin.expense + " | Balance: ₹" + fin.balance +
      "\n• Monthly Budget: ₹" + fin.budget + " (" + status + ")" +
      "\n• Highest Spending Category: **" + fin.topCat + "** (₹" + fin.topAmt + ")";
  }

  if (q.indexOf("priorit") !== -1) {
    if (!tasks.length) return "✅ All tasks are completed! Focus on your goals or habits.";
    return "⚡ **Top Priority Tasks:**\n" + tasks.slice(0, 4).map(function (item, idx) {
      return (idx + 1) + ". **" + item.title + "** [" + (item.priority || "Medium") + " • " + (item.category || "Personal") + " • due " + item.due + "]";
    }).join("\n");
  }

  if (q.indexOf("summary") !== -1 || q.indexOf("weekly") !== -1 || q.indexOf("goal") !== -1) {
    var doneCount = allTasks.filter(function (x) { return x.done; }).length;
    var goalLines = goals.map(function (g) { return "• " + g.title + ": " + getGoalProgress(g) + "%"; }).join("\n") || "• No goals set.";
    return "📊 **Productivity Summary:**\n• Tasks Completed: " + doneCount + " / " + allTasks.length +
      "\n• Active Habits: " + habits.length +
      "\n• Balance: ₹" + fin.balance + "\n**Goals Progress:**\n" + goalLines;
  }

  var doneHabits = habits.filter(function (h) { return (h.history || []).indexOf(t) !== -1; }).length;
  var topTask = tasks[0] ? ('"' + tasks[0].title + '" (' + tasks[0].priority + ", due " + tasks[0].due + ")") : "No pending tasks!";
  return "📅 **Today's Action Plan:**\n1. Top Task: **" + topTask + "**\n2. Habits Today: " + doneHabits + "/" + habits.length +
    " completed.\n3. Budget Check: Spent ₹" + fin.expense + " / ₹" + fin.budget + " (Top spend: " + fin.topCat + ").";
}

// Note: In Phase 2 (production), API calls should be routed through a backend server so the API key is not exposed in the browser.
async function callGeminiAPI(userPrompt, base64Image, mimeType) {
  var apiKey = (localStorage.getItem("lifeos_gemini_key") || "").trim();
  if (!apiKey) throw new Error("Missing Gemini API key");

  var parts = [{ text: userPrompt }];
  if (base64Image) {
    parts.push({ inlineData: { mimeType: mimeType || "image/jpeg", data: base64Image } });
  }

  var url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
  var res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey
    },
    body: JSON.stringify({ contents: [{ parts: parts }] })
  });

  var data = await res.json();
  if (!res.ok) {
    throw new Error((data.error && data.error.message) || "Gemini API error (" + res.status + ")");
  }
  return data.candidates && data.candidates[0] && data.candidates[0].content &&
    data.candidates[0].content.parts && data.candidates[0].content.parts[0]
    ? data.candidates[0].content.parts[0].text
    : "No response received from Gemini.";
}

function copyAIMessage(index) {
  var chat = load("lifeos_ai_chat", []);
  var msg = chat[index];
  if (!msg) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(msg.text).then(function () {
      showToast("Copied response to clipboard!");
    }).catch(function () {
      showToast("Unable to copy automatically.");
    });
  } else {
    showToast("Copy supported in HTTPS/modern browsers.");
  }
}

function renderAI() {
  var apiKey = (localStorage.getItem("lifeos_gemini_key") || "").trim();
  $("aiKeyStatus").textContent = apiKey ? "✅ Gemini 2.5 Flash Live" : "⚡ Offline Data Mode (Add Key in Settings)";

  var tasks = load("lifeos_tasks", []).filter(function (t) { return !t.done; });
  var goals = load("lifeos_goals", []);
  var habits = load("lifeos_habits", []);
  var fin = getFinanceTotals(load("lifeos_transactions", []), load("lifeos_budget", 0));

  if ($("aiContextChips")) {
    $("aiContextChips").innerHTML =
      '<span class="badge">' + tasks.length + " Pending Tasks</span>" +
      '<span class="badge">' + goals.length + " Active Goals</span>" +
      '<span class="badge">' + habits.length + " Habits</span>" +
      '<span class="badge">Balance ₹' + fin.balance + "</span>";
  }

  var chat = load("lifeos_ai_chat", []);
  if (!chat.length) {
    chat = [{ role: "ai", text: getAIDataAnswer("Today's Plan") }];
    save("lifeos_ai_chat", chat);
  }

  $("aiChatLog").innerHTML = chat.map(function (m, idx) {
    var copyBtn = m.role === "ai"
      ? '<div><button type="button" class="copy-msg-btn" onclick="copyAIMessage(' + idx + ')">📋 Copy</button></div>'
      : "";
    return '<div class="chat-msg ' + (m.role === "user" ? "chat-user" : "chat-ai") + '">' +
      formatAIText(m.text) + copyBtn + "</div>";
  }).join("");
  $("aiChatLog").scrollTop = $("aiChatLog").scrollHeight;
}

async function askAI(prompt) {
  var text = String(prompt || "").trim();
  if (!text) return;

  var chat = load("lifeos_ai_chat", []);
  chat.push({ role: "user", text: text });
  save("lifeos_ai_chat", chat);
  renderAI();

  var apiKey = (localStorage.getItem("lifeos_gemini_key") || "").trim();
  if (!apiKey) {
    chat.push({ role: "ai", text: getAIDataAnswer(text) });
    save("lifeos_ai_chat", chat);
    renderAI();
    return;
  }

  $("aiSendBtn").disabled = true;
  $("aiSendBtn").textContent = "Thinking...";
  try {
    var fullPrompt = "You are LifeOS AI, a concise personal productivity assistant. Currency is INR (₹). " +
      "Use the user's real data below to answer accurately and practically:\n" +
      buildUserDataContext() + "\n\nUser request: " + text;
    var reply = await callGeminiAPI(fullPrompt);
    chat.push({ role: "ai", text: reply });
  } catch (err) {
    chat.push({ role: "ai", text: "Gemini API Error (" + err.message + "). Falling back to local data:\n\n" + getAIDataAnswer(text) });
  } finally {
    $("aiSendBtn").disabled = false;
    $("aiSendBtn").textContent = "Send";
    save("lifeos_ai_chat", chat);
    renderAI();
  }
}

function clearAIChat() {
  save("lifeos_ai_chat", []);
  renderAI();
}

// ---------------------------------------------------------
// 11. MODULE 8: ANALYTICS PAGE (CHART.JS CDN)
// ---------------------------------------------------------
var chartInstances = {};

function destroyChart(id) {
  if (chartInstances[id]) {
    chartInstances[id].destroy();
    delete chartInstances[id];
  }
}

function renderAnalytics() {
  var tasks = load("lifeos_tasks", []);
  var doneTasks = tasks.filter(function (t) { return t.done; }).length;
  var taskRate = tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0;

  var fin = getFinanceTotals(load("lifeos_transactions", []), load("lifeos_budget", 0));
  var budgetRate = fin.budget > 0 ? Math.round((fin.expense / fin.budget) * 100) : 0;

  var days = getLast7Days();
  var habits = load("lifeos_habits", []);
  var totalChecks = 0;
  var habitCounts = days.map(function (d) {
    var count = habits.filter(function (h) {
      return Array.isArray(h.history) && h.history.indexOf(d.date) !== -1;
    }).length;
    totalChecks += count;
    return count;
  });
  var habitRate = habits.length ? Math.round((totalChecks / (habits.length * 7)) * 100) : 0;

  if ($("aTaskRate")) $("aTaskRate").textContent = taskRate + "%";
  if ($("aBudgetRate")) $("aBudgetRate").textContent = budgetRate + "%";
  if ($("aHabitRate")) $("aHabitRate").textContent = habitRate + "%";

  if (typeof Chart === "undefined") {
    $("chartOfflineNote").style.display = "block";
    return;
  }
  $("chartOfflineNote").style.display = "none";

  var isDark = document.documentElement.getAttribute("data-theme") === "dark";
  var textColor = isDark ? "#cbd5e1" : "#334155";
  var gridColor = isDark ? "rgba(148,163,184,0.12)" : "rgba(15,23,42,0.08)";

  // 1) Expense Breakdown Doughnut Chart
  var catLabels = Object.keys(fin.cats);
  var catValues = catLabels.map(function (c) { return fin.cats[c]; });
  if (!catLabels.length) { catLabels = ["No Expenses"]; catValues = [1]; }

  destroyChart("expenseChart");
  chartInstances.expenseChart = new Chart($("expenseChart").getContext("2d"), {
    type: "doughnut",
    data: {
      labels: catLabels,
      datasets: [{
        data: catValues,
        borderWidth: 0,
        backgroundColor: ["#6366f1", "#10b981", "#f59e0b", "#f43f5e", "#06b6d4", "#a855f7"]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "66%",
      plugins: { legend: { position: "bottom", labels: { color: textColor, padding: 14 } } }
    }
  });

  // 2) Task Completion by Category Bar Chart
  var taskCats = ["Study", "Work", "Personal"];
  var doneCounts = taskCats.map(function (c) {
    return tasks.filter(function (t) { return (t.category || "Personal") === c && t.done; }).length;
  });
  var pendingCounts = taskCats.map(function (c) {
    return tasks.filter(function (t) { return (t.category || "Personal") === c && !t.done; }).length;
  });

  destroyChart("taskChart");
  chartInstances.taskChart = new Chart($("taskChart").getContext("2d"), {
    type: "bar",
    data: {
      labels: taskCats,
      datasets: [
        { label: "Completed", data: doneCounts, backgroundColor: "#10b981", borderRadius: 6 },
        { label: "Pending", data: pendingCounts, backgroundColor: "#6366f1", borderRadius: 6 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { color: textColor }, grid: { color: gridColor } },
        y: { beginAtZero: true, ticks: { stepSize: 1, color: textColor }, grid: { color: gridColor } }
      },
      plugins: { legend: { labels: { color: textColor } } }
    }
  });

  // 3) 7-Day Habit Consistency Chart
  destroyChart("habitChart");
  chartInstances.habitChart = new Chart($("habitChart").getContext("2d"), {
    type: "bar",
    data: {
      labels: days.map(function (d) { return d.label + " (" + d.date.slice(5) + ")"; }),
      datasets: [{
        label: "Habits Completed",
        data: habitCounts,
        backgroundColor: "#f59e0b",
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { color: textColor }, grid: { color: gridColor } },
        y: { beginAtZero: true, ticks: { stepSize: 1, color: textColor }, grid: { color: gridColor } }
      },
      plugins: { legend: { labels: { color: textColor } } }
    }
  });
}

// ---------------------------------------------------------
// 12. MODULE 9: SETTINGS, API KEY & JSON EXPORT
// ---------------------------------------------------------
function renderSettings() {
  var user = load("lifeos_user", { name: "", email: "" });
  $("sName").value = user.name || "";
  $("sEmail").value = user.email || "";
  $("sApiKey").value = localStorage.getItem("lifeos_gemini_key") || "";
}

function toggleApiKeyVisibility() {
  var inp = $("sApiKey");
  inp.type = inp.type === "password" ? "text" : "password";
}

async function testGeminiKey() {
  var key = $("sApiKey").value.trim();
  if (!key) {
    showToast("Paste a Gemini API key first.");
    return;
  }
  localStorage.setItem("lifeos_gemini_key", key);
  try {
    var reply = await callGeminiAPI("Reply with strictly: Connected!");
    showToast("Gemini OK: " + reply.slice(0, 40));
  } catch (err) {
    showToast("API Key Test Failed: " + err.message);
  }
}

function clearGeminiKey() {
  localStorage.removeItem("lifeos_gemini_key");
  $("sApiKey").value = "";
  showToast("Gemini API key cleared.");
}

function exportAllData() {
  var backup = {
    exportedAt: new Date().toISOString(),
    user: load("lifeos_user", {}),
    tasks: load("lifeos_tasks", []),
    goals: load("lifeos_goals", []),
    habits: load("lifeos_habits", []),
    transactions: load("lifeos_transactions", []),
    budget: load("lifeos_budget", 0)
  };
  var blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  var link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "lifeos-backup-" + today() + ".json";
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("JSON backup downloaded!");
}

function resetSampleData() {
  if (!confirm("Reset all Tasks, Goals, Habits, and Finance entries to sample demo data?")) return;
  initDemo(true);
  updateSidebarUserCard();
  showToast("Sample demo data restored!");
  showSection("dashboard");
}

// ---------------------------------------------------------
// 13. STARTUP, DRAG-AND-DROP & EVENT BINDINGS
// ---------------------------------------------------------
if (typeof window !== "undefined") {
  initDemo(false);
  setTheme(localStorage.getItem("lifeos_theme") || "dark");
  document.documentElement.setAttribute("data-accent", localStorage.getItem("lifeos_accent") || "indigo");

  $("tDate").value = today();
  $("gDate").value = shiftDate(today(), 7);
  setInterval(updateLiveClock, 1000);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        if ($("appPage").style.display === "flex") {
          e.preventDefault();
          openCmdPalette();
        }
      }
    });
  }

  // Drag & Drop support on Smart Scanner
  var dz = $("dropZone");
  if (dz && dz.addEventListener) {
    dz.addEventListener("dragover", function (e) { e.preventDefault(); dz.classList.add("dragover"); });
    dz.addEventListener("dragleave", function () { dz.classList.remove("dragover"); });
    dz.addEventListener("drop", function (e) {
      e.preventDefault();
      dz.classList.remove("dragover");
      var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      loadScanImageFile(file);
    });
  }

  $("loginForm").onsubmit = function (e) {
    e.preventDefault();
    var name = $("userNameInput").value.trim();
    var email = $("userEmailInput").value.trim();
    if (!name || !email) return;
    save("lifeos_user", { name: name, email: email });
    localStorage.setItem("lifeos_in", "1");
    closeAuthModal();
    launchAppShell();
    showToast("Welcome, " + name + "!");
  };

  $("taskForm").onsubmit = function (e) {
    e.preventDefault();
    var title = $("tTitle").value.trim();
    if (!title) return;
    var editId = $("tEditId").value;
    var list = load("lifeos_tasks", []);

    if (editId) {
      list.forEach(function (t) {
        if (String(t.id) === editId) {
          t.title = title;
          t.category = $("tCategory").value;
          t.priority = $("tPriority").value;
          t.due = $("tDate").value;
        }
      });
      showToast("Task updated!");
    } else {
      list.push({
        id: Date.now(),
        title: title,
        category: $("tCategory").value,
        priority: $("tPriority").value,
        due: $("tDate").value,
        done: false
      });
      showToast("Task added!");
    }

    save("lifeos_tasks", list);
    cancelTaskEdit();
    renderTasks();
  };

  $("goalForm").onsubmit = function (e) {
    e.preventDefault();
    var title = $("gTitle").value.trim();
    if (!title) return;
    var goals = load("lifeos_goals", []);
    goals.push({
      id: Date.now(),
      title: title,
      type: $("gType").value,
      date: $("gDate").value,
      milestones: []
    });
    save("lifeos_goals", goals);
    $("gTitle").value = "";
    renderGoals();
    showToast("Goal created!");
  };

  $("habitForm").onsubmit = function (e) {
    e.preventDefault();
    var name = $("hName").value.trim();
    if (!name) return;
    var habits = load("lifeos_habits", []);
    habits.push({
      id: Date.now(),
      name: name,
      frequency: $("hFreq").value,
      history: []
    });
    save("lifeos_habits", habits);
    $("hName").value = "";
    renderHabits();
    showToast("Habit added!");
  };

  $("txForm").onsubmit = function (e) {
    e.preventDefault();
    var name = $("txName").value.trim();
    var amt = Number($("txAmt").value);
    if (!name || isNaN(amt) || amt <= 0) return;
    var list = load("lifeos_transactions", []);
    list.push({
      id: Date.now(),
      type: $("txType").value,
      name: name,
      cat: $("txCat").value,
      amount: amt,
      date: today()
    });
    save("lifeos_transactions", list);
    $("txName").value = "";
    $("txAmt").value = "";
    renderFinance();
    showToast("Transaction saved!");
  };

  $("budgetForm").onsubmit = function (e) {
    e.preventDefault();
    var val = Number($("bInput").value);
    if (!isNaN(val) && val >= 0) {
      save("lifeos_budget", val);
      renderFinance();
      showToast("Monthly budget updated!");
    }
  };

  $("aiForm").onsubmit = function (e) {
    e.preventDefault();
    var q = $("aiInput").value.trim();
    if (!q) return;
    $("aiInput").value = "";
    askAI(q);
  };

  $("profileForm").onsubmit = function (e) {
    e.preventDefault();
    var name = $("sName").value.trim();
    var email = $("sEmail").value.trim();
    if (!name || !email) return;
    save("lifeos_user", { name: name, email: email });
    updateSidebarUserCard();
    showToast("Profile saved!");
  };

  $("apiKeyForm").onsubmit = function (e) {
    e.preventDefault();
    var key = $("sApiKey").value.trim();
    if (!key) {
      clearGeminiKey();
      return;
    }
    localStorage.setItem("lifeos_gemini_key", key);
    showToast("Gemini API key saved locally!");
  };

  if (localStorage.getItem("lifeos_in") === "1") {
    launchAppShell();
  }
}

// Export pure helper functions for Node.js syntax/unit checks
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    esc: esc,
    getFinanceTotals: getFinanceTotals,
    getGoalProgress: getGoalProgress,
    calculateHabitStreak: calculateHabitStreak,
    parseJsonFromGemini: parseJsonFromGemini
  };
}
