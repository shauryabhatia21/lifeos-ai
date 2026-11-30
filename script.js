// LifeOS AI - Simple & Short JavaScript

function $(id) { return document.getElementById(id); }
function today() { return new Date().toLocaleDateString("en-CA"); }

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function load(k, def) {
  try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; }
  catch (e) { return def; }
}

function save(k, v) { localStorage.setItem(k, JSON.stringify(v)); }

function delItem(key, id, fn) {
  save(key, load(key, []).filter(function (x) { return x.id !== id; }));
  fn();
}

function initDemo(force) {
  if (!force && localStorage.getItem("lifeos_ready") === "1") return;
  var t = today();
  save("lifeos_user", { name: "Shaurya", email: "demo@lifeos.app" });
  save("lifeos_tasks", [
    { id: 1, title: "Finish Web Dev Project", priority: "High", due: t, done: false },
    { id: 2, title: "Read JS Notes", priority: "Medium", due: t, done: true }
  ]);
  save("lifeos_goals", [
    { id: 1, title: "Build Portfolio Site", date: "2026-12-15", progress: 50 },
    { id: 2, title: "Learn JavaScript Basics", date: "2026-12-05", progress: 75 }
  ]);
  save("lifeos_habits", [
    { id: 1, name: "Morning Walk", streak: 4, lastDate: t },
    { id: 2, name: "Code 1 Hour", streak: 2, lastDate: "" }
  ]);
  save("lifeos_transactions", [
    { id: 1, type: "income", name: "Pocket Money", cat: "Salary", amount: 5000 },
    { id: 2, type: "expense", name: "Lunch & Coffee", cat: "Food", amount: 850 },
    { id: 3, type: "expense", name: "Bus Pass", cat: "Travel", amount: 400 }
  ]);
  save("lifeos_budget", 3000);
  localStorage.setItem("lifeos_ready", "1");
}

// Navigation & Auth
var pages = ["dashboard", "tasks", "goals", "habits", "finance", "ai"];

function showPage(name) {
  initDemo(false);
  $("landingPage").style.display = name === "landing" ? "block" : "none";
  $("loginPage").style.display = name === "login" ? "flex" : "none";
  $("appPage").style.display = "none";
  if (name === "landing" || name === "login") return;
  if (localStorage.getItem("lifeos_in") !== "1") return showPage("login");

  $("appPage").style.display = "flex";
  pages.forEach(function (p) {
    $("sec-" + p).style.display = p === name ? "block" : "none";
    $("link-" + p).className = p === name ? "active" : "";
  });

  if (name === "dashboard") renderDashboard();
  if (name === "tasks") renderTasks();
  if (name === "goals") renderGoals();
  if (name === "habits") renderHabits();
  if (name === "finance") renderFinance();
  if (name === "ai") renderAI();
}

function demoLogin() { initDemo(false); localStorage.setItem("lifeos_in", "1"); showPage("dashboard"); }
function logout() { localStorage.setItem("lifeos_in", "0"); showPage("login"); }
function resetSampleData() { if (confirm("Restore sample data?")) { initDemo(true); showPage("dashboard"); } }

// Dashboard
function renderDashboard() {
  var user = load("lifeos_user", { name: "Student" });
  var tasks = load("lifeos_tasks", []), goals = load("lifeos_goals", []), habits = load("lifeos_habits", []);
  var fin = getFinanceTotals(load("lifeos_transactions", []), load("lifeos_budget", 0));
  var pending = tasks.filter(function (t) { return !t.done; });
  var hDone = habits.filter(function (h) { return h.lastDate === today(); }).length;
  var gAvg = goals.length ? Math.round(goals.reduce(function (s, g) { return s + g.progress; }, 0) / goals.length) : 0;

  $("welcomeText").textContent = "Welcome, " + user.name + "!";
  $("dTasks").textContent = pending.length;
  $("dHabits").textContent = hDone + "/" + habits.length;
  $("dGoals").textContent = gAvg + "%";
  $("dBalance").textContent = "₹" + fin.balance;
  $("dashTaskList").innerHTML = pending.slice(0, 4).map(function (t) {
    return "<li><b>" + esc(t.title) + "</b> (" + esc(t.priority) + " - " + esc(t.due) + ")</li>";
  }).join("") || "<li>All tasks completed!</li>";
}

// Tasks
function renderTasks() {
  var f = $("tFilter").value;
  var rows = load("lifeos_tasks", []).filter(function (t) {
    return (f === "pending" ? !t.done : f === "done" ? t.done : true);
  }).map(function (t) {
    return '<tr><td><input type="checkbox" ' + (t.done ? "checked" : "") + ' onchange="toggleTask(' + t.id + ')"></td>' +
      '<td class="' + (t.done ? "done-text" : "") + '">' + esc(t.title) + "</td><td>" + esc(t.priority) +
      "</td><td>" + esc(t.due) + '</td><td><button class="btn btn-red" onclick="delItem(\'lifeos_tasks\',' + t.id + ',renderTasks)">Delete</button></td></tr>';
  }).join("");
  $("taskBody").innerHTML = rows || '<tr><td colspan="5">No tasks found.</td></tr>';
}

function toggleTask(id) {
  var list = load("lifeos_tasks", []);
  list.forEach(function (t) { if (t.id === id) t.done = !t.done; });
  save("lifeos_tasks", list);
  renderTasks();
}

// Goals
function renderGoals() {
  $("goalList").innerHTML = load("lifeos_goals", []).map(function (g) {
    return '<div class="card"><h3>' + esc(g.title) + "</h3><p>Target: " + esc(g.date) + " | <b>" + g.progress + '%</b></p>' +
      '<div class="bar-bg"><div class="bar-fill" style="width:' + g.progress + '%;"></div></div>' +
      '<button class="btn" onclick="stepGoal(' + g.id + ')">+25%</button> ' +
      '<button class="btn btn-red" onclick="delItem(\'lifeos_goals\',' + g.id + ',renderGoals)">Delete</button></div>';
  }).join("") || '<div class="card">No goals yet.</div>';
}

function stepGoal(id) {
  var list = load("lifeos_goals", []);
  list.forEach(function (g) { if (g.id === id) g.progress = Math.min(100, g.progress + 25); });
  save("lifeos_goals", list);
  renderGoals();
}

// Habits
function renderHabits() {
  var t = today();
  $("habitList").innerHTML = load("lifeos_habits", []).map(function (h) {
    var done = h.lastDate === t;
    return '<div class="card"><h3>' + esc(h.name) + "</h3><p>Streak: <b>🔥 " + h.streak + " day(s)</b></p><br>" +
      '<button class="btn ' + (done ? "" : "btn-blue") + '" onclick="markHabit(' + h.id + ')">' + (done ? "✓ Done Today" : "Mark Done") + "</button> " +
      '<button class="btn btn-red" onclick="delItem(\'lifeos_habits\',' + h.id + ',renderHabits)">Delete</button></div>';
  }).join("") || '<div class="card">No habits yet.</div>';
}

function markHabit(id) {
  var list = load("lifeos_habits", []), t = today();
  list.forEach(function (h) { if (h.id === id && h.lastDate !== t) { h.streak++; h.lastDate = t; } });
  save("lifeos_habits", list);
  renderHabits();
}

// Finance
function getFinanceTotals(list, budget) {
  var income = 0, expense = 0, cats = {}, topCat = "None", topAmt = 0;
  list.forEach(function (x) {
    var a = Number(x.amount) || 0;
    if (x.type === "income") income += a;
    else { expense += a; cats[x.cat] = (cats[x.cat] || 0) + a; }
  });
  Object.keys(cats).forEach(function (c) { if (cats[c] > topAmt) { topAmt = cats[c]; topCat = c; } });
  return { income: income, expense: expense, balance: income - expense, budget: Number(budget) || 0, cats: cats, topCat: topCat };
}

function renderFinance() {
  var list = load("lifeos_transactions", []), fin = getFinanceTotals(list, load("lifeos_budget", 0));
  $("fIncome").textContent = "₹" + fin.income;
  $("fExpense").textContent = "₹" + fin.expense;
  $("fBalance").textContent = "₹" + fin.balance;
  $("fTopCat").textContent = fin.topCat;
  $("bInput").value = fin.budget;
  $("budgetText").textContent = "Monthly Budget: ₹" + fin.budget + " | Spent: ₹" + fin.expense + (fin.budget > 0 && fin.expense > fin.budget ? " (Over Budget!)" : "");

  $("catBars").innerHTML = Object.keys(fin.cats).map(function (c) {
    var pct = fin.expense ? Math.round((fin.cats[c] / fin.expense) * 100) : 0;
    return "<p>" + esc(c) + ": ₹" + fin.cats[c] + " (" + pct + '%)</p><div class="bar-bg"><div class="bar-fill" style="width:' + pct + '%;"></div></div>';
  }).join("") || "<p>No expenses yet.</p>";

  $("txBody").innerHTML = list.slice().reverse().map(function (tx) {
    return "<tr><td>" + esc(tx.name) + "</td><td>" + esc(tx.cat) + "</td><td>" + esc(tx.type) + '</td><td class="' +
      (tx.type === "income" ? "green" : "red") + '">₹' + tx.amount + '</td><td><button class="btn btn-red" onclick="delItem(\'lifeos_transactions\',' + tx.id + ',renderFinance)">Delete</button></td></tr>';
  }).join("") || '<tr><td colspan="5">No transactions yet.</td></tr>';
}

// AI Assistant
function getAIDataAnswer(q) {
  q = String(q || "").toLowerCase();
  var tasks = load("lifeos_tasks", []).filter(function (t) { return !t.done; });
  var goals = load("lifeos_goals", []), habits = load("lifeos_habits", []);
  var fin = getFinanceTotals(load("lifeos_transactions", []), load("lifeos_budget", 0));
  var w = { High: 3, Medium: 2, Low: 1 };
  tasks.sort(function (a, b) { return (w[b.priority] || 1) - (w[a.priority] || 1); });

  if (q.indexOf("budget") !== -1 || q.indexOf("spend") !== -1) {
    return "Spent ₹" + fin.expense + " of ₹" + fin.budget + " budget. Top category: " + fin.topCat + ". Balance: ₹" + fin.balance + ".";
  }
  if (q.indexOf("goal") !== -1) {
    var inc = goals.filter(function (g) { return g.progress < 100; }).map(function (g) { return g.title + " (" + g.progress + "%)"; });
    return inc.length ? "Incomplete goals: " + inc.join(", ") + "." : "All goals are 100% done!";
  }
  if (!tasks.length) return "No pending tasks! Complete a habit or work on your goals.";
  return "Top Priority: \"" + tasks[0].title + "\" (" + tasks[0].priority + ", due " + tasks[0].due + "). Pending: " + tasks.length + " | Habits: " + habits.length + ".";
}

function renderAI() {
  var tips = [getAIDataAnswer("plan"), getAIDataAnswer("goals"), getAIDataAnswer("budget")];
  $("aiTips").innerHTML = tips.map(function (t) { return "<p style='margin-bottom:8px;'>• " + esc(t) + "</p>"; }).join("");
  $("aiReply").textContent = tips[0];
}
function askAI(topic) { $("aiReply").textContent = getAIDataAnswer(topic); }

// Forms & Startup
function addRecord(formId, key, buildItem, clearIds, renderFn) {
  $(formId).onsubmit = function (e) {
    e.preventDefault();
    var item = buildItem();
    if (!item) return;
    var list = load(key, []);
    list.push(item);
    save(key, list);
    clearIds.forEach(function (id) { $(id).value = ""; });
    renderFn();
  };
}

if (typeof window !== "undefined") {
  initDemo(false);
  $("tDate").value = today();
  $("gDate").value = today();

  $("loginForm").onsubmit = function (e) {
    e.preventDefault();
    var n = $("userNameInput").value.trim(), m = $("userEmailInput").value.trim();
    if (!n || !m) return;
    save("lifeos_user", { name: n, email: m });
    localStorage.setItem("lifeos_in", "1");
    showPage("dashboard");
  };

  addRecord("taskForm", "lifeos_tasks", function () {
    var title = $("tTitle").value.trim();
    return title ? { id: Date.now(), title: title, priority: $("tPriority").value, due: $("tDate").value, done: false } : null;
  }, ["tTitle"], renderTasks);

  addRecord("goalForm", "lifeos_goals", function () {
    var title = $("gTitle").value.trim();
    return title ? { id: Date.now(), title: title, date: $("gDate").value, progress: 0 } : null;
  }, ["gTitle"], renderGoals);

  addRecord("habitForm", "lifeos_habits", function () {
    var name = $("hName").value.trim();
    return name ? { id: Date.now(), name: name, streak: 0, lastDate: "" } : null;
  }, ["hName"], renderHabits);

  addRecord("txForm", "lifeos_transactions", function () {
    var name = $("txName").value.trim(), amt = Number($("txAmt").value);
    return (name && !isNaN(amt) && amt > 0) ? { id: Date.now(), type: $("txType").value, name: name, cat: $("txCat").value, amount: amt } : null;
  }, ["txName", "txAmt"], renderFinance);

  $("budgetForm").onsubmit = function (e) {
    e.preventDefault();
    var v = Number($("bInput").value);
    if (!isNaN(v) && v >= 0) { save("lifeos_budget", v); renderFinance(); }
  };

  $("aiForm").onsubmit = function (e) {
    e.preventDefault();
    var q = $("aiInput").value.trim();
    if (q) { askAI(q); $("aiInput").value = ""; }
  };

  showPage("landing");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { esc: esc, getFinanceTotals: getFinanceTotals };
}
