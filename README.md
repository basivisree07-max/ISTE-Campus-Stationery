# Campus Stationery & Print Shop

One React 19, Vite 8 and Tailwind CSS v4 app combining the Zapline visual design with the Campus Stationery Queue Management System. Data is stored in browser LocalStorage; no backend is required. Student and admin sign-in are demo-only and accept any non-empty ID plus a password of at least four characters.

## Setup

```bash
npm install
npm run dev
```

Run checks with:

```bash
npm run lint
npm run test
npm run build
npm run preview
```

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Original 3D book landing and login entry points |
| `/login/student` | Public | Student login card |
| `/login/admin` | Public | Admin login card |
| `/student` | Student | New print order and active queue preview |
| `/generate` | Student | Full queue-token request form |
| `/my-token` | Student | Active token, position, estimate and turn alert |
| `/queue` | Student or admin | Masked, searchable queue status |
| `/admin` | Admin | Queue statistics and status controls |
| `/about` | Public | Services, rules, privacy and estimate details |
| `/display` | Public | Full-screen TV view of the serving token and next five |

Unauthenticated protected routes redirect to the role login. A student opening `/admin` is redirected to `/student`. Sign out clears the demo session. Refresh and direct route entry work through Vite's SPA fallback.

## Queue model

Queue entries use a unique `id`, sequential `tokenNumber` (`ST-###`), student fields, `serviceType`, `status` (`Waiting`, `Currently Serving`, `Completed`) and ISO `createdAt`. Optional fields include `description`, `item`, `copies`, `finish`, priority request/approval flags, `startedAt` and `completedAt`. Existing records without optional fields continue to load.

Queue processing is FCFS by creation time and token sequence. Approved priority entries are sorted before regular entries while preserving FCFS within each group. Only one token can be marked Currently Serving. Call Next completes the current token and promotes the earliest waiting token. Wait estimates use completed service durations when available and service-specific defaults otherwise.

`queueStorage.ts` owns safe seeding, parsing, numbering, ordering, persistence and status transitions. `useQueue.ts` refreshes same-origin tabs through the storage event and BroadcastChannel.

## Structure

```text
src/
  components/   AppShell, LoginPortal, TokenForm, TokenCard, QueueTable, StatusBadge, StatCard
  data/         books.ts (Zapline landing) and sampleQueue.ts (queue model and seed data)
  hooks/        useQueue.ts
  pages/        StudentDashboard, GenerateToken, MyToken, QueueStatus, AdminDashboard, About, Display
  services/     queueStorage.ts and queueStorage.test.ts
  App.tsx       Landing experience and route wiring
  index.css     Zapline visual system plus scoped inner-page selection/focus rules
```

## Demo checks

1. From `/`, choose Student Login and sign in with any ID and a four-character password.
2. Create a print order from `/student`; confirm a new `ST-###` token appears and the active token is saved.
3. Submit the Generate form and check field-level required errors, `/my-token`, and `/queue`.
4. Open `/admin` in a separate tab, call next, mark a token serving/completed and check that other tabs update.
5. Visit `/display`, refresh it directly, and confirm the current and next tokens render with masked details.
6. Sign out, use Admin Login, verify admin actions, then open `/about`.

The queue is local to one browser profile and does not sync across devices. The demo login is not authentication. Notification alerts require browser permission. The visual landing and login card are designed to remain unchanged; inner routes use the Zapline paper palette, typography, pills and soft card treatments.
