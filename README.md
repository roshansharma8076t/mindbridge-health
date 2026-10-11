# MindBridge Health

A demo-ready React + TypeScript + Tailwind CSS healthcare-tech web application based on the supplied MindBridge Health feature specification.

## Run

```bash
npm install
npm run dev
```

Then open the local Vite URL in your browser.

## Deploy to Vercel

Import this repository in Vercel and use the Vite preset, or configure the project with:

- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

The app is a client-side demo and does not require environment variables. Do not upload local `.env` files or add real resident or clinical information to the demo.

## Included demo flows

- Landing page with four product layers and product flow
- Demo role selection: Resident, Care Staff, Family, Administrator
- Dedicated role-based demo sign-in screen. It opens local demo workspaces only; it does not authenticate accounts or collect passwords.
- Resident dashboard, playable picture matching, pattern matching, word building, sequencing and reminiscence activities, music UI, shared memories
- Memory Assistance with local family photo/name/relationship profiles, a user-entered personal information card, daily reflection exercise, journal, and familiar-place/routine reminders
- Care Hub with recurring task reminders, caregiver-verified medicine records, dose tracking, progress summaries, appointment scheduling and demo care-team contacts
- Family Caregiver Mode with shared reminder status, overdue and missed-dose flags, upcoming appointments, and local add/edit actions
- Optional location sharing guarded by separate resident and caregiver consent plus a resident-initiated location request
- Staff dashboard, resident search/filter, resident profiles, analytics, care plans export, trend alerts, training, devices, staff roles, settings
- Family dashboard, notifications, memory library and local photo/audio upload previews
- Admin dashboard, searchable user profiles with account and engagement charts, privacy/settings UI, multi-site analytics, devices, staff and tier-management UI
- Responsive sidebar/mobile navigation
- Accessibility-friendly large controls, high contrast and a reduced-motion preference saved in the browser
- User notification and administrator demo preferences save locally in the current browser; they do not send notifications or change real accounts, permissions, or security controls
- Mock/local data only; no real clinical diagnosis, payments or compliance certification claims
- Care Hub data is stored in browser local storage. Reminders, caregiver alerts, phone/video calls and report delivery are not connected to live services; contact numbers are fictional demo numbers. Medicine instructions must be entered and verified by a doctor or pharmacist.
- Caregiver Mode is a shared-browser simulation, not remote account-to-account syncing. Location sharing requires both demo consent switches and a separate resident action, but coordinates remain on the current device and are not sent to a caregiver or server.
- Memory Assistance profiles, journal entries, personal information, and exercise completion are stored in this browser only. Routine reminders are shared with Care Hub on this device; no external reminders are sent.
