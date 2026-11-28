# Taskline

A calm, fast task manager. Add, edit, complete and delete tasks. They stay saved on your device, and the app works on desktop and phone browsers, even offline.

| Desktop | Dark mode | Phone |
|---|---|---|
| ![Desktop, light](docs/desktop-light.png) | ![Desktop, dark](docs/desktop-dark.png) | ![Phone](docs/phone.png) |

## Quick start

You need **Node.js 24** (22.22.2 or newer also works). The folder has an `.nvmrc`, so with [nvm](https://github.com/nvm-sh/nvm):

```bash
nvm install        # installs the Node version in .nvmrc (24), once
nvm use            # switches this terminal to it
npm install
npm run dev        # open the printed link, usually http://localhost:5173
```

If your Node is too old, `npm install` and `npm run dev` stop with a short message that says how to fix it. You won't get a confusing crash.

To try it on your phone, run `npm run dev -- --host` and open the "Network" link on a phone on the same Wi-Fi.

| Command | What it does |
|---|---|
| `npm run dev` | Development server with instant reload |
| `npm run build` | Type-checks, then builds the production site into `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm test` | Unit and app tests (Vitest) |
| `npm run test:e2e` | End-to-end tests in a real browser (Playwright). First time: `npx playwright install chromium` |
| `npm run check` | Lint, type-check, tests and build in one go |

## The brief, and how it's met

| Requirement | How Taskline does it |
|---|---|
| Add tasks with a title and optional due date | One input at the top. Press Enter to add. The date is optional; phones get quick picks (Today, Tomorrow, Next week). Empty titles are refused with a clear message. |
| Mark complete, edit or delete | Tick to complete (the row shows the tick, then moves to Completed). Edit in place on desktop, in a bottom sheet on phones. Delete with a 6-second Undo, and swipe left to delete on phones. |
| Tasks persist on refresh | Saved to the browser's `localStorage` a moment after each change, and straight away when the tab closes. Saved data is validated on load, so damaged data can't crash the app. |
| Clean, readable UI | One brand gradient and one fixed colour per status (Overdue orange, Today indigo, Upcoming violet, Done grey), the same in light and dark. All text passes WCAG AA contrast. |
| Works on desktop and mobile browsers | A sidebar layout from 900 px up; filter chips, bottom sheets and a thumb-friendly Add button below that. |
| Commented source, demo or run steps, write-up | This repository, the steps above, and the section below. |

### Extras (none of them get in the way)

- **Smart sections.** Tasks sort themselves into Overdue, Today, Upcoming, No due date and Completed, and move on their own after midnight.
- **Search and sort.** Search highlights matches as you type. Sort by due date, newest first or A to Z.
- **Undo** for deleting, clearing completed tasks, deleting everything and importing.
- **Light, dark or follow-the-device** theme, applied before first paint so it never flashes.
- **Backup and restore.** Export every task to a `.json` file, and import it in another browser.
- **Keyboard shortcuts.** `N` new task, `/` search, `↑ ↓` move between tasks, `Space` tick, `E` edit, `Del` delete, `Ctrl/⌘ Z` undo, `1–5` switch view, `?` show them all.
- **Works offline and installs like an app** (a Progressive Web App).
- **Honest about storage.** If the browser blocks storage (common in private browsing), a banner says so and offers a backup.

## What I used and why

| Choice | Why |
|---|---|
| **React 19 + TypeScript** | A typed task model and reducer catch mistakes at build time, and React keeps the UI a simple function of state. |
| **Vite** | A fast dev server and a static build. There's no server to run or pay for. |
| **Plain CSS with design tokens** (`src/styles/tokens.css`) | No UI library, so the app stays small and the look matches the designs exactly. Light and dark are the same variables with different values. |
| **A reducer for every change** (`src/state/tasksReducer.ts`) | Every change is one pure, tested function. Undo is just restoring the list from before the change. |
| **A storage interface** (`src/storage/TaskRepository.ts`) | Screens never touch storage directly. Moving to accounts and cloud sync later (for example with Supabase) means writing one new repository, with no UI changes. |
| **Zod** | Saved data and backup files are checked before the app trusts them. |
| **Self-hosted fonts** (Inter, Plus Jakarta Sans) | They load with no third-party requests and work offline. |
| **vite-plugin-pwa** | Offline support and "Add to Home Screen". |
| **Vitest + Testing Library** | Fast tests for the logic and for the app as a user drives it. |
| **Playwright + axe-core** | Real-browser tests of every flow on a desktop and a phone screen, plus automated accessibility checks in light and dark. |

## How it's built

```
React components ──actions──▶ useTasks() ──save/load──▶ TaskRepository ──▶ localStorage
      ▲                         │   (reducer + undo)          (interface)       (v1)
      └──── sections, counts ◀──┘   selectors.ts                               Supabase (v2, later)
```

```
src/
├─ App.tsx                    Screen layout, dialogs, keyboard shortcuts
├─ types.ts                   Task, Status, View, SortKey
├─ components/                AddTaskForm, Filters, Header, TaskItem, TaskSections,
│                             Sheets (phone), SettingsPanel, ShortcutsDialog, MobileSearch, Notices
├─ state/
│  ├─ tasksReducer.ts         Every change to the list (+ tests)
│  ├─ selectors.ts            Sections, search, sort, counts, progress (+ tests)
│  └─ useTasks.ts             Load, debounced save, undo
├─ storage/
│  ├─ TaskRepository.ts       The interface the app depends on
│  ├─ localStorageRepository.ts  v1 implementation (+ tests)
│  ├─ schema.ts               Zod schemas and migration of older saved formats
│  └─ backup.ts               Export / import files
├─ hooks/                     useTheme, useToday, useMediaQuery, useDialog
├─ lib/dateUtils.ts           Local-day date maths (+ tests)
└─ styles/                    tokens.css (colours, type) and app.css
e2e/                          Playwright: desktop, phone and accessibility tests
```

## Quality

- **42 unit and app tests**, including: add, edit, complete and delete; refresh persistence; empty-title rejection; whitespace trimming; Undo; search; views; clear completed; import and export; damaged or blocked storage; and dates around midnight and year ends.
- **12 end-to-end tests** in Chrome at desktop and phone sizes, including: a keyboard-only run, swipe to delete, the phone sheets, backup round-trip, dark mode persistence, opening with no connection, and **zero WCAG 2.1 AA violations** (axe-core) in light and dark.
- **Accessibility.** Real buttons and labels, 44 px touch targets, focus that stays in dialogs and returns after closing, screen-reader announcements for changes, and reduced motion when the device asks for it.
- CI (`.github/workflows/ci.yml`) runs lint, type-check and both test suites on every push.

## Deploy

The build is a static site in `dist/`. On **Vercel**, import the repository; `vercel.json` already sets the build command and output folder. Netlify, GitHub Pages or any static host works the same way.
# TaskApp
