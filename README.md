# LifeOS AI — Personal Productivity Web Application

[![Live Website](https://img.shields.io/badge/Live%20Website-Open%20App-2563EB?style=for-the-badge&logo=googlechrome&logoColor=white)](https://shauryabhatia21.github.io/lifeos-ai/)

🌐 **Live Website:** [https://shauryabhatia21.github.io/lifeos-ai/](https://shauryabhatia21.github.io/lifeos-ai/)

A beginner-friendly, zero-build personal productivity web application built with **pure HTML5, CSS3, Vanilla JavaScript, Chart.js (CDN), and `localStorage`** — with optional **Google Gemini API** integration for smart AI planning and bill/notes scanning.

---

## Features
- **Landing Page & Login/Signup Modal**: Clean hero intro, Light/Dark theme toggle, local profile setup, and one-click Instant Demo.
- **Personal Dashboard + Pomodoro Timer**: Live date/time greeting, 4 KPI summary cards, upcoming deadlines, quick actions, and a built-in 25m/5m focus timer.
- **Smart Task Manager**: Add, edit, delete, filter, search, categorize (`Study`, `Work`, `Personal`), set priorities, and add tasks hands-free via **Voice-to-Task** (Web Speech API).
- **Goal Management**: Personal & Professional goals with checkable milestones and auto-calculated animated progress bars.
- **Habit Tracker**: Daily/Weekly habits with real streak tracking and an interactive **7-day consistency tracker**.
- **Finance Manager (₹ INR)**: Track Income & Expenses, set a monthly budget with overspending warnings, and automatically highlight the highest-spending category.
- **Smart AI Scanner**: Upload an image or use the camera to scan bills into Finance or handwritten notes into Tasks using **Google Gemini Vision** (includes built-in Demo Scan mode without needing an API key).
- **AI Life Assistant**: Reads your actual `localStorage` data to generate daily plans, prioritize tasks, analyze spending, and answer questions (live Gemini API + offline real-data fallback).
- **Analytics Page (Chart.js)**: Interactive Doughnut & Bar charts for Expense Breakdown, Task Completion, and 7-Day Habit Consistency.
- **Settings**: Update profile, switch Light/Dark theme, manage Gemini API key, Export Data (JSON), and Reset Demo Data.

## How to Run
Just open `index.html` directly in any browser (Chrome, Edge, Firefox) — no build tools, Node.js, or npm install required!

## How to Add Your Google Gemini API Key
1. Open [Google AI Studio](https://aistudio.google.com/) and create an API key.
2. Open **LifeOS AI** &rarr; go to **Settings**.
3. Paste your key under **Google Gemini API Key** and click **Save API Key** (or click **Test Key**).
4. *(Note: All data and the key stay in your browser's `localStorage`. Without a key, AI Assistant and Smart Scanner still work in local/demo mode.)*
