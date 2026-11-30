# Project Report: LifeOS AI — Personal Productivity Web Application

**Course:** Web Development Mini-Project (1st Year)  
**Project Title:** LifeOS AI — Personal Productivity & Life Management Website  
**Technologies Used:** HTML5, CSS3, JavaScript, LocalStorage  

---

## Team Details

| S.No. | Name | Enrollment No. | Role & Module Ownership |
|---|---|---|---|
| 1 | **Aamarsh Jain** (Team Leader) | S26CSEU3640 | UI & Dashboard (Landing page, Login form, Sidebar, `style.css`, `renderDashboard` in `script.js`) |
| 2 | **Aditya Poswal** | S26CSEU3597 | Tasks, Goals & Habits (`renderTasks`, `renderGoals`, `stepGoal`, `renderHabits`, `markHabit`) |
| 3 | **Ashwini Mishra** | S26CSEU3597 *(Verify duplicate enrollment no.)* | Finance Module (`getFinanceTotals`, `renderFinance`, budget tracker & CSS category bars) |
| 4 | **Shaurya Bhatia** | S26CSEU3633 | AI Assistant & Data Storage (`initDemo`, `load`/`save`, `esc`, `getAIDataAnswer`, `renderAI`) |

---

## 1. Problem Identification & Analysis

First-year students often track daily tasks, study goals, daily habits, and pocket money in separate apps or paper notes. Switching between different tools causes missed deadlines, broken routines, and poor awareness of monthly expenses.

**Core Problems Identified:**
- Tasks, goals, habits, and expenses are stored in separate places.
- Students lack a quick overview of pending priorities and remaining balance.
- Beginners need a simple, clean interface without complicated setup.

---

## 2. Existing Systems & Feasibility Study

- **Existing Tools:** To-do apps only manage tasks; expense trackers only log money; complex tools like Notion take time to configure.
- **Technical Feasibility:** Built completely using basic HTML5, CSS3, and JavaScript across 3 files (`index.html`, `style.css`, `script.js`) with `localStorage` persistence. Runs directly in any browser without internet or backend setup.
- **Economic & Operational Feasibility:** Zero cost, responsive layout for desktop and mobile (`@media (max-width: 700px)`), and ready to use with one-click demo data.

---

## 3. Objectives & Methodology

### Objectives
1. Build a unified 6-module personal management website (`Dashboard`, `Tasks`, `Goals`, `Habits`, `Finance`, `AI Assistant`).
2. Save all user data persistently in browser `localStorage`.
3. Visualize category spending with clean CSS progress bars.
4. Provide real data-based priority, goal, and budget recommendations in the AI Assistant.

### Methodology
1. Designed the landing page, login view, and persistent sidebar in `index.html`.
2. Styled clean light cards, tables, forms, and bars in `style.css`.
3. Implemented `showPage()`, CRUD operations, calculations, and AI recommendations in `script.js`.
4. Tested JavaScript syntax and core helper functions.

---

## 4. Design & Algorithms / Techniques Used

1. **Page Switching (`showPage` in `script.js`):** Toggles visibility of the Landing page, Login view, and 6 main app sections cleanly inside `index.html`.
2. **Task Priority Sorting (`getAIDataAnswer`):** Filters pending tasks and sorts them by priority (`High > Medium > Low`) to identify the top priority task.
3. **Habit Streak Counter (`markHabit`):** Stores the last completed date (`YYYY-MM-DD`) and increments the streak once per day.
4. **Finance Aggregation (`getFinanceTotals`):** Calculates total income, total expenses, remaining balance, category totals, and highest-spending category.
5. **Input Safety (`esc`):** Escapes `<`, `>`, `&`, `"`, and `'` before rendering user-entered text in HTML.

---

## 5. Implementation Summary (3 Files)

| File | Description |
|---|---|
| `index.html` | Contains Landing Page, Login Page, persistent sidebar, and all 6 module sections (`#sec-dashboard`, `#sec-tasks`, `#sec-goals`, `#sec-habits`, `#sec-finance`, `#sec-ai`) |
| `style.css` | Light responsive stylesheet for navbar, sidebar, cards, forms, tables, and progress bars |
| `script.js` | Complete JavaScript logic: `localStorage` persistence, demo data, CRUD for Tasks/Goals/Habits/Finance, and data-driven AI Assistant |

---

## 6. Screenshots (Attach Before Submission)

Capture screenshots while running `index.html`:
1. Landing Page & Login Page
2. Dashboard Overview
3. Task Manager, Goal Tracker, and Habit Tracker
4. Finance Manager & AI Assistant

---

## 7. Testing & Conclusion

- Verified `script.js` syntax with `node --check` and tested `esc()` and `getFinanceTotals()` logic.
- **Conclusion:** LifeOS AI solves daily productivity and expense tracking in a clean, beginner-friendly 3-file web application. Future updates can add a Node.js/SQLite backend and external AI API integration.
