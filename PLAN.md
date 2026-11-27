# AnomalVet: PLAN.md (v2.0)

> Two-sided pig farm platform: a farm side (camera-based cage monitoring, auto-detected anomalies, feeding records, email-style reports to the clinic) and a clinic/store side (clients, inventory, incoming reports, vet profile, chat). Responsive for phone, tablet and laptop.

Claude: read this file and `CLAUDE.md` at the start of every session. At the end of every phase, deliver the three outputs in Section 0.

## 0. What every phase delivers (the output contract)

After each prompt in `PROMPT.md`, Claude outputs all of these, in this order:

| # | Output | Rule |
|---|---|---|
| 1 | `anomalvet_P{n}_2.0.zip` | The **full web app** at the end of that phase, files at the zip root (same layout as the repo). No `node_modules`, no `dist`, no `.DS_Store`. A phase that is re-run to fix problems uses `2.0.1`, `2.0.2` and so on (`anomalvet_P2_2.0.1.zip`). |
| 2 | `PLAN.md` | The **complete updated file** (not a diff): phase status in Section 18, Section 20 (Environment State) and a new row in Section 22 (Progress Log) filled in, ticked boxes in Section 19. Also copied inside the zip at the root. |
| 3 | `CHANGES_P{n}.md` | What changed since the previous zip: **Added**, **Changed**, **Removed** (files and folders, one line of reason each), plus a **GitHub upload list** and a **Delete in GitHub list**. Also copied inside the zip at `docs/CHANGES_P{n}.md`. Format in `CLAUDE.md`. |

Then a numbered **Manual Steps** list (each step with a "verify" line), a short **assumptions** list, and a plain statement of what was verified in the sandbox and what the user must verify.

`n` is the phase number (P1 to P6). Example: Phase 2 gives `anomalvet_P2_2.0.zip`, `PLAN.md`, `CHANGES_P2.md`.

## 1. What this is

AnomalVet is the software side of a pig cage monitoring system with **two roles**:

- **Pig Farm (the raiser):** watches cages through cameras, sees auto-detected anomalies, sets feeding times and gets notified, writes email-style reports to clinics and stores, finds clinics and stores, and chats with them.
- **Clinic account (clinic, store or both):** manages its clients, its inventory, the reports it receives, the veterinarian profile and availability, and chats with farms.

**Sensing is camera only.** There is **no thermal (temperature) and no humidity** sensing. The camera gives: movement activity, audio (for coughing patterns), visual anomaly detection (for example bruise and wound), and feeding start and end times.

**This build is a showcase demo.** Seeded, synthetic data stored locally in the app. No backend, no database, no real camera feed, no real detection, no real messages, no network use. Deployed on GitHub Pages. The camera panels show **real photos supplied by the user** (stills, labeled as demo snapshots, never as live).

Sources for this version: the client's handwritten notes (`AnomalVet_Changes.pdf`, 2 pages: page 1 farm-side changes, page 2 "Veterinary screen" sketches), the user's own recollection of the client conversation (laptop, tablet and phone support, real pictures, no thermal or humidity), and the earlier sketch behind v1.1.

## 2. Client requirements and how this plan handles them

| Client requirement (source) | Decision in this plan |
|---|---|
| Feeding schedule: morning and afternoon, typed by the raiser, with a notification (notes p1) | Feeding schedule card on Farm Home, two time inputs (defaults 7:00 AM and 4:00 PM). In-app notification at each time. Section 13 |
| Time feeding started and ended, recorded automatically by the camera (notes p1) | Feeding sessions table, written by the demo simulator and labeled "Detected by camera (simulated)". Feeding log on Cages |
| No thermal and no humidity. Camera sensor: movement activity, audio for coughing pattern, anomaly detection like pasa and sugat (notes p1) | Temperature and humidity removed everywhere. Signals are activity, cough events, feeding sessions and visual detections |
| Activity = how active the pig is: highly active or inactive (notes p1) | Activity index with three labels: Highly active, Normal, Inactive |
| Data goes to a database, then a "data hub" for reporting and charting (notes p1, partly illegible) | A **Data hub** section on Cages with 7-day and 30-day charts of activity and feeding. Marked as an addition to confirm |
| Change "Open anomalies" to **Auto Detected Anomalies**. None detected shows "No anomaly detected". Otherwise a list per cage: Pasa (violet marks with dark spot), Inactive (barely moves), No eating for 24 hrs (with eat times), Other: specify. Bold the labels (notes p1) | Section 10, Auto Detected Anomalies. "Pasa" is shown as "Bruise (pasa)" and "Sugat" as "Wound (sugat)". Detection labels describe what is seen, never a disease |
| Severity, "make it detected" (notes p1). User confirmed: **do not remove it** | Severity stays (Routine or Urgent) and is **suggested automatically** from the cage status and anomaly confidence. The raiser can change it. Section 12 |
| Veterinarian availability: Online (off-site) or Offline (on-site) with the shop name. "Veterinarian: not available" when none (notes p1, p2) | Three availability states, set on the clinic account and shown on the farm side. Section 11 |
| "Attach snapshot" becomes "Attached image" (notes p1) | Attachments in the report composer: images and files |
| Fix the preview, bold section headings (notes p1) | Report preview with bold section headings, rendered as text, never as HTML |
| Role-based access: Pig Farm (Home, Cages, Reports, Care & Supplies) and Clinic account (notes p1, p2) | Two roles with route guards. Demo role chooser after the splash. Section 6 |
| Care & Supplies: clinic and store cards (AgriVet style) with View, open hours, address, services offered, email, phone, then a tab display (notes p2) | Section 10, Care & Supplies |
| Clinic account tabs: Client, Inventory, Report, Vet Profile, Chat (notes p2, user's reading) | Section 11 |
| Email-style report: To (scroll list of shops), Subject (scroll type: Anomaly findings, Availability of medicine, Others with manual text), From (the raiser), Date (auto), message, attachments (user, this chat) | Section 12. To allows **many recipients** (user confirmed) |
| Portable on laptop, tablet and phone (user) | Three layout tiers. Section 8 |
| Real pictures when seeing the pigs (user) | User-supplied photos, local files, with fallback. Section 9 |

## 3. Scope

### In scope

- Splash, role chooser, then the Farm shell or the Clinic shell, at final visual quality on phone, tablet and laptop.
- Farm: Home, Cages, Reports, Care & Supplies (plus chat reachable from Reports and Care & Supplies, and a notification bell).
- Clinic: Clients, Inventory, Reports, Vet Profile, Chat.
- Simulated live stream of camera signals, simulated detection, simulated report gateway, simulated chat replies.
- Presenter panel (Demo tools) with scenarios and Reset demo.
- Loading, empty and error states on every data call.
- `docs/DEMO_SCRIPT.md`, GitHub Pages deploy via GitHub Actions.

### Out of scope

Real login and accounts (the role chooser is a demo selector), any real message, email, SMS or push notification, real camera, video, streaming or detection, real sensor data, diagnosis or treatment advice, dosage, a map, PWA and offline mode, a Filipino UI, an audit log screen, payments or ordering, and any backend.

### Additions beyond the client notes (marked to confirm)

1. Notification bell (in-app only) listing feeding time, detections, report delivery, new chat messages, new incoming reports.
2. Data hub section on Cages (7-day and 30-day charts).
3. Farm-side read-only **Products** tab on a store's detail page, fed by that store's inventory.
4. Chat entry points on Care & Supplies detail and on sent reports (no extra tab).
5. Clinic Clients tab shows each client farm's report history.

## 4. Hard rules (never break)

1. **No secrets, no real personal, farm, clinic or store data.** Synthetic data only. Farm "Demo Farm". Providers carry "(placeholder)". Phones `0000 000 0000 (placeholder)`, emails `demo@example.com (placeholder)`, addresses "Street address (placeholder)". "AgriVet Trading" from the notes is shown as "Demo Agrivet Trading (placeholder)".
2. **No real messages.** Reports and chat run on simulated gateways. Every send result, delivery status and chat reply is labeled **Simulated**. The app has no outbound path.
3. **Demo is never presented as live.** Demo banner on every screen. Every camera photo is labeled "Demo snapshot. Not a live feed." Nothing claims a connection to a real camera, sensor, detection model, veterinarian or clinic.
4. **No diagnosis, no treatment, no medicine advice.** The app never names a disease as a finding and never gives a treatment, medicine recommendation or dosage. Detections are **observed signs**. Flags carry "Possible anomaly (demo). Not a diagnosis. Consult a veterinarian." Inventory lists product names and stock only, with no dosage or use fields. "Availability of medicine" is a question the raiser asks a store, never advice from the app.
5. **The app suggests, the raiser sends.** Nothing is sent without review and confirmation.
6. **Every value shows its age.** Readings, detections and feeding records carry a timestamp. Stale and Offline are marked with icon and text. A stale value is never drawn as live.
7. **Status is never color alone.** Always icon plus text. Brand pink never means status.
8. **Not a veterinary finding.** The cage status badge is labeled "Cage status (demo thresholds)". The suggested severity is labeled "Suggested from demo thresholds".
9. **Thresholds and timing are settings, not code.** Read from seed settings through the data layer, labeled **defaults, pending veterinary confirmation**.
10. **No hard-coded UI text.** All text from `src/strings/en.js`. Scripted chat replies and report wording are data.
11. **Screens go through the data layer.** Components never import seed files or `localStorage`.
12. **No network.** Only the app's own static files. No CDN fonts or scripts, tiles, analytics. Browser storage is versioned (`anomalvet.demo.v2`), wrapped in try/catch, and the app works without saving if storage is blocked.
13. **Plain text only.** User-entered text (messages, report text, file names, inventory names) is rendered as text. No `dangerouslySetInnerHTML`. Bold headings are React elements.
14. **Logos are used as supplied.** No redrawing, recoloring or stretching. Missing logo gives a plain text wordmark marked TEMP.
15. **Photos are user-supplied only.** Claude never draws, generates, or downloads a pig picture, and never draws boxes, labels or overlays on a photo. Missing photo gives the placeholder icon.
16. **Consequential actions confirm first.** Reset demo, Send report, Delete inventory item.
17. **Layouts work on all three tiers.** Phone, tablet, laptop. Touch targets at least 44 px.
18. **Role access is enforced in the UI.** A Farm user cannot open Clinic routes and the reverse (the demo guard redirects). This is a demo guard, not security, and the UI says the real app will use sign-in.

## 5. Stack

| Layer | Choice |
|---|---|
| App | React + Vite, `HashRouter` |
| Charts | Recharts (Cages tab only) |
| Styling | Plain CSS with variables in `src/styles/tokens.css` |
| Text | `src/strings/en.js` (UI), scripted replies and report wording as seed data |
| Data | `src/lib/data/`: one `demo` source with seeds, deterministic generator, simulated stream, simulated detection, simulated gateways |
| Hosting | GitHub Pages via GitHub Actions (`npm install`, `VITE_BASE=/${{ github.event.repository.name }}/`), unchanged from 1.1 |
| Not used | Supabase, PWA, service worker, i18n library, map library, Tailwind, any CDN, any new dependency |

Dependencies stay: `react`, `react-dom`, `react-router-dom`, `recharts`, `vite`, `@vitejs/plugin-react`. Ask before adding any. `package.json` version becomes `2.0.0` in Phase 1.

## 6. Roles, routes and navigation

**Flow:** Splash (logo, simulated start-up checklist, skippable) then **Role chooser**: two large cards, "Pig Farm" and "Clinic account", with the note "Demo role selector. The real app will use sign-in." The chosen role is remembered in `anomalvet.demo.v2`. Role can be switched from the top bar chip or from Demo tools.

| Role | Tabs (in order) | Routes |
|---|---|---|
| Pig Farm | **Home, Cages, Reports, Care & Supplies** | `#/farm/home`, `#/farm/cages?cage=c2`, `#/farm/reports`, `#/farm/care`, `#/farm/care/:providerId`, `#/farm/chat?with=:providerId` |
| Clinic account | **Clients, Inventory, Reports, Vet Profile, Chat** | `#/clinic/clients`, `#/clinic/inventory`, `#/clinic/reports`, `#/clinic/profile`, `#/clinic/chat` |

- Default landing: Farm goes to Home. Clinic goes to Reports (the inbox). The notes' "Clinic Home" is treated as the shop card at the top of Vet Profile (assumption, Section 21).
- Unknown or wrong-role routes redirect to the role's landing.
- The demo Clinic account is **"Demo Agrivet Trading (placeholder)"**, a combined clinic and store, so all five tabs apply.
- Top bar, Farm: farm name, role chip, bell, time and date. Top bar, Clinic: account name, role chip, bell, time and date.
- Demo banner under the top bar on every screen, for both roles.

## 7. Theme and brand

Light pink and white, from 1.1. Brand colors never mean status. All colors are CSS variables in `src/styles/tokens.css`. No dark theme. The app name text is `AnomalVet` from the strings file.

Tokens from 1.1 stay unchanged (pink scale, ink, line, surfaces, status normal/watch/alert, freshness, demo banner). **Added in Phase 1** (authorized here, so no need to ask):

```css
--avail-online-fg: #1B7A3A;   /* Online (remote) */
--avail-onsite-fg: #1F5FA8;   /* On-site */
--avail-off-fg:    #5B6770;   /* Not available */
```

Availability badges are icon plus text in a bordered chip. Inventory stock chips (In stock, Low, Out) reuse the normal, watch and alert tokens with three distinct icons plus text. Verify contrast (4.5:1 text, 3:1 icons and borders) for the new tokens.

Logos in `public/brand/`: `anomalvet-logo.png` (splash and role chooser), `anomalvet-mark.png` (sidebar top, phone top bar), `favicon.png`. In 1.1 the logo and mark are the same file at different sizes. Used as supplied.

## 8. Responsive layout (three tiers)

| Tier | Width | Navigation | Notes |
|---|---|---|---|
| Phone | below 768 px | Top bar and **bottom tab bar** (Farm 4 tabs, Clinic 5 tabs, icon plus short label) | Cards in one column. Drawers become full-height sheets. Target 360 to 430 px. No horizontal page scroll at 360 px |
| Tablet | 768 to 1023 px | **Icon rail** sidebar about 84 px (icon above label) | Two-column grids where useful. Drawers are right-side panels about 420 px. Portrait 768 x 1024 and 820 x 1180 |
| Laptop and up | 1024 px and above | **Full sidebar** about 220 px | Target 1366 x 768 and 1920 x 1080. Content max width about 1440 px, centered. Tablet landscape (1024 x 768) uses this tier |

Implementation: CSS media queries and variables only, no device sniffing. Both navs can exist with CSS showing the right one. Controls at least 44 px, keyboard reachable, visible focus. Layout is checked at 360, 390, 430, 768, 820, 1024, 1366 and 1920 px. The Demo tools button sits at the bottom of the sidebar (tablet and laptop) or in the top bar (phone).

## 9. Photos and camera panels

- The user supplies real photos. Files go in `public/media/`:

| File | Used for |
|---|---|
| `cage-c1.jpg`, `cage-c2.jpg`, `cage-c3.jpg` | Camera snapshot per cage (if only one photo is supplied, it is used for all three and Claude says so) |
| `anomaly-bruise.jpg` | Snapshot attached to the Bruise (pasa) detection (optional) |
| `anomaly-wound.jpg` | Snapshot attached to the Wound (sugat) detection (optional) |

- Claude resizes and compresses supplied photos in the sandbox to JPEG, about 1280 px wide at most, each about 200 KB or less, total media about 1.5 MB or less. This is a build step, not a runtime dependency. Originals are not put in the repo.
- Every photo has `alt` text, width and height set, and `loading="lazy"` where below the fold.
- Caption on every photo: **"Demo snapshot. Not a live feed."** Camera state is shown beside it, Online or Offline, with icon and text.
- **Offline camera:** no photo, camera-off icon and "No camera signal".
- **Missing file:** the placeholder icon from 1.1 with "Photo not supplied (demo)". No broken-image icon.
- No overlays, boxes, labels or detection graphics are drawn on photos. Photos are shown as supplied.
- The user is responsible for the photos: no people or faces, no farm signs, no identifying tags, and they have the right to use them. Claude never downloads stock photos.
- Photo locations: Home row (small thumbnail), Cages (large 16:9), anomaly cards (snapshot thumbnail), report attachments (user-chosen files).

## 10. Farm screens

### Home

- Header "Cages" with summary: "3 cages, 30 pigs, 1 auto-detected anomaly".
- **Feeding schedule card** (top, small): Morning time and Afternoon time as time inputs typed by the raiser (defaults 7:00 AM and 4:00 PM), a Save button, and today's feeding status per slot (Waiting, Started at 7:05 AM, Done 7:31 AM, Not detected yet).
- **Cage rows C1, C2, C3** (short label left, wide card right; on phone the label sits on top). Each card shows:
  - **Cage information:** cage name, status badge ("Cage status (demo thresholds)"), freshness badge, activity label and index, last feeding (start and end), cough events in the last hour, Auto Detected Anomalies count, camera state, small camera photo thumbnail.
  - **Pig information:** pig count, average weight, age range, **View pigs** drawer (tag, sex, age in weeks, weight in kg, status Normal or Check).
  - Tapping the row or **Open camera** goes to Cages with this cage selected.
- **Report suggestion banner** when a cage reaches Watch or Alert, or returns to Normal after a report. **Prepare report** opens Reports with the email prefilled.
- Empty, loading and error states.

### Cages

- **Cage dropdown** at the top, kept in the URL.
- **Camera panel:** large 16:9 demo snapshot (Section 9) with state.
- **Readings card:** activity index and label, cough events per hour, last feeding, each with age and freshness badge. **No temperature or humidity.**
- **Auto Detected Anomalies card** (formerly "Open anomalies"):
  - None: "No anomaly detected".
  - Otherwise a list for the cage. Each item has the **bold label**, a one-line description, detected time, pig tag if known, confidence, optional snapshot thumbnail, the line "Possible anomaly (demo). Not a diagnosis. Consult a veterinarian." and a **Prepare report** button.
  - Catalog: **Bruise (pasa)**: violet marks with a dark spot. **Wound (sugat)**: visible break or mark on the skin. **Inactive**: barely moves. **No eating for 24 hrs**: with the last recorded eat times. **Coughing pattern**: repeated coughing sounds (from audio). **Other**: free text note.
- **Feeding log card:** today's and recent sessions: slot, started, ended, duration, "Detected by camera (simulated)".
- **24-hour trend:** activity index line with Watch and Alert threshold lines, labeled.
- **Data hub card (addition to confirm):** range toggle 7 days or 30 days. Two small charts: daily average activity, and feeding duration per day (morning and afternoon). Labeled demo data.
- Layout: PC and tablet landscape about 2/3 camera and trend, 1/3 cards. Tablet portrait and phone stack.

### Reports

- Title "Reports". Top: **New report** button opens the composer (Section 12). Below: **Sent reports** list (time, subject, severity, recipients and their status, attachment count). Tap a row for the full email view and the delivery status per recipient, plus **Chat** button per recipient.
- Empty, loading and error states.

### Care & Supplies

- Replaces the 1.1 Vet tab. Two sections, **Clinics** and **Stores**. A combined provider appears in both with kind chips.
- **Provider card** (as sketched): name, kind chips, open hours, address, services offered, email, phone (plain text, not links), vet availability summary, and a **View** button.
- **Detail page** (`#/farm/care/:providerId`) with a **tab display**: **Clinic** tab (veterinarians each with availability badge and shop name, services, hours), **Store** tab (store info and **Products**, read-only, "Updated 12 min ago"). A tab is hidden if the provider is not that kind. Buttons: **Message** (opens chat), **Send report** (opens composer with this provider in To).
- Availability states (icon plus text, set on the clinic account): **Online (remote)**, **On-site at {shop name}**, **Not available**. When a clinic has no available vet the card says "Veterinarian: not available".
- Note on every provider: "Demo: these details are placeholders. Replace with verified real information."

### Chat (farm side)

Not a tab. Opened from a provider detail or a sent report. A conversation view with that provider (Section 13, Chat).

## 11. Clinic screens

All clinic data is placeholder. The demo account is "Demo Agrivet Trading (placeholder)".

- **Clients:** cards or table of client farms (Demo Farm, Demo Farm B (placeholder), Demo Farm C (placeholder)): name, contact (placeholder), cages, last report time, unread count (with text, not color alone). Detail drawer: report history with that farm and an **Open chat** button.
- **Inventory:** items with name (placeholder), category (Feed, Supplements, Supplies, Medicine), unit, quantity, stock chip (**In stock**, **Low**, **Out**, icon plus text), updated time. Actions: plus and minus, **Set quantity**, **Add item** (name, category, unit, quantity, low-at level), **Delete** (confirm). No dosage, usage or treatment fields exist. Category filter and search by name. Medicine items use neutral placeholder names such as "Medicine item A (placeholder)", never real brands.
- **Reports (inbox):** list of received reports, newest first, unread marked with the text **New**. Detail in an email layout: From, To, Subject, Date, Severity, Message, Detected anomalies (if included), attachments (name and size, image thumbnails this session only). **Reply via chat** button. Master-detail on tablet and laptop, full-screen detail on phone. Empty state "No reports yet".
- **Vet Profile:**
  - **Shop card** (the notes' "Clinic Home"): shop name, kind chips, open hours, address, services offered, email, phone, all editable text inputs.
  - **Veterinarian cards:** name, shop name, and an **Availability** control with three options: **Online (remote)**, **On-site**, **Not available**. Changes apply at once and show on the farm side with "Updated just now".
- **Chat:** list of conversations (client farms) and the conversation view. Chat banner "Simulated chat. No real messages are sent."
- Clinic shows no cameras and no live farm data. Farms share information only through reports.

## 12. Report composer (email format)

Opened from Reports (**New report**), from Home or Cages (**Prepare report**), or from a provider (**Send report**).

```
To:        [ multi-select, scrollable list of clinics and stores, shown as chips ]
Subject:   [ Anomaly findings | Availability of medicine | Others ]
           Others: a text box appears; the raiser types the concern
Severity:  ( ) Routine  ( ) Urgent      Suggested from demo thresholds. You can change it.
From:      Demo Raiser (placeholder), Demo Farm        (auto, not editable)
Date:      26 Nov 2026, 6:58 PM                         (auto, not editable)
---------------------------------------------------------------
Message / content  [ multi-line text ]
[ Attach image or file ]   [ Include detected anomalies ]   [ Preview ]   [ Send report (simulated) ]
```

- **To:** one or more recipients (user confirmed). At least one is required. Each shows its kind chip and vet availability. Pick via a scroll list with search.
- **Subject:** the three options. Others requires typed text. The subject line shown in lists is the option name, or the typed text for Others.
- **Severity:** kept (user confirmed). Default is suggested: **Urgent** when the related cage is at Alert or an included anomaly has confidence 80 percent or more, otherwise **Routine**. Always editable. Suggestion text: "Suggested from demo thresholds. Not a veterinary finding."
- **From and Date:** automatic. Date is generated at the moment the composer opens and again at send. Time zone Asia/Manila, 12-hour.
- **Include detected anomalies** (default for "the report on their screen"): adds the cage's Auto Detected Anomalies (label, time, pig, confidence, snapshot) into the message as a formatted block. Still editable text. When opened from Prepare report, the cage's anomalies and snapshot are already included and Subject is Anomaly findings.
- **Attach image or file:** up to 5 files, up to 2 MB each. Images show thumbnails (session only, object URLs revoked afterward). Only metadata (name, type, size) is saved. Nothing is uploaded. File names render as text.
- **Preview:** shows the report as the clinic will read it, with **bold section headings** (To, Subject, Severity, From, Date, Message, Detected anomalies, Attachments), as text in a styled box, updating live. Bold is made with elements, not HTML strings. Preview sits beside the form on laptop and tablet landscape, below on tablet portrait and phone.
- **Send:** confirmation dialog shows recipients, subject, severity and the full preview. After confirming, a **delivery panel** shows one row per recipient: Queued, Sent, Delivered, each labeled **Simulated**. The report then appears in Sent reports, and in the clinic inbox if Demo Agrivet Trading is a recipient (and a bell notification appears for the clinic role).
- Validation: at least one recipient, a subject (and text for Others), and either a message or included anomalies. Messages are plain text, up to 2000 characters.
- Reports never contain diagnosis, treatment or dosage text from the app. The "Availability of medicine" subject is a plain question the raiser types.

## 13. Core logic

### Camera signals (per cage)

| Signal | Source (simulated) | Notes |
|---|---|---|
| Activity index | Camera movement, 0 to 100 | Labels: **Highly active** at or above `activity_high`, **Inactive** below `activity_watch`, else **Normal**. Higher by day, lower at night |
| Cough events | Camera audio | Count per 10 minutes, shown as events in the last hour |
| Feeding sessions | Camera | Started and ended times, written automatically |
| Visual detections | Camera | Bruise, wound, inactive, no eating, coughing pattern, other. Become anomalies |

There are **no temperature or humidity fields anywhere** (data, settings, strings, charts, demo tools).

### Settings (defaults, pending veterinary confirmation)

`activity_watch` 35, `activity_alert` 20, `activity_high` 75, `night_factor` 0.6, `feed_gap_watch_h` 12, `feed_gap_alert_h` 24, `cough_watch_per_h` 6, `cough_alert_per_h` 15, `feed_grace_min` 30, `stale_multiplier` 3, `heartbeat_limit_s` 600, `is_confirmed` false. The cough values are Claude's own defaults and are flagged as such in the labels.

### Cage status tier

Worst tier across: activity (below `activity_watch` is Watch, below `activity_alert` is Alert, scaled by `night_factor` at night), hours since the last feeding ended (at or above `feed_gap_watch_h` is Watch, at or above `feed_gap_alert_h` is Alert), cough events in the last hour (at or above the watch and alert levels), and anomalies (any open auto-detected anomaly is at least Watch, one with confidence 80 percent or more is Alert).

### Freshness

`age = now - last_seen`. Live if age is at most `stale_multiplier x expected_interval_s`, Stale if older, Offline if older than `heartbeat_limit_s`. The age is displayed ("12 s ago").

### Feeding schedule and records

- The raiser types Morning and Afternoon times (stored per farm, `feeding_schedule`).
- When the Manila clock reaches a time, the demo source fires a **"Feeding time" notification** once per slot per day.
- The simulator then records a feeding session per cage: **started** a few minutes after the scheduled time, **ended** 18 to 32 minutes later, labeled "Detected by camera (simulated)". Real systems would write these from the camera.
- If a slot has no session started after `feed_grace_min`, the card shows "Not detected yet" and a notification is created. This alone does not change cage status.
- Hours since the last feeding drive the **No eating for 24 hrs** detection, listing the last recorded eat times.

### Auto Detected Anomalies

Created by the simulator (and by Demo tools scenarios) from the catalog in Section 10. Status values: `open`, `reported`, `resolved`. An anomaly can carry a snapshot reference. "No anomaly detected" is shown when a cage has no open anomalies.

### Report suggestion

A pure function of the latest cage status and the last report for that cage. Suggests when the status is Watch or Alert and no report was sent since the status last rose, and suggests a follow-up when the cage returns to Normal after a report.

### Severity suggestion

Section 12 rule, computed in `src/lib/report.js`.

### Report gateway (simulated)

On send, one delivery row per recipient is created as `queued`, moved to `sent` after a short random delay, then to `delivered`. Every status carries **Simulated**. The error toggle in Demo tools can force a failure state to show the error UI. The report is added to the clinic inbox store in the same data layer.

### Chat (simulated)

- Conversations are per farm and provider. Messages: sender, text (plain, up to 500 characters), time.
- Farm sends to Demo Agrivet Trading while the Farm role is active: after 3 to 6 seconds a **scripted reply** appears from "Dr. Demo Vet (placeholder)", labeled **Simulated reply**. Scripted replies are seed data and contain no diagnosis, treatment, medicine or dosage (for example: "Received your message. A veterinarian will review it. (simulated)").
- Clinic sends to the farm: the farm gets a bell notification and an unread marker, with no auto reply.
- A report-linked chat shows a chip with the report's subject and date.
- Unread is marked with text ("1 new") as well as any dot.

### Notifications (in-app only)

Bell with an unread count (number plus icon). Drawer or sheet listing items with time. Farm: feeding time, feeding recorded, anomaly detected, report delivered, chat message. Clinic: new report received, new chat message, availability changed (confirmation). No browser Notification API, no push.

### Storage

Seeds are bundled. Local changes (role, feeding schedule, reports, anomalies, inventory, availability, conversations, notifications read state, scenario state) are stored in `anomalvet.demo.v2`, every access in try/catch. The old `anomalvet.demo.v1` key is ignored (and removed if present). **Reset demo** clears the key and reloads the seeds. Attachment image previews are never stored.

### Time

Stored as UTC ISO strings, shown in Asia/Manila, 12-hour. Seed timestamps are generated relative to the load time with a deterministic seeded generator (same shape every load).

## 14. Seeded data

| Data | Seed |
|---|---|
| Farm | "Demo Farm"; raiser "Demo Raiser (placeholder)" |
| Cages | C1, C2, C3, 10 pigs each, expected interval 60 s, camera OK |
| Pigs | 30 synthetic pigs "PIG-C1-01" to "PIG-C3-10", mixed sex, 8 to 24 weeks, about 20 to 90 kg |
| Camera readings | 24 hours, every 10 minutes per cage: activity index, cough count. Two earlier dips shaped into past anomalies |
| Feeding schedule | Morning 7:00 AM, Afternoon 4:00 PM |
| Feeding sessions | 30 days, 2 per cage per day, today's only if already started |
| Daily summaries | 30 days per cage: average activity, cough total |
| Load-time state | **C1 Normal, C2 Watch, C3 Normal.** C2 has one open anomaly "Inactive", PIG-C2-04, confidence about 72 percent |
| Anomalies | 6: one open (above), five past (`reported` or `resolved`) over the last 7 days, using the catalog (bruise, wound, inactive, no eating, coughing, other), some with snapshot references |
| Providers | **p1** "Demo Agrivet Trading (placeholder)" (clinic and store, the clinic role's account), **p2** "Demo Veterinary Clinic (placeholder)" (clinic), **p3** "Demo Feed and Vet Supply Store (placeholder)" (store). Hours, address, services, email, phone all placeholders |
| Veterinarians | At p1: "Dr. Demo Vet (placeholder)" Online (remote) and "Dr. Demo Vet 2 (placeholder)" On-site. At p2: "Dr. Demo Vet 3 (placeholder)" Not available |
| Inventory | p1: about 10 items across Feed, Supplements, Supplies, Medicine (placeholder names), mixed stock including Low and Out. p3: about 6 items (read-only) |
| Clients | Demo Farm, Demo Farm B (placeholder), Demo Farm C (placeholder) |
| Reports | 6 past: 4 to p1 (mixed subjects and severities, some with attachment metadata), 1 to p2, 1 to p3 (availability). All `delivered`, some unread at p1 |
| Conversations | Demo Farm and p1: 3 messages. Others empty |
| Notifications | 2 read seed items per role |
| Scripted chat replies | A short list of safe, generic replies (seed data) |

All names and details are placeholders. The user replaces them later with verified real values (open item).

## 15. Demo tools (presenter panel)

Button at the bottom of the sidebar (tablet and laptop) or in the top bar (phone). Drawer, or full-height sheet on phone. Hidden if `VITE_DEMO_TOOLS=false` at build time (default true). Shows each cage's current simulated status. One tap each:

| Scenario | What the audience sees |
|---|---|
| **Switch role** | Toggles Pig Farm and Clinic account |
| **Anomaly in a cage** | Chosen cage (default C2) goes Watch to Alert over about 20 s: activity drops, an "Inactive" detection appears, banner suggests a report |
| **Detect bruise (pasa)** | A Bruise detection appears with the supplied snapshot, bell notification |
| **Detect wound (sugat)** | A Wound detection appears with the supplied snapshot |
| **Coughing spike** | Cough events rise, a Coughing pattern detection appears |
| **No eating for 24 hrs** | Last feeding moves back, detection appears with the eat times |
| **Feeding time now** | Notification fires, then a feeding session is recorded automatically in seconds (compressed time) |
| **Prepare report** | Opens the composer prefilled |
| **Back to normal** | Readings recover, detections resolve, follow-up suggestion |
| **Sensor goes silent** | **Make Stale**, **Make Offline**, **Restore** |
| **Camera lost** | Placeholder camera-off state on Home and Cages. **Restore** brings it back |
| **Incoming report (clinic)** | A new farm report arrives in the clinic inbox with a bell notification |
| **Incoming chat message** | A new message from the other side with a notification |
| **Change vet availability** | Cycles the first vet through the three states, visible on the farm side |
| **Replay splash** | Shows the splash and role chooser again |
| **Loading and error states** | Delay slider and error toggle for data calls |
| **Reset demo** | Confirms, then restores all seeds |

## 16. Data model (seed field names)

| Table | Fields |
|---|---|
| farm | id, name, raiser_name |
| cages | id, name, pig_capacity, expected_interval_s, last_seen, camera_ok |
| pigs | id, cage_id, tag, sex, age_weeks, weight_kg, status (`normal` / `check`) |
| camera_readings | id, cage_id, recorded_at, activity_index, cough_count |
| feeding_schedule | farm_id, morning_time, afternoon_time |
| feeding_sessions | id, cage_id, slot (`morning` / `afternoon`), scheduled_for, started_at, ended_at |
| daily_summaries | id, cage_id, day, avg_activity, cough_total |
| settings | activity_watch, activity_alert, activity_high, night_factor, feed_gap_watch_h, feed_gap_alert_h, cough_watch_per_h, cough_alert_per_h, feed_grace_min, stale_multiplier, heartbeat_limit_s, is_confirmed (false) |
| anomaly_catalog | id, label, description |
| anomalies | id, cage_id, pig_id (nullable), detected_at, kind (catalog id), confidence_pct, status (`open` / `reported` / `resolved`), note, snapshot (nullable path) |
| providers | id, name, kind (`clinic` / `store` / `both`), hours, address, services, email, phone, is_placeholder (true) |
| vets | id, provider_id, name, shop_name, availability (`online_remote` / `onsite` / `unavailable`), updated_at |
| inventory_items | id, provider_id, name, category (`feed` / `supplements` / `supplies` / `medicine`), unit, quantity, low_at, updated_at |
| clients | id, provider_id, name, contact, farm_id (nullable) |
| reports | id, created_at, farm_id, from_name, subject_type (`anomaly_findings` / `medicine_availability` / `others`), subject_text, severity (`routine` / `urgent`), body, cage_id (nullable), anomaly_ids, attachments (name, type, size), read_by_provider |
| report_recipients | id, report_id, provider_id, status (`queued` / `sent` / `delivered`), updated_at |
| conversations | id, farm_id, provider_id, report_id (nullable), last_at |
| messages | id, conversation_id, sender (`farm` / `provider`), text, sent_at, simulated (bool) |
| notifications | id, role, kind, text, created_at, read |
| scripted_replies | id, text |
| report_templates | id, body (formatting wording for the Detected anomalies block) |

**Phase 1 implementation notes (2.0.0).** Built in the data layer: `farm`, `cages`, `pigs`, `camera_readings` (the 1.1 `readings` renamed; fields `activity_index`, `cough_count` only), `feeding_schedule`, `feeding_sessions` (30 days, 2 per cage per day), `settings` (new keys), `anomaly_catalog`, `anomalies` (`kind` replaces the 1.1 `sign`, `snapshot` is null until Phase 2), `reports` (1.1 shape, camera-only readings text), `signs` and `template` (1.1 report form), `vets` and `stores` (1.1 content for Care & Supplies), plus `role`. `pigs.status` is not stored: the Pig drawer derives Normal or Check from open anomalies, as in 1.1. Not built yet: `daily_summaries` (Phase 2, Data hub), `providers` and `vets` with availability and `report_recipients` (Phase 3), `inventory_items`, `clients` (Phase 4), `conversations`, `messages`, `scripted_replies` (Phase 5), `notifications` (Phases 2 and 4), `report_templates` (Phase 3).

## 17. Folder structure

Keep the compact style of 1.1. Split a file only when it passes about 250 lines. Feature folders are the rule, exact file names are flexible.

```
.github/workflows/deploy.yml
docs/DEMO_SCRIPT.md
docs/CHANGES_P{n}.md          (copied in by each phase)
public/brand/                  (logos)
public/media/                  (user-supplied photos)
src/app/                       App, routes, role guard, layout (sidebar, rail, bottom tab bar, top bar, demo banner), splash, role chooser
src/components/ui/             Button, Card, Badge (status, freshness, availability, stock), Select, MultiSelect, Modal, Drawer, Field, CameraPanel, Photo, EmptyState, ErrorState, Spinner, Bell
src/features/farm/home/        Home, CageRow, PigDrawer, ReportSuggestion, FeedingSchedule
src/features/farm/cages/       Cages, CageSelect, ReadingsCard, AnomalyList, TrendCard, FeedingLog, DataHub
src/features/farm/reports/     Reports, Composer, Preview, SendDialog, DeliveryPanel, SentReports
src/features/farm/care/        Care, ProviderCard, ProviderDetail
src/features/clinic/           Clients, Inventory, Inbox, VetProfile
src/features/chat/             ChatList, Conversation (used by both roles)
src/features/demo/             DemoDrawer, scenarios
src/lib/                       time.js, status.js, report.js
src/lib/data/                  index.js (reads, subscribe, actions) and demo/ (seeds, generator, simulator, gateway) when it grows
src/strings/en.js
src/styles/tokens.css, global.css
index.html, package.json, vite.config.js
CLAUDE.md, PLAN.md
```

Phase 1 notes: `src/components/ui.jsx` stays one file (about 60 lines) and splits into `ui/` when it passes about 250 lines. `src/lib/roles.js` holds the role tabs and landing routes. `src/features/clinic/TempPhase.jsx` is the `TEMP-PHASE` stand-in for all five Clinic tabs.

## 18. Phases

Each phase is one session, one prompt, one zip. A phase builds only its own scope. Later phases are not started early.

**Status: P1 done (`anomalvet_P1_2.0.zip`, version 2.0.0). P2 to P6 not started.**

| Phase | Name | Scope | Verify (sandbox) | Zip |
|---|---|---|---|---|
| **P1 (done)** | Foundation | Data model v2 (camera only, no temperature or humidity, new settings, anomaly catalog, storage key v2). Status logic rewrite. Roles: splash, role chooser, role guard, Farm and Clinic shells with their tabs (Clinic tabs show a labeled `TEMP-PHASE` empty state until built). Three-tier responsive shell. New tokens. Farm Home and Cages adapted to camera-only (activity, cough, last feeding, "Auto Detected Anomalies" rename and "No anomaly detected"). Care & Supplies renamed from Vet, content as in 1.1. Reports keeps the 1.1 form until P3. Demo tools: Switch role. `package.json` 2.0.0 | Build passes. Both roles reach all tabs. Wrong-role URL redirects. Search finds no temperature or humidity. Shell correct at 360, 768, 1024, 1366 | `anomalvet_P1_2.0.zip` |
| **P2** | Farm monitoring | Photo pipeline and camera panels with photos and fallbacks. Full Auto Detected Anomalies (catalog, snapshots, bold labels). Feeding schedule (typed), feeding records, bell and notification drawer (farm). Cages: readings, activity trend, cough, Feeding log, Data hub. Farm scenarios in Demo tools | Photos load, missing photo falls back. Feeding time scenario records a session. Bruise and wound scenarios show snapshots. Charts show thresholds. Data hub toggles 7 and 30 days | `anomalvet_P2_2.0.zip` |
| **P3** | Care & Supplies and Reports | Providers, vets with availability, Care & Supplies cards and detail tabs, Products (read-only). The email-style composer (multi To, Subject, suggested Severity, auto From and Date, attachments, Include detected anomalies, bold preview, confirm, per-recipient delivery). Sent reports. Prepare report prefill | Multi-recipient send shows one Simulated delivery per recipient. Others requires text. Prefill works from Home and Cages. Attachments never leave the browser | `anomalvet_P3_2.0.zip` |
| **P4** | Clinic account | Clients, Inventory, Reports inbox, Vet Profile and availability sync, clinic top bar and bell. Scenarios: Incoming report, Change vet availability. Farm Products fed by inventory | A report sent as Farm appears in the clinic inbox. Availability changed as Clinic shows on Farm. Inventory edits persist across reload and reset restores | `anomalvet_P4_2.0.zip` |
| **P5** | Chat and cross-role flows | Chat on both sides, simulated replies, report-linked chat, unread markers, chat notifications, farm Message and Chat buttons, Incoming chat message scenario | Farm to clinic message gets a Simulated reply. Clinic to farm message notifies the farm. Report chat chip shows | `anomalvet_P5_2.0.zip` |
| **P6** | Polish and release | Layout audit at all widths. Keyboard, focus, 44 px targets, contrast. Loading, empty and error on every call. Copy review for diagnosis, treatment and dosage wording. No-network scan, bundle size check. Final `docs/DEMO_SCRIPT.md`. Whole acceptance checklist | Section 19 passes. Final scenario run for both roles | `anomalvet_P6_2.0.zip` |

## 19. Acceptance checklist

**Every phase** (Claude runs these in the sandbox and states what could not be verified):

- [x] `npm install` and `npm run build` succeed with no errors or warnings that matter
- [x] The built `dist` opens locally with the base path applied, with no console errors
- [x] Code search shows no requests or URLs except the app's own files (no CDN, fonts, tiles, analytics)
- [x] Demo banner on every screen, both roles
- [x] No diagnosis, disease name, treatment, medicine advice or dosage anywhere in UI, seeds or scripted replies
- [x] No temperature or humidity anywhere
- [x] Status never by color alone (icon plus text), including availability and stock chips
- [x] No hard-coded UI text outside `src/strings/en.js`, no seed or `localStorage` import outside `src/lib/data/`
- [x] Controls at least 44 px, visible focus
- [x] Reload keeps local changes, Reset demo restores the seed, app works with storage blocked
- [x] `CHANGES_P{n}.md` matches the real difference between the previous zip and this one
- [x] `PLAN.md` Sections 18, 19, 20, 22 updated

Ticked at P1 (P1 scope only, re-checked each phase). Notes: availability and stock chips do not exist yet (Phases 3 and 4). Controls were measured at 44 px or more on every P1 screen at all eight widths. The focus ring comes from one global rule and was not checked by eye. Pre-existing 1.1 literals remain outside the strings file (units such as "kg" and "%", chart colors), left alone under the surgical-changes rule.

**Final (P6) additionally:**

- [ ] Both roles: every tab reachable by sidebar, rail or bottom bar, by keyboard and by direct hash URL. Wrong-role URL redirects
- [ ] Layouts usable at 360, 390, 430, 768, 820, 1024, 1366 and 1920 px with no horizontal page scroll. Bottom bar below 768, rail 768 to 1023, full sidebar from 1024
- [ ] Photos load, are labeled "Demo snapshot. Not a live feed.", fall back when missing, and no overlays are drawn
- [ ] Report composer: multi To, three subjects, suggested severity editable, auto From and Date, attachments (browser only), bold preview, confirm, per-recipient Simulated delivery
- [ ] Cross-role: farm report arrives in the clinic inbox, availability and inventory changes show on the farm side, chat works both ways
- [ ] Every scenario in Section 15 works. `docs/DEMO_SCRIPT.md` matches
- [ ] Contrast meets 4.5:1 for text and 3:1 for icons and borders
- [ ] No seed, file or photo contains a real person, farm, clinic, phone number or address
- [ ] User check: deployed Pages site on a laptop, a tablet and a real phone, and the demo walkthrough runs start to end for both roles

## 20. Environment State

Update after every phase. **Never paste keys here.**

| Item | Status / value |
|---|---|
| Current version | **2.0.0 after Phase 1** (two roles, splash then role chooser, three-tier shell, camera-only Farm Home and Cages, Clinic tabs as `TEMP-PHASE` empty states). The 1.1 `package.json` said 1.0.0 |
| v2.0 phase status | **P1 done.** P2 to P6 not started. Next: P2 (Farm monitoring) |
| Last zip delivered | `anomalvet_P1_2.0.zip` (about 680 lines of source). Zip has no `package-lock.json`, as in 1.1 |
| GitHub repo | Name not recorded. The workflow reads the repo name, so no code change is needed |
| Repo visibility | Must be public for GitHub Pages on the free plan. Nothing sensitive may be committed |
| Pages source set to "GitHub Actions" | Unknown. Set under Settings > Pages > Source before the first deploy |
| Logos | In 1.1: `public/brand/anomalvet-logo.png`, `anomalvet-mark.png` (same file as the logo), `favicon.png` |
| Photos | Not supplied yet. Needed from Phase 2 (Section 9). Phase 1 still shows the 1.1 camera icon placeholders. `public/media/` does not exist yet |
| Theme | Light pink and white. Availability tokens added in P1 (contrast 4.67:1 or better on white, page and sidebar). Not yet used by any screen (first used in Phase 3) |
| Thresholds | Defaults only, not confirmed with a veterinarian. Cough defaults are Claude's own |
| Provider, vet, clinic and store details | Placeholders in seeds, to be replaced with verified real values |
| `TEMP-PHASE` scaffolds | `src/features/clinic/TempPhase.jsx` and `temp` in `src/strings/en.js`. Clients, Inventory, Reports, Vet Profile replaced in P4, Chat in P5 |
| Known finding | With the default `feed_gap_watch_h` 12 and a 7:00 AM and 4:00 PM schedule, every cage reads Watch from about 4:30 AM until the morning feeding is recorded. See Section 21 |
| Client notes reading | Page 2 handwriting partly illegible. See Section 21 for assumptions |

## 21. Open items and the defaults used

Claude uses these defaults and lists any further assumption at the end of its reply. Do not ask unless blocked.

| Open item | Default used |
|---|---|
| Feeding times | 7:00 AM and 4:00 PM. The notes read "4:00 am" for the afternoon, taken as PM |
| "Feeding Monitoring (Pigs)" crossed out in the notes | Monitoring is automatic. Only started and ended times are recorded |
| "Eat time: 123 456" in the notes | Read as the last recorded feeding start and end times shown with the no-eating detection |
| Severity | Kept. Auto-suggested, editable |
| "The report that is on their screen" | An **Include detected anomalies** button that inserts the detections and snapshot into the message |
| "Add button for Report in the side" (crossed out) | Not built. The Reports tab and Prepare report buttons cover it |
| Care & Supplies | The old Vet tab, expanded into provider cards and detail tabs |
| Clinic "Home" | No separate tab. Clinic lands on Reports. "Clinic Home" is the shop card in Vet Profile |
| Demo clinic account | One combined clinic and store, "Demo Agrivet Trading (placeholder)" |
| Online and offline vet | **Online (remote)** is off-site and reachable through the app. **On-site** is at the shop. **Not available** otherwise |
| "Data hub" and "Monthly" | Data hub section on Cages with 7-day and 30-day ranges |
| Notifications | In-app only |
| Chat | Simulated, scripted replies, text only |
| Photos | User-supplied, local files, resized in the sandbox |
| Raiser name | "Demo Raiser (placeholder)" |
| "AgriVet Trading" | Shown as "Demo Agrivet Trading (placeholder)" unless the client approves the real name |
| "Software III" in the notes | Ignored (taken as a page label) |
| Auth | Demo role chooser. Real sign-in is out of scope |
| Auto-send | **Raiser confirms.** App suggests, raiser sends |
| How reports and chat reach clinics in the real system | Out of scope. Simulated gateways |
| Data handling (RA 10173 and farm records) | Demo holds synthetic data only. A handling plan is needed before real data is entered |
| Repo name | Taken from the repo by the workflow |

| Feeding gap versus the schedule (found in P1) | The rule is built as written in Section 13. With the 12 h default, the overnight gap (about 14.5 h) puts every cage at Watch from about 4:30 AM to the morning feeding. Defaults not changed. Decision for the user and a veterinarian: raise `feed_gap_watch_h` (for example 16), or ignore the gap overnight. Present outside that window |
| Activity label at night | The Inactive label uses `activity_watch` scaled by `night_factor`, so a label never says Inactive while the cage status is Normal. `activity_high` is not scaled |
| Report form signs and new anomaly kinds | The 1.1 observed-signs list stays in the Reports form until P3. Prepare report maps a detection to a sign: Bruise and Wound to "Skin redness or spots", Inactive to "Low activity", No eating to "Not eating", Coughing pattern to "Coughing", Other to "Other" |
| Feeding sessions in P1 | Seeded only. The simulator that records a session when the schedule time passes arrives in P2, so a tab left open past a feeding time does not record it yet |
| Bell | Not in P1. Farm bell arrives in P2, Clinic bell in P4 |
| Reset demo | Also clears the role, so it returns to the role chooser |
| Splash | Shows once per browser session. A remembered role skips the chooser after the splash. **Replay splash** always ends at the chooser |

Still to confirm with the client: real clinic, store and vet details, threshold values with a veterinarian, what the real detection model flags, how reports reach clinics in the real system, whether "Monthly" reporting is wanted, and the meaning of the illegible notes.

## 22. Progress Log

Claude outputs the full updated `PLAN.md` at the end of every phase, with a new row here.

| Date | Phase | Done | Next | Notes / decisions |
|---|---|---|---|---|
| 2026-10-26 | Planning (v1.0) | `CLAUDE.md` and `PLAN.md` drafted from the user's five-screen sketch. Single build | Build v1.0 | One role, PC and phone, light pink and white, simulated gateway, placeholder camera icons |
| 2026-11-27 | **P1 Foundation (2.0.0)** | Data model v2 (camera only), status logic rewrite, splash, role chooser, role guard and routes, Farm shell and Clinic shell (`TEMP-PHASE`), three-tier responsive shell, availability tokens, Home and Cages camera-only, Care & Supplies (1.1 content), Reports (1.1 form, camera-only text), Switch role in Demo tools, version 2.0.0, interim `docs/DEMO_SCRIPT.md`. Demo banner now actually rendered (1.1 defined it but never showed it) | Run Phase 2 from `PROMPT.md` with `anomalvet_P1_2.0.zip` attached, plus the supplied photos | Finding: feed-gap default makes every cage Watch about 4:30 AM to the morning feeding (Section 21). Verified in sandbox: build, role flow, guard redirects, tiers at 8 widths with no horizontal scroll, scenarios, storage blocked. Not verified: deployed Pages site, real tablet and phone |
| 2026-11-26 | Planning (v2.0) | Client notes (`AnomalVet_Changes.pdf`) analyzed. `CLAUDE.md`, `PLAN.md` and `PROMPT.md` rewritten for v2.0 with six phases. 1.1 build reviewed (about 509 lines, single data file, single UI file) | Run Phase 1 from `PROMPT.md` with `anomalvet_1.1.zip` attached | Decisions: two roles, camera-only sensing, tablet support, real photos supplied by the user, email-style report with multi-recipient To, severity kept and auto-suggested, Care & Supplies replaces Vet, clinic tabs Clients, Inventory, Reports, Vet Profile, Chat, in-app notifications, simulated chat |
