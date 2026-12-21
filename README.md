# Campus Stationery Queue Management System

> **RepoRevive Starter Repository** — An intentionally incomplete React + Vite starter application for managing student queues at a campus stationery and print shop.

---

## 1. Project Title

**Campus Stationery Queue Management System**

---

## 2. Problem Statement

Students often wait in long physical queues at campus stationery shops to purchase notebooks, printing materials, stationery items, and other supplies, or to request photocopy and binding services. Because there is no simple digital token system, students cannot easily see which token is currently being served, estimate how many people are ahead of them, or track their own token status without standing in line.

---

## 3. Project Objectives

- Provide a web-based token request and queue tracking interface for campus stationery services.
- Allow students to request a queue token for specific stationery or print services.
- Display the active queue, currently serving token, and individual token details clearly.
- Provide an admin interface for shop staff to view queue statistics and progress tokens through the queue.
- Persist queue data locally in the browser using `LocalStorage` without requiring a backend server.
- Serve as a clean, modular starter codebase for teams to collaborate on and complete during the RepoRevive event.

---

## 4. Intended Users

1. **Students**: Request tokens, view their assigned token details, and monitor the live queue status before visiting the counter.
2. **Stationery Shop Staff / Admins**: Monitor total, waiting, serving, and completed tokens, call the next token, and update token statuses as requests are fulfilled.

---

## 5. Technology Stack

- **React** (`^18.3.1`) — Component-based UI library
- **Vite** (`^6.0.11`) — Fast development server and bundler
- **JavaScript (ES Modules)** — Application logic
- **CSS** (`src/index.css`) — Minimal starter styling
- **React Router** (`react-router-dom`) — Client-side routing across all 6 pages
- **LocalStorage** — Browser-based local data persistence
- **Lucide React** (`lucide-react`) — Iconography

---

## 6. Setup Instructions

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (v9 or higher)
- **Git**

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd stationary-q-management
   ```
2. Install project dependencies:
   ```bash
   npm install
   ```
3. Start the local development server:
   ```bash
   npm run dev
   ```
4. Open the URL printed in the terminal (by default `http://localhost:5173`) in your browser.

---

## 7. Commands to Run

| Command | Description |
| --- | --- |
| `npm install` | Install all dependencies listed in `package.json`. |
| `npm run dev` | Start the Vite development server with hot module replacement. |
| `npm run build` | Create a production build in the `dist/` directory. |
| `npm run preview` | Preview the production build locally after running `npm run build`. |

---

## 8. Folder Structure

```text
stationary-q-management/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── components/
    │   ├── Navbar.jsx          # Top navigation bar linking all 6 pages
    │   ├── QueueTable.jsx      # Reusable queue table (public & admin modes)
    │   ├── StatCard.jsx        # Summary statistic card
    │   ├── TokenCard.jsx       # Single token detail display card
    │   └── TokenForm.jsx       # Token request form for students
    ├── data/
    │   └── sampleQueue.js      # Shop metadata, categories, statuses, and 9 sample entries
    ├── pages/
    │   ├── About.jsx           # Shop overview, services, and queue rules
    │   ├── AdminDashboard.jsx  # Admin stats, controls, and queue management table
    │   ├── Dashboard.jsx       # Student home dashboard
    │   ├── GenerateToken.jsx   # Page hosting the token request form
    │   ├── MyToken.jsx         # Active student token detail view
    │   └── QueueStatus.jsx     # Full queue status table
    ├── services/
    │   └── queueStorage.js     # LocalStorage helper stubs (incomplete; contains TODOs)
    ├── App.jsx                 # Route configuration and page layout
    ├── index.css               # Minimal starter stylesheet
    └── main.jsx                # React root entry point
```

---

## 9. Architecture Explanation

The starter application follows a straightforward client-side React architecture separated into four layers:

- **Routing & Shell (`src/App.jsx`, `src/main.jsx`)**: Uses `BrowserRouter` from `react-router-dom` to map routes (`/`, `/generate`, `/my-token`, `/queue`, `/admin`, `/about`) to page components inside a shared layout with `Navbar`.
- **Pages (`src/pages/`)**: Represent each user-facing screen. Currently, pages read directly from stubbed storage functions and render static or placeholder states.
- **Reusable Components (`src/components/`)**: Encapsulate UI building blocks (`Navbar`, `TokenForm`, `TokenCard`, `QueueTable`, `StatCard`) so team members can work on pages and components independently.
- **Data & Persistence (`src/data/`, `src/services/`)**: `sampleQueue.js` supplies initial sample tokens, service categories, and status constants. `queueStorage.js` defines the persistence interface for `LocalStorage`, intentionally left as stub functions with `TODO` comments for participants to implement.

---

## 10. Page-Wise Descriptions

| Route | Page File | Purpose |
| --- | --- | --- |
| `/` | `src/pages/Dashboard.jsx` | **Student Dashboard**: Displays shop name/hours, quick navigation actions, queue summary cards from sample data, and a preview table of the queue. |
| `/generate` | `src/pages/GenerateToken.jsx` | **Generate Token**: Renders `TokenForm` for students to enter their details and choose a service category. Currently uses a placeholder submit handler. |
| `/my-token` | `src/pages/MyToken.jsx` | **My Token**: Displays a student's token number, student details, requested service, token status, and request date via `TokenCard`. Currently shows a hardcoded sample token. |
| `/queue` | `src/pages/QueueStatus.jsx` | **Queue Status**: Displays the queue table with token numbers, student details, service types, and statuses (`Waiting`, `Currently Serving`, `Completed`). |
| `/admin` | `src/pages/AdminDashboard.jsx` | **Admin Dashboard**: Displays summary cards (total, waiting, currently serving, completed) and action buttons/table controls. Stats and handlers are currently placeholders. |
| `/about` | `src/pages/About.jsx` | **About**: Explains the problem statement, lists available stationery services, documents queue business rules, and displays shop hours/location. |

---

## 11. Initial Functionalities to Implement

The starter repository compiles and renders all routes, but the following core features are intentionally incomplete:

1. **Token Generation**: Create a new queue entry object on form submission with an `id`, unique `tokenNumber`, `status: 'Waiting'`, and ISO `createdAt` timestamp.
2. **Automatic Token Numbering**: Implement sequential token generation (e.g., `ST-010`, `ST-011`) based on existing queue items without duplicates.
3. **Token Persistence (`LocalStorage`)**: Implement `loadQueue`, `saveQueue`, `loadActiveToken`, `saveActiveToken`, and `resetQueueStorage` in `src/services/queueStorage.js` so data persists across page reloads.
4. **Form Validation**: Validate required fields (`studentName`, `studentId`, `department`, `yearOfStudy`, `serviceType`) and show clear inline validation errors.
5. **Queue Ordering**: Maintain first-come, first-served ordering based on `createdAt` / token sequence.
6. **Queue Status Management & Current Serving Updates**: Allow admins to move a token to `Currently Serving` or `Completed` and call the next waiting token while ensuring only one token is `Currently Serving` at any time.
7. **Dashboard Statistics**: Compute total, waiting, currently serving, and completed counts dynamically from persisted queue state on both Student and Admin dashboards.
8. **Admin Actions**: Wire working handlers for **Call Next Token**, **Mark Serving**, **Mark Completed**, and **Reset Sample Queue**.
9. **Empty, Error & Edge States**: Handle cases where no active token exists on `MyToken`, when the queue is empty, or when `LocalStorage` contains malformed JSON.
10. **UI & Responsive Styling**: Upgrade the intentionally minimal CSS into a clean, accessible, mobile-friendly layout with distinct status badges and clear spacing.

---

## 12. Queue Data Model

Every queue entry uses the following structure (defined in `src/data/sampleQueue.js`):

```js
{
  id: 'tok-104',                              // Unique string identifier
  tokenNumber: 'ST-004',                      // Sequential display token number
  studentName: 'Sneha Kulkarni',              // Full name of the student
  studentId: 'IT2024022',                     // Campus student ID
  department: 'Information Technology',       // Academic department
  yearOfStudy: '1st Year',                    // Year of study from token form
  serviceType: 'Stationery Purchase',         // Service category
  description: '2 ruled notebooks',           // Optional request notes
  status: 'Waiting',                          // 'Waiting' | 'Currently Serving' | 'Completed'
  createdAt: '2026-03-10T09:26:00.000Z'       // ISO 8601 creation timestamp
}
```

Core required fields: `id`, `tokenNumber`, `studentName`, `studentId`, `department`, `serviceType`, `status`, `createdAt` (plus optional `yearOfStudy` and `description` captured by the token form).

### Service Categories

- `Photocopy`
- `Printing`
- `Binding`
- `Stationery Purchase`
- `Other`

### Queue Statuses

- `Waiting`
- `Currently Serving`
- `Completed`

---

## 13. Token Generation Workflow

1. Student opens the **Generate Token** page (`/generate`).
2. Student fills in Name, Student ID, Department, Year of Study, Service Required, and an optional Description.
3. On submission, the app validates all required fields and displays helpful error messages if anything is invalid or missing.
4. A new unique `tokenNumber` is generated sequentially from the current queue.
5. The new entry is created with `status: 'Waiting'` and `createdAt: new Date().toISOString()`.
6. The updated queue and active token ID are persisted to `LocalStorage`.
7. The student is notified or navigated to **My Token** (`/my-token`) to view their new token and queue position.

---

## 14. Queue Management Workflow

1. On first visit (when `LocalStorage` has no saved queue), the app seeds `LocalStorage` using `sampleQueue`.
2. **Queue Status** (`/queue`) reads the persisted queue and displays tokens clearly:
   - Highlights the `Currently Serving` token.
   - Lists `Waiting` tokens in first-come, first-served order.
   - Handles `Completed` tokens appropriately (e.g., separated, filtered, or removed from the active waiting list).
   - Optionally masks student names or IDs on the public display for privacy.
3. **My Token** (`/my-token`) reads the student's active token from `LocalStorage`, displays its current status, and shows how many waiting tokens are ahead of it.

---

## 15. Admin Workflow

1. Shop staff open the **Admin Dashboard** (`/admin`).
2. Summary cards show real-time counts derived from the persisted queue: Total Tokens, Waiting Tokens, Currently Serving Token, and Completed Tokens.
3. Staff can use **Call Next Token** to automatically mark the current serving token as `Completed` and promote the earliest `Waiting` token to `Currently Serving`.
4. Staff can also manually update individual rows via **Mark Serving** and **Mark Completed** controls.
5. Every admin status change immediately persists to `LocalStorage` and updates the dashboard statistics and tables.

---

## 16. Queue Business Rules

Participants must enforce these core business rules:

1. **Unique Token Numbers**: Each successful token request receives a unique token number.
2. **Initial Waiting Status**: New regular tokens are always added to the `Waiting` queue.
3. **First-Come, First-Served (FCFS)**: The waiting queue is processed in first-come, first-served order.
4. **Single Active Serving Token**: Only one token can have the status `Currently Serving` at a time.
5. **Completion Removal**: A `Completed` token is removed from the active waiting queue.
6. **Local Persistence**: Queue data and the student's active token must persist locally in `LocalStorage`.

---

## 17. Functional Acceptance Criteria

- [ ] Submitting the Generate Token form validates required inputs and rejects empty/invalid fields.
- [ ] Each valid submission creates a token with a unique sequential `tokenNumber` and `Waiting` status.
- [ ] Queue items and the active student token persist across browser refreshes via `LocalStorage`.
- [ ] `My Token` displays the newly created token with formatted date/time and current queue position, plus a clear empty state when no token exists.
- [ ] `Queue Status` orders waiting tokens FCFS, distinguishes `Currently Serving`, and excludes `Completed` tokens from the active waiting queue.
- [ ] `Admin Dashboard` accurately calculates Total, Waiting, Currently Serving, and Completed statistics.
- [ ] Admin controls (**Call Next Token**, **Mark Serving**, **Mark Completed**, **Reset Sample Queue**) update queue state, enforce the single `Currently Serving` rule, and persist changes.
- [ ] Application layout is clean, readable, and responsive on both desktop and mobile viewports.

---

## 18. Suggested Development Order

1. **Data & Persistence Layer (`src/services/queueStorage.js`)**: Implement safe `LocalStorage` read/write/reset helpers and sequential `generateNextTokenNumber`.
2. **Token Request & Validation (`TokenForm.jsx`, `GenerateToken.jsx`)**: Add input validation, token creation, and redirect/confirmation to `MyToken`.
3. **Active Token View (`MyToken.jsx`, `TokenCard.jsx`)**: Load the student's persisted token, compute queue position, format timestamps, and add empty states.
4. **Queue Display & Ordering (`QueueStatus.jsx`, `QueueTable.jsx`)**: Implement FCFS sorting, active vs. completed separation/filtering, and optional student identifier masking.
5. **Admin Controls & Statistics (`AdminDashboard.jsx`, `Dashboard.jsx`)**: Implement dynamic stats, single-serving enforcement, and Call Next / status transition handlers.
6. **UI Polish & Responsiveness (`src/index.css` & components)**: Improve visual hierarchy, status badges, spacing, form feedback, and mobile navigation.

---

## 19. GitHub Collaboration Readiness & Contribution Guidelines

The repository is structured so team members can divide work cleanly with minimal merge conflicts:

- **Member 1 — Storage & Token Generation**: `src/services/queueStorage.js`, `src/components/TokenForm.jsx`, `src/pages/GenerateToken.jsx`
- **Member 2 — Student Token & Queue Display**: `src/pages/MyToken.jsx`, `src/components/TokenCard.jsx`, `src/pages/QueueStatus.jsx`, `src/components/QueueTable.jsx`
- **Member 3 — Admin Dashboard & Statistics**: `src/pages/AdminDashboard.jsx`, `src/pages/Dashboard.jsx`, `src/components/StatCard.jsx`
- **Member 4 — UI/UX & Responsive Styling**: `src/index.css`, `src/components/Navbar.jsx`, `src/pages/About.jsx`

### Branch & Pull Request Workflow

1. Create a feature branch from `main` (e.g., `feature/token-generation`, `feature/admin-controls`).
2. Search for `TODO:` comments in your assigned files to locate starter placeholders.
3. Keep commits small and descriptive.
4. Run `npm run build` before opening a Pull Request to verify there are no compilation errors.
5. Request a teammate review before merging into `main`.

---

## 20. Testing Instructions

1. **Install & Build Check**:
   ```bash
   npm install
   npm run build
   ```
   Confirm that the build succeeds with zero errors.
2. **Route & Navigation Check**:
   Run `npm run dev` and manually verify every navigation link:
   - `/` (Dashboard)
   - `/generate` (Generate Token)
   - `/my-token` (My Token)
   - `/queue` (Queue Status)
   - `/admin` (Admin Dashboard)
   - `/about` (About)
3. **End-to-End Manual Verification (once features are implemented)**:
   - Submit empty form fields on `/generate` and confirm validation errors appear.
   - Submit a valid token request, confirm a unique sequential token is created, and reload the browser to verify `LocalStorage` persistence.
   - Check `/my-token` for the newly created token and queue position.
   - Open `/admin`, click **Call Next Token** and row action buttons, verify only one token is `Currently Serving` at a time, and confirm `/queue` and `/` reflect the updated counts and statuses.
