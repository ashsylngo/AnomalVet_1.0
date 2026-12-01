# AnomalVet: PLAN.md (v2.0, revision 2: finished-product presentation)

> Two-sided pig farm platform: a farm side (camera-based cage monitoring, auto-detected anomalies, feeding records, email-style reports to the clinic) and a clinic/store side (clients, inventory, incoming reports, vet profile, chat). Responsive for phone, tablet and laptop.

**Revision 2 (2026-11-27)** changes how the demo is presented: the screens look like the finished product, the only visible demo element is a small **gear** (Demo tools) that signs in the two demo accounts and runs scenarios, demo logos and real icons are added, and a retrofit phase **P1R** is inserted before Phase 2. See Sections 4, 6, 7, 9, 14, 15 and 18.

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

**This build is a showcase demo.** Seeded, synthetic data stored locally in the app. No backend, no database, no real camera feed, no real detection, no real messages, no network use. Deployed on GitHub Pages. The camera panels show **real photos supplied by the user** (stills shown with their capture time, never presented as a live stream). The screens look like the finished product. The only visible demo element is the **gear** (Demo tools): it signs in the two demo accounts, runs scenarios and holds the demo disclosure.

Sources for this version: the client's handwritten notes (`AnomalVet_Changes.pdf`, 2 pages: page 1 farm-side changes, page 2 "Veterinary screen" sketches), the user's own recollection of the client conversation (laptop, tablet and phone support, real pictures, no thermal or humidity), and the earlier sketch behind v1.1.

## 2. Client requirements and how this plan handles them

| Client requirement (source) | Decision in this plan |
|---|---|
| Feeding schedule: morning and afternoon, typed by the raiser, with a notification (notes p1) | Feeding schedule card on Farm Home, two time inputs (defaults 7:00 AM and 4:00 PM). In-app notification at each time. Section 13 |
| Time feeding started and ended, recorded automatically by the camera (notes p1) | Feeding sessions table, written by the demo simulator and labeled "Detected by camera". Feeding log on Cages |
| No thermal and no humidity. Camera sensor: movement activity, audio for coughing pattern, anomaly detection like pasa and sugat (notes p1) | Temperature and humidity removed everywhere. Signals are activity, cough events, feeding sessions and visual detections |
| Activity = how active the pig is: highly active or inactive (notes p1) | Activity index with three labels: Highly active, Normal, Inactive |
| Data goes to a database, then a "data hub" for reporting and charting (notes p1, partly illegible) | A **Data hub** section on Cages with 7-day and 30-day charts of activity and feeding. Marked as an addition to confirm |
| Change "Open anomalies" to **Auto Detected Anomalies**. None detected shows "No anomaly detected". Otherwise a list per cage: Pasa (violet marks with dark spot), Inactive (barely moves), No eating for 24 hrs (with eat times), Other: specify. Bold the labels (notes p1) | Section 10, Auto Detected Anomalies. "Pasa" is shown as "Bruise (pasa)" and "Sugat" as "Wound (sugat)". Detection labels describe what is seen, never a disease |
| Severity, "make it detected" (notes p1). User confirmed: **do not remove it** | Severity stays (Routine or Urgent) and is **suggested automatically** from the cage status and anomaly confidence. The raiser can change it. Section 12 |
| Veterinarian availability: Online (off-site) or Offline (on-site) with the shop name. "Veterinarian: not available" when none (notes p1, p2) | Three availability states, set on the clinic account and shown on the farm side. Section 11 |
| "Attach snapshot" becomes "Attached image" (notes p1) | Attachments in the report composer: images and files |
| Fix the preview, bold section headings (notes p1) | Report preview with bold section headings, rendered as text, never as HTML |
| Role-based access: Pig Farm (Home, Cages, Reports, Care & Supplies) and Clinic account (notes p1, p2) | Two accounts (one Pig Farm, one Clinic) with route guards. Sign-in screen after the splash, and the gear signs in directly. Section 6 |
| Care & Supplies: clinic and store cards (AgriVet style) with View, open hours, address, services offered, email, phone, then a tab display (notes p2) | Section 10, Care & Supplies |
| Clinic account tabs: Client, Inventory, Report, Vet Profile, Chat (notes p2, user's reading) | Section 11 |
| Email-style report: To (scroll list of shops), Subject (scroll type: Anomaly findings, Availability of medicine, Others with manual text), From (the raiser), Date (auto), message, attachments (user, this chat) | Section 12. To allows **many recipients** (user confirmed) |
| Portable on laptop, tablet and phone (user) | Three layout tiers. Section 8 |
| Real pictures when seeing the pigs (user) | User-supplied photos, local files, with fallback. Section 9 |

## 3. Scope

### In scope

- Splash, **sign-in** (two demo accounts), then the Farm shell or the Clinic shell, at final visual quality on phone, tablet and laptop. The UI reads and looks like a finished product.
- Farm: Home, Cages, Reports, Care & Supplies (plus chat reachable from Reports and Care & Supplies, and a notification bell).
- Clinic: Clients, Inventory, Reports, Vet Profile, Chat.
- Simulated live stream of camera signals, simulated detection, simulated report gateway, simulated chat replies (all behave like the real thing on screen).
- **The gear** (Demo tools): sign in as either account, sign out, run scenarios, data states (delay and error), Reset demo, About this demo.
- Generated demo logos for the two accounts, the providers and the client farms (Section 9A). One open-licensed icon set, including Feed, Supplements, Supplies and Medicine icons (Section 9B).
- Loading, empty and error states on every data call.
- `docs/DEMO_SCRIPT.md`, GitHub Pages deploy via GitHub Actions.

### Out of scope

Real authentication and accounts (the sign-in is a demo, with exactly two accounts), any real message, email, SMS or push notification, real camera, video, streaming or detection, real sensor data, diagnosis or treatment advice, dosage, a map, PWA and offline mode, a Filipino UI, an audit log screen, payments or ordering, and any backend.

### Additions beyond the client notes (marked to confirm)

1. Notification bell (in-app only) listing feeding time, detections, report delivery, new chat messages, new incoming reports.
2. Data hub section on Cages (7-day and 30-day charts).
3. Farm-side read-only **Products** tab on a store's detail page, fed by that store's inventory.
4. Chat entry points on Care & Supplies detail and on sent reports (no extra tab).
5. Clinic Clients tab shows each client farm's report history.
6. The gear (Demo tools) with sign-in shortcuts, scenarios and the demo disclosure.
7. Generated demo logos and the icon set.

## 4. Hard rules (never break)

1. **No secrets, no real personal, farm, clinic or store data.** Synthetic data only. Names are **invented** (Section 14), except the farm and clinic names the client gave on 2026-11-30 ("Myrna Saylongo Piggery", "Rosario Veterinary Clinic"), and read like a finished product. Contact details are safe by construction: emails end in `.example`, phones are `0900 000 0000` style, addresses are invented streets. Seeds mark them `is_placeholder: true` (data only, never shown). "AgriVet Trading" from the notes never appears. If an invented name turns out to match a real business, rename it.
2. **No real messages.** Reports and chat run on simulated gateways and the app has no outbound path. On screen the flow looks normal (Queued, Sent, Delivered, and chat replies). The disclosure that nothing is real lives in **About this demo** in the gear (rule 3).
3. **Finished-product presentation.** Outside the gear panel, no visible text says or implies a demo: no banner, no "Demo", "placeholder", "simulated", "(demo)", "sample" or "TEMP" wording, no dashed placeholder boxes. The **gear is the only visible demo element**. It opens **About this demo**, which states that data is simulated, that cameras, detection, messages and clinics are not real, and that thresholds are defaults pending veterinary confirmation. The app still never claims what is untrue: no "Live" or "streaming" label on photos (a photo shows its capture time), no claim of a real model, and values keep their age and freshness (rule 6).
4. **No diagnosis, no treatment, no medicine advice.** The app never names a disease as a finding and never gives a treatment, medicine recommendation or dosage. Detections are **observed signs**. Flags carry "Possible anomaly. Not a diagnosis. Consult a veterinarian." This line stays because it is product safety copy, not demo copy. Inventory lists product names and stock only, with no dosage or use fields. "Availability of medicine" is a question the raiser asks a store, never advice from the app.
5. **The app suggests, the raiser sends.** Nothing is sent without review and confirmation.
6. **Every value shows its age.** Readings, detections and feeding records carry a timestamp. Stale and Offline are marked with icon and text. A stale value is never drawn as live.
7. **Status is never color alone.** Always icon plus text. Brand pink never means status.
8. **Not a veterinary finding.** The cage status badge caption is "Cage status". The suggested severity is labeled "Suggested severity" with "You can change it." The flag line in rule 4 covers the rest.
9. **Thresholds and timing are settings, not code.** Read from seed settings through the data layer. The note "defaults, pending veterinary confirmation" is shown in **About this demo**, not on the working screens.
10. **No hard-coded UI text.** All text from `src/strings/en.js`. Scripted chat replies and report wording are data.
11. **Screens go through the data layer.** Components never import seed files or `localStorage`.
12. **No network.** Only the app's own static files. No CDN fonts or scripts, tiles, analytics. Browser storage is versioned (`anomalvet.demo.v2`), wrapped in try/catch, and the app works without saving if storage is blocked.
13. **Plain text only.** User-entered text (messages, report text, file names, inventory names) is rendered as text. No `dangerouslySetInnerHTML`. Bold headings are React elements.
14. **Logos.** The AnomalVet logo and mark are user-supplied and used as supplied (no redrawing, recoloring or stretching). Missing gives a plain text wordmark marked TEMP in code. The logos of the **fictional** accounts, providers and client farms are generated by Claude as abstract SVG marks under the rules in Section 9A, and only those.
15. **Photos are user-supplied only.** Claude never draws, generates, or downloads a pig picture, and never draws boxes, labels or overlays on a photo. Missing photo gives a neutral icon with "No snapshot available". Generated logos and icons are not photos and never depict an animal.
16. **Consequential actions confirm first.** Reset demo, Send report, Delete inventory item, Sign out is not consequential and does not confirm.
17. **Layouts work on all three tiers.** Phone, tablet, laptop. Touch targets at least 44 px.
18. **Two accounts, enforced in the UI.** One Pig Farm account and one Clinic account. A signed-in Farm user cannot open Clinic routes and the reverse, and a signed-out visitor is sent to sign-in. This is a demo guard, not security. No real passwords exist: the form accepts the two account emails with any non-empty password, and the gear signs in with one tap.
19. **One icon set.** All icons come from one open-licensed set as inline SVG (Section 9B). No icon font, no CDN, no new dependency.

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

## 6. Accounts, routes and navigation

**Flow:** Splash (logo only, about 1.2 s, skippable) then **Sign in**: logo, Email, Password, **Sign in** button. No "demo" wording on the form. Two accounts exist. The form accepts either account email with any non-empty password and otherwise shows "We couldn't find that account." The **gear** is visible on the splash end, the sign-in screen and every screen, and its Accounts section signs in either account with one tap. The signed-in account is remembered in `anomalvet.demo.v2` (`session`).

| Account | Email (shown only in the gear) | Name | Tabs (in order) | Routes |
|---|---|---|---|---|
| Pig Farm (the raiser) | `raiser@saylongo.example` | Juan Dela Cruz, Myrna Saylongo Piggery | **Home, Cages, Reports, Care & Supplies** | `#/farm/home`, `#/farm/cages?cage=c2`, `#/farm/reports`, `#/farm/care`, `#/farm/care/:providerId`, `#/farm/chat?with=:providerId` |
| Clinic account | `clinic@rosario.example` | Rosario Veterinary Clinic | **Clients, Inventory, Reports, Vet Profile, Chat** | `#/clinic/clients`, `#/clinic/inventory`, `#/clinic/reports`, `#/clinic/profile`, `#/clinic/chat` |

- Sign-in route: `#/signin`. Signed-out visits to any route redirect to it.
- Default landing: Farm goes to Home. Clinic goes to Reports (the inbox). The notes' "Clinic Home" is the shop card at the top of Vet Profile (assumption, Section 21).
- Wrong-account routes redirect to the signed-in account's landing.
- The Clinic account is **Rosario Veterinary Clinic**, a combined clinic and store, so all five tabs apply.
- Top bar (both): account logo and name on the left, bell, **account menu** (avatar and name, with **Sign out**), time and date. The role chip and the demo banner of P1 are removed.
- The gear: laptop, bottom of the sidebar. Tablet, bottom of the icon rail. Phone, a small floating button at the bottom right above the tab bar. On the splash and sign-in screens, bottom right.

## 7. Theme and brand

Light pink and white, from 1.1. Brand colors never mean status. All colors are CSS variables in `src/styles/tokens.css`. No dark theme. The app name text is `AnomalVet` from the strings file.

Tokens from 1.1 stay unchanged (pink scale, ink, line, surfaces, status normal/watch/alert, freshness, demo banner). **Added in Phase 1** (authorized here, so no need to ask):

```css
--avail-online-fg: #1B7A3A;   /* Online (remote) */
--avail-onsite-fg: #1F5FA8;   /* On-site */
--avail-off-fg:    #5B6770;   /* Not available */
```

Availability badges are icon plus text in a bordered chip. Inventory stock chips (In stock, Low, Out) reuse the normal, watch and alert tokens with three distinct icons plus text. Verify contrast (4.5:1 text, 3:1 icons and borders) for the new tokens.

Logos in `public/brand/`: `anomalvet-logo.png` (splash and sign-in), `anomalvet-mark.png` (sidebar top, phone top bar), `favicon.png`. In 1.1 the logo and mark are the same file at different sizes. Used as supplied.

### UI quality bar (finished-product look)

If the session offers a `frontend-design` skill, read it before building UI. Then apply:

- **Type:** system font stack only (no CDN fonts). Scale 12, 14, 16, 20, 24, 32. Weights 400 and 600. Dark plum text, never pure black.
- **Space and shape:** 4 px spacing scale, cards with 12 to 16 px radius, one soft shadow level, borders only where they separate things, generous white space, one primary button per view.
- **Color:** pink for brand moments (active nav, primary button, links). Neutral surfaces. Status colors only for status.
- **Icons:** one set (Section 9B), 20 px default, one stroke width everywhere.
- **Photos:** rounded, 16:9, a small capture-time chip, no heavy frames.
- **Motion:** 150 to 200 ms transitions, none when `prefers-reduced-motion` is set.
- **States:** empty states are an icon, one sentence and one action. Cards use skeleton loaders, not a lone spinner.
- **Content:** seed text is realistic and complete (full service lists, hours, descriptions). No lorem ipsum, no "TODO", no dashed placeholder boxes, no debug text.
- **Consistency:** the same card, badge, button and form styles on both accounts.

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
- Every photo carries a small chip with its capture time (for example "Snapshot 7:05 AM"). Camera state is shown beside it, Online or Offline, with icon and text. There is no "Live" label on a photo and no "Demo" wording.
- **Offline camera:** no photo, camera-off icon and "No camera signal".
- **Missing file:** a neutral camera icon with "No snapshot available". No broken-image icon.
- No overlays, boxes, labels or detection graphics are drawn on photos. Photos are shown as supplied.
- The user is responsible for the photos: no people or faces, no farm signs, no identifying tags, and they have the right to use them. Claude never downloads stock photos.
- Photo locations: Home row (small thumbnail), Cages (large 16:9), anomaly cards (snapshot thumbnail), report attachments (user-chosen files).

### 9A. Generated logos for the fictional accounts and providers

Claude **designs** these (they are not user-supplied, and the AnomalVet logo is never touched). Files in `public/media/logos/`:

| File | For |
|---|---|
| `farm-riverbend.svg` | Farm account (Myrna Saylongo Piggery) |
| `p1-greenleaf.svg` | Clinic account and provider p1 (Rosario Veterinary Clinic) |
| `p2-northfield.svg` | Provider p2 (Northfield Veterinary Clinic) |
| `p3-harvest.svg` | Provider p3 (Harvest Feed & Supply) |
| `farm-sunridge.svg`, `farm-lakeshore.svg` | Client farms in the Clinic Clients tab |

Rules: abstract geometric marks made of shapes only (no `<text>`, so no font dependency), `viewBox="0 0 64 64"`, one or two colors each from a distinct palette per entity, under 2 KB each, original (no likeness to a real brand, no red cross, green cross or caduceus, no animal drawings, no photos). Shown in a circle or rounded square at 40 px in lists and 64 px on detail pages and in the account header. Every logo has `alt` "{Name} logo". If a file is missing the UI shows an initials avatar made with CSS. Logos are decorative branding of fictional entities and never mean status.

### 9B. Icons (one set)

- One open-licensed set (default: Lucide, ISC license). In the sandbox, install `lucide-static` **outside the project** (for example in a temp folder), copy only the SVGs that are used into `src/components/icons.jsx` as inline paths, and add `docs/LICENSES.md` with the license notice. The package is **not** added to `package.json`. If npm is unreachable, hand-write a small matching set and say so.
- The set replaces the 1.1 hand-made icons everywhere (navigation, status, actions).
- **Category icons** (Section 11 Inventory and Section 10 Products): **Feed** (grain or wheat), **Supplements** (bottle or capsule), **Supplies** (box or syringe-free supply icon such as a package), **Medicine** (pill). Each inventory item and store product also has an `icon` key chosen from the set (for example `grain`, `sack-like package`, `bottle`, `capsule`, `vial`, `box`, `drop`). Use the closest icon the set has and list the mapping in `CHANGES`.
- Icons never carry status alone. Stock and availability chips keep icon plus text.

## 10. Farm screens

### Home

- Header "Cages" with summary: "3 cages, 30 pigs, 1 auto-detected anomaly".
- **Feeding schedule card** (top, small): Morning time and Afternoon time as time inputs typed by the raiser (defaults 7:00 AM and 4:00 PM), a Save button, and today's feeding status per slot (Waiting, Started at 7:05 AM, Done 7:31 AM, Not detected yet).
- **Cage rows C1, C2, C3** (short label left, wide card right; on phone the label sits on top). Each card shows:
  - **Cage information:** cage name, status badge (caption "Cage status"), freshness badge, activity label and index, last feeding (start and end), cough events in the last hour, Auto Detected Anomalies count, camera state, small camera photo thumbnail.
  - **Pig information:** pig count, average weight, age range, **View pigs** drawer (tag, sex, age in weeks, weight in kg, status Normal or Check).
  - Tapping the row or **Open camera** goes to Cages with this cage selected.
- **Report suggestion banner** when a cage reaches Watch or Alert, or returns to Normal after a report. **Prepare report** opens Reports with the email prefilled.
- Empty, loading and error states.

### Cages

- **Cage dropdown** at the top, kept in the URL.
- **Camera panel:** large 16:9 snapshot (Section 9) with state.
- **Readings card:** activity index and label, cough events per hour, last feeding, each with age and freshness badge. **No temperature or humidity.**
- **Auto Detected Anomalies card** (formerly "Open anomalies"):
  - None: "No anomaly detected".
  - Otherwise a list for the cage. Each item has the **bold label**, a one-line description, detected time, pig tag if known, confidence, optional snapshot thumbnail, the line "Possible anomaly. Not a diagnosis. Consult a veterinarian." and a **Prepare report** button.
  - Catalog: **Bruise (pasa)**: violet marks with a dark spot. **Wound (sugat)**: visible break or mark on the skin. **Inactive**: barely moves. **No eating for 24 hrs**: with the last recorded eat times. **Coughing pattern**: repeated coughing sounds (from audio). **Other**: free text note.
- **Feeding log card:** today's and recent sessions: slot, started, ended, duration, "Detected by camera".
- **24-hour trend:** activity index line with Watch and Alert threshold lines, labeled.
- **Data hub card (addition to confirm):** range toggle 7 days or 30 days. Two small charts: daily average activity, and feeding duration per day (morning and afternoon).
- Layout: PC and tablet landscape about 2/3 camera and trend, 1/3 cards. Tablet portrait and phone stack.

### Reports

- Title "Reports". Top: **New report** button opens the composer (Section 12). Below: **Sent reports** list (time, subject, severity, recipients and their status, attachment count). Tap a row for the full email view and the delivery status per recipient, plus **Chat** button per recipient.
- Empty, loading and error states.

### Care & Supplies

- Replaces the 1.1 Vet tab. Two sections, **Clinics** and **Stores**. A combined provider appears in both with kind chips.
- **Provider card** (as sketched): logo, name, kind chips, open hours, address, services offered, email, phone (plain text, not links), vet availability summary, and a **View** button.
- **Detail page** (`#/farm/care/:providerId`) with a **tab display**: **Clinic** tab (veterinarians each with availability badge and shop name, services, hours), **Store** tab (store info and **Products**, read-only, "Updated 12 min ago"). A tab is hidden if the provider is not that kind. Buttons: **Message** (opens chat), **Send report** (opens composer with this provider in To).
- Availability states (icon plus text, set on the clinic account): **Online (remote)**, **On-site at {shop name}**, **Not available**. When a clinic has no available vet the card says "Veterinarian: not available".
- Every provider card and detail header shows the provider logo (Section 9A).

### Chat (farm side)

Not a tab. Opened from a provider detail or a sent report. A conversation view with that provider (Section 13, Chat).

## 11. Clinic screens

The Clinic account is "Rosario Veterinary Clinic" (invented, Section 14). Its logo shows in the top bar and the Vet Profile shop card.

- **Clients:** cards or table of client farms (Myrna Saylongo Piggery, Sunridge Farm, Lakeshore Hog Farm, each with a generated logo): name, contact, cages, last report time, unread count (with text, not color alone). Detail drawer: report history with that farm and an **Open chat** button.
- **Inventory:** items with icon, name, category (Feed, Supplements, Supplies, Medicine), unit, quantity, stock chip (**In stock**, **Low**, **Out**, icon plus text), updated time. Actions: plus and minus, **Set quantity**, **Add item** (name, category, unit, quantity, low-at level), **Delete** (confirm). No dosage, usage or treatment fields exist. Category filter and search by name. Items use generic descriptive names (for example "Starter pig feed, 25 kg sack", "Vitamin and mineral premix", "Disposable gloves", "Antiseptic spray", "Dewormer", "Vitamin B complex injectable"), never real brands, with no dosage or usage text. Each item shows its icon from Section 9B.
- **Reports (inbox):** list of received reports, newest first, unread marked with the text **New**. Detail in an email layout: From, To, Subject, Date, Severity, Message, Detected anomalies (if included), attachments (name and size, image thumbnails this session only). **Reply via chat** button. Master-detail on tablet and laptop, full-screen detail on phone. Empty state "No reports yet".
- **Vet Profile:**
  - **Shop card** (the notes' "Clinic Home"): shop name, kind chips, open hours, address, services offered, email, phone, all editable text inputs.
  - **Veterinarian cards:** name, shop name, and an **Availability** control with three options: **Online (remote)**, **On-site**, **Not available**. Changes apply at once and show on the farm side with "Updated just now".
- **Chat:** list of conversations (client farms) and the conversation view.
- Clinic shows no cameras and no live farm data. Farms share information only through reports.

## 12. Report composer (email format)

Opened from Reports (**New report**), from Home or Cages (**Prepare report**), or from a provider (**Send report**).

```
To:        [ multi-select, scrollable list of clinics and stores, shown as chips ]
Subject:   [ Anomaly findings | Availability of medicine | Others ]
           Others: a text box appears; the raiser types the concern
Severity:  ( ) Routine  ( ) Urgent      Suggested severity. You can change it.
From:      Juan Dela Cruz, Myrna Saylongo Piggery           (auto, not editable)
Date:      26 Nov 2026, 6:58 PM                         (auto, not editable)
---------------------------------------------------------------
Message / content  [ multi-line text ]
[ Attach image or file ]   [ Include detected anomalies ]   [ Preview ]   [ Send report ]
```

- **To:** one or more recipients (user confirmed). At least one is required. Each shows its kind chip and vet availability. Pick via a scroll list with search.
- **Subject:** the three options. Others requires typed text. The subject line shown in lists is the option name, or the typed text for Others.
- **Severity:** kept (user confirmed). Default is suggested: **Urgent** when the related cage is at Alert or an included anomaly has confidence 80 percent or more, otherwise **Routine**. Always editable. Suggestion text: "Suggested severity based on the cage status. You can change it."
- **From and Date:** automatic. Date is generated at the moment the composer opens and again at send. Time zone Asia/Manila, 12-hour.
- **Include detected anomalies** (default for "the report on their screen"): adds the cage's Auto Detected Anomalies (label, time, pig, confidence, snapshot) into the message as a formatted block. Still editable text. When opened from Prepare report, the cage's anomalies and snapshot are already included and Subject is Anomaly findings.
- **Attach image or file:** up to 5 files, up to 2 MB each. Images show thumbnails (session only, object URLs revoked afterward). Only metadata (name, type, size) is saved. Nothing is uploaded. File names render as text.
- **Preview:** shows the report as the clinic will read it, with **bold section headings** (To, Subject, Severity, From, Date, Message, Detected anomalies, Attachments), as text in a styled box, updating live. Bold is made with elements, not HTML strings. Preview sits beside the form on laptop and tablet landscape, below on tablet portrait and phone.
- **Send:** confirmation dialog shows recipients, subject, severity and the full preview. After confirming, a **delivery panel** shows one row per recipient: Queued, Sent, Delivered. The report then appears in Sent reports, and in the clinic inbox if Rosario Veterinary Clinic is a recipient (and a bell notification appears for the Clinic account).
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
- The simulator then records a feeding session per cage: **started** a few minutes after the scheduled time, **ended** 18 to 32 minutes later, labeled "Detected by camera". Real systems would write these from the camera.
- If a slot has no session started after `feed_grace_min`, the card shows "Not detected yet" and a notification is created. This alone does not change cage status.
- Hours since the last feeding drive the **No eating for 24 hrs** detection, listing the last recorded eat times.

### Auto Detected Anomalies

Created by the simulator (and by Demo tools scenarios) from the catalog in Section 10. Status values: `open`, `reported`, `resolved`. An anomaly can carry a snapshot reference. "No anomaly detected" is shown when a cage has no open anomalies.

### Report suggestion

A pure function of the latest cage status and the last report for that cage. Suggests when the status is Watch or Alert and no report was sent since the status last rose, and suggests a follow-up when the cage returns to Normal after a report.

### Severity suggestion

Section 12 rule, computed in `src/lib/report.js`.

### Report gateway (simulated)

On send, one delivery row per recipient is created as `queued`, moved to `sent` after a short random delay, then to `delivered`. The error toggle in Demo tools can force a failure state to show the error UI. The report is added to the clinic inbox store in the same data layer.

### Chat (simulated)

- Conversations are per farm and provider. Messages: sender, text (plain, up to 500 characters), time.
- Farm sends to Rosario Veterinary Clinic while the Farm account is signed in: after 3 to 6 seconds a **scripted reply** appears from the clinic's veterinarian (Dr. Elena Reyes), shown as an ordinary reply. Scripted replies are seed data and contain no diagnosis, treatment, medicine or dosage (for example: "Received your message. A veterinarian will review it.").
- Clinic sends to the farm: the farm gets a bell notification and an unread marker, with no auto reply.
- A report-linked chat shows a chip with the report's subject and date.
- Unread is marked with text ("1 new") as well as any dot.

### Notifications (in-app only)

Bell with an unread count (number plus icon). Drawer or sheet listing items with time. Farm: feeding time, feeding recorded, anomaly detected, report delivered, chat message. Clinic: new report received, new chat message, availability changed (confirmation). No browser Notification API, no push.

### Storage

Seeds are bundled. Local changes (signed-in account, feeding schedule, reports, anomalies, inventory, availability, conversations, notifications read state, scenario state) are stored in `anomalvet.demo.v2`, every access in try/catch. The old `anomalvet.demo.v1` key is ignored (and removed if present). **Reset demo** clears the key and reloads the seeds. Attachment image previews are never stored.

### Time

Stored as UTC ISO strings, shown in Asia/Manila, 12-hour. Seed timestamps are generated relative to the load time with a deterministic seeded generator (same shape every load).

## 14. Seeded data

| Data | Seed |
|---|---|
| Accounts | Two. **Farm:** Juan Dela Cruz, `raiser@saylongo.example`, farm "Myrna Saylongo Piggery". **Clinic:** "Rosario Veterinary Clinic" (p1), `clinic@rosario.example`. Any non-empty password. Emails shown only in the gear |
| Farm | "Myrna Saylongo Piggery"; raiser "Juan Dela Cruz" |
| Cages | C1, C2, C3, 10 pigs each, expected interval 60 s, camera OK |
| Pigs | 30 synthetic pigs "PIG-C1-01" to "PIG-C3-10", mixed sex, 8 to 24 weeks, about 20 to 90 kg |
| Camera readings | 24 hours, every 10 minutes per cage: activity index, cough count. Two earlier dips shaped into past anomalies |
| Feeding schedule | Morning 7:00 AM, Afternoon 4:00 PM |
| Feeding sessions | 30 days, 2 per cage per day, today's only if already started |
| Daily summaries | 30 days per cage: average activity, cough total |
| Load-time state | **C1 Normal, C2 Watch, C3 Normal.** C2 has one open anomaly "Inactive", PIG-C2-04, confidence about 72 percent |
| Anomalies | 6: one open (above), five past (`reported` or `resolved`) over the last 7 days, using the catalog (bruise, wound, inactive, no eating, coughing, other), some with snapshot references |
| Providers | **p1** "Rosario Veterinary Clinic" (clinic and store, the Clinic account), **p2** "Northfield Veterinary Clinic" (clinic), **p3** "Harvest Feed & Supply" (store). Each has a generated logo (Section 9A), full opening hours (for example "Mon to Sat, 8:00 AM to 5:00 PM"), an invented address (for example "12 Orchid Street, Barangay Riverside, Riverside City"), a services list, `hello@<name>.example`, and `0900 000 0000` style phones |
| Veterinarians | At p1: "Dr. Elena Reyes" Online (remote) and "Dr. Marco Villanueva" On-site. At p2: "Dr. Ana Bautista" Not available |
| Inventory | p1: about 10 items across Feed, Supplements, Supplies, Medicine (generic names, each with an icon, Section 9B), mixed stock including Low and Out. p3: about 6 items (read-only) |
| Clients | Myrna Saylongo Piggery (contact Juan Dela Cruz, 3 cages), Sunridge Farm (Ramon Cabrera, 4 cages), Lakeshore Hog Farm (Lita Mendoza, 2 cages). Invented contacts, `hello@<farm>.example`, `0900 000 001x` phones, generated logos |
| Reports | 6 past: 4 to p1 (mixed subjects and severities, some with attachment metadata), 1 to p2, 1 to p3 (availability). All `delivered`, some unread at p1. **From P4:** 3 more past reports to p1 from the other two client farms (Sunridge Farm 3 h and 70 h ago, Lakeshore Hog Farm 26 h ago), so the Clients tab and the inbox have content for all three clients |
| Conversations | Myrna Saylongo Piggery and p1: 3 messages, all read on both sides. Others empty (a conversation is created when its first message is sent). Built in P5 |
| Notifications | 2 read seed items per account (Clinic items added in P4: a new report from Myrna Saylongo Piggery and an availability change) |
| Scripted chat replies | Seven safe, generic replies (seed data, `src/lib/data/chatSeed.js`): four for clinics (a veterinarian answers) and three for stores. Built in P5. Four wordings for the Incoming chat message scenario on each side |

Names are invented and contact details are safe by construction. The user replaces them with verified real values before any real use (open item).

## 15. The gear (Demo tools)

A small gear icon, the **only visible demo element** (Section 4 rule 3). Position: bottom of the sidebar (laptop), bottom of the icon rail (tablet), small floating button bottom right above the tab bar (phone), bottom right on splash and sign-in. It is 44 px to tap, 20 px to see, in a quiet color. It opens a right-side panel (tablet and laptop) or a full-height sheet (phone). Hidden if `VITE_DEMO_TOOLS=false` at build time (default true); the sign-in form still works then.

**Panel sections, in order:**

1. **Accounts:** the signed-in account, **Sign in as Juan Dela Cruz (Pig Farm)**, **Sign in as Rosario Veterinary Clinic (Clinic account)**, **Sign out**. Each shows its email so the form can be used too. Switching accounts lands on that account's landing route.
2. **Scenarios** (for the signed-in account, only those built so far; see the table).
3. **Data states:** delay slider and error toggle for data calls.
4. **Reset demo:** confirms, then restores all seeds and signs out.
5. **About this demo:** "This is a demonstration with simulated data. Cameras, detection, messages, clinics and stores are not real. Thresholds are defaults pending veterinary confirmation." plus the app version.

Each cage's current simulated status is shown at the top of the Scenarios section for the Farm account.

| Scenario | Account | What the audience sees |
|---|---|---|
| **Anomaly in a cage** | Farm | Chosen cage (default C2) goes Watch to Alert over about 20 s: activity drops, an "Inactive" detection appears, banner suggests a report |
| **Detect bruise (pasa)** | Farm | A Bruise detection appears with the supplied snapshot, bell notification |
| **Detect wound (sugat)** | Farm | A Wound detection appears with the supplied snapshot |
| **Coughing spike** | Farm | Cough events rise, a Coughing pattern detection appears |
| **No eating for 24 hrs** | Farm | Last feeding moves back, detection appears with the eat times |
| **Feeding time now** | Farm | Notification fires, then a feeding session is recorded automatically in seconds (compressed time) |
| **Prepare report** | Farm | Opens the composer prefilled |
| **Back to normal** | Farm | Readings recover, detections resolve, follow-up suggestion |
| **Sensor goes silent** | Farm | **Make Stale**, **Make Offline**, **Restore** |
| **Camera lost** | Farm | Camera-off state on Home and Cages. **Restore** brings it back |
| **Incoming report** | Clinic | A new farm report arrives in the clinic inbox with a bell notification |
| **Incoming chat message** | Both | A new message from the other side with a notification |
| **Change vet availability** | Clinic | Cycles the first vet through the three states, visible on the farm side |
| **Replay splash** | Both | Shows the splash and sign-in again |

Scenario wording inside the panel may say what it does in plain words. Nothing in the panel leaks into the main screens.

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
| providers | id, name, kind (`clinic` / `store` / `both`), hours, address, services, email, phone, logo, is_placeholder (true) |
| vets | id, provider_id, name, shop_name, availability (`online_remote` / `onsite` / `unavailable`), updated_at |
| inventory_items | id, provider_id, name, category (`feed` / `supplements` / `supplies` / `medicine`), unit, quantity, low_at, icon, updated_at |
| clients | id, provider_id, name, contact, farm_id (nullable) |
| reports | id, created_at, farm_id, from_name, subject_type (`anomaly_findings` / `medicine_availability` / `others`), subject_text, severity (`routine` / `urgent`), body, cage_id (nullable), anomaly_ids, attachments (name, type, size), read_by_provider |
| report_recipients | id, report_id, provider_id, status (`queued` / `sent` / `delivered`), updated_at |
| conversations | id, farm_id, provider_id, report_id (nullable), last_at |
| messages | id, conversation_id, sender (`farm` / `provider`), text, sent_at, simulated (bool) |
| notifications | id, role, kind, text, created_at, read |
| scripted_replies | id, text |
| report_templates | id, body (formatting wording for the Detected anomalies block) |
| accounts | id, role (`farm` / `clinic`), email, display_name, farm_id or provider_id, logo |
| session | account_id or null (kept in `anomalvet.demo.v2`) |

**Phase 1R implementation notes (2.0.1).** `accounts` (two, with `email`, `display_name`, `menu_name`, `org_name`, `farm_id` or `provider_id`, `logo`) and `session` (account id or null) are built, replacing `role`. The session is saved in `anomalvet.demo.v2` with `reports` and `anomalies`. An old saved `role` is ignored, so a browser that held a P1 role goes to sign-in once. `vets` and `stores` keep the 1.1 shape with invented content (Dr. Elena Reyes at Rosario Veterinary Clinic, Harvest Feed & Supply) and an added `email`. Seed notes and the report template lost their "(demo)" wording. `src/lib/data/index.js` exports `me(state)` and the actions `signIn`, `signInAs`, `signOut`.

**Phase 1 implementation notes (2.0.0).** Built in the data layer: `farm`, `cages`, `pigs`, `camera_readings` (the 1.1 `readings` renamed; fields `activity_index`, `cough_count` only), `feeding_schedule`, `feeding_sessions` (30 days, 2 per cage per day), `settings` (new keys), `anomaly_catalog`, `anomalies` (`kind` replaces the 1.1 `sign`, `snapshot` is null until Phase 2), `reports` (1.1 shape, camera-only readings text), `signs` and `template` (1.1 report form), `vets` and `stores` (1.1 content for Care & Supplies), plus `role`. `pigs.status` is not stored: the Pig drawer derives Normal or Check from open anomalies, as in 1.1. Not built yet: `daily_summaries` (Phase 2, Data hub), `providers` and `vets` with availability and `report_recipients` (Phase 3), `inventory_items`, `clients` (Phase 4), `conversations`, `messages`, `scripted_replies` (Phase 5), `notifications` (Phases 2 and 4), `report_templates` (Phase 3).

**Phase 2 implementation notes (2.0.2).** Built in the data layer: `daily_summaries` (29 earlier days per cage; today's average comes from the last 24 hours of readings), `notifications` (Farm role; 2 read seed items), `cages.snapshot` and `cages.snapshot_at` (the still photo is taken when a feeding starts, so its capture time is the latest feeding start), `anomalies.snapshot` for the Wound and Bruise seeds, and runtime state `plan` (feeding sessions the camera will record, with planned start and end), `fired`, `missed`, `stash` (feeding records set aside by the No eating scenario) and `scen` per cage as flags (`alert`, `cough`, `noeat`). Saved in `anomalvet.demo.v2`: `session`, `reports`, `anomalies`, `feeding_schedule`, `notifications`. Open anomalies made by a scenario (`auto: true`) are dropped on load, because the readings they came from are regenerated. `src/lib/data/feeding.js` holds the pure helpers (`advance`, `slotStatus`, `hubSeries`, `snapshotAt`); `index.js` re-exports `slotStatus` and `hubSeries` so screens stay behind the data layer.

**Phase 3 implementation notes (2.0.3).** Built in the data layer: `providers` (p1 Rosario, p2 Northfield, p3 Harvest; `services` is a list of `{ name, kind }` so the Clinic and Store tabs show their own services), `vets` (`provider_id`, `shop_name`, `availability`, `updated_at`; the 1.1 `vets` and `stores` content is gone), `inventory_items` (p1 10 items, p3 6 items, read-only on the farm side; stock state is derived from `quantity` and `low_at`), `report_templates` (`anomaly_line` and `opener` wording), `reports` in the new shape (`subject_type`, `subject_text`, `severity`, `body` = the typed message, `cage_id`, `anomaly_ids`, `anomalies` = frozen copies of the included detections, `attachments` = name, type, size, `read_by_provider`, `from_name`) and `report_recipients` (one row per recipient, `queued`, `sent`, `delivered`). `signs`, the 1.1 `template` and `vets`/`stores` 1.1 fields are removed. Saved in `anomalvet.demo.v2`: `session`, `reports`, `report_recipients`, `anomalies`, `feeding_schedule`, `notifications`. Reports saved by an earlier phase have the old shape and are dropped on load, and a delivery still in flight when the page closed is completed on load. Not built yet: `clients`, editable `inventory_items` (Phase 4), `conversations`, `messages`, `scripted_replies` (Phase 5).

**Phase 4 implementation notes (2.0.4).** Built in the data layer: `clients` (`id`, `provider_id`, `name`, `contact`, `email`, `phone`, `farm_id`, `logo`, `cages`; the last four are additions to the Section 16 field list), `inventory_items` now editable (`stock`, `addItem`, `deleteItem`; new items get the default icon of their category, `DEFAULT_ITEM_ICON`), `vets.availability` editable (`setAvail`, `cycleVet`), the shop profile editable (`saveShop`: name, hours, address, email, phone, services; the shop name also updates the Clinic account name and each veterinarian's `shop_name`), `readReport` (sets `read_by_provider`), `incomingReport` (scenario), and `notifications` for the `clinic` role (kinds `report_in` and `avail`). `markAllRead(role)` now marks one role's notifications. Past reports from the other client farms are in `reports` with their own `farm_id`; the Farm's Sent reports list and the cage follow-up suggestion only read reports whose `farm_id` is the Farm's. A report appears in the Clinic inbox once its delivery row for p1 is `delivered`, and the Clinic bell gets one notification at that moment. Saved in `anomalvet.demo.v2` (added): `inventory_items`, `vets`, `providers`. Each is checked for shape on load and falls back to the seeds if it is not right. An older save without the new keys loads with the seeds, the three past reports from other farms and the two Clinic notifications are added to it. `src/lib/data/clinicSeed.js` holds the clinic seeds and the wording of the Incoming report scenario. Not built yet: `conversations`, `messages`, `scripted_replies` (Phase 5).

**Phase 5 implementation notes (2.0.5).** Built in the data layer: `conversations` (`id` = `cv-<farm id>-<provider id>`, `farm_id`, `provider_id`, `report_id`, `last_at`, plus `seen_by_farm` and `seen_by_provider`, two additions to the Section 16 field list that make the unread count exact), `messages` (`id`, `conversation_id`, `sender`, `text`, `sent_at`, `simulated`, plus `sender_name`, an addition so a label stays the same when a veterinarian's availability changes) and `scripted_replies` (`id`, `text`, plus `for`: `clinic` or `store`). A side's unread count is the number of messages from the other side sent after its `seen_by_*` time. Times rise within a conversation, and a new conversation starts unseen. Actions (in `src/lib/data/chatActions.js`, spread into `actions`): `send(farmId, providerId, side, text)` (trims, keeps up to 500 characters), `seen`, `watch` (the conversation a side has open), `linkChat` (sets `report_id`), `incomingChat(side)` (scenario) and `resume`. `notifications` get the kind `chat` and a `conv` field. Saved in `anomalvet.demo.v2` (added): `conversations`, `messages`, checked for shape on load; an older save without them, or a save that fails the check, loads with the seeds. `scripted_replies` and the scenario wording are never saved. Not built yet: nothing from Phases 1 to 5 is open. P6 is polish only.

## 17. Folder structure

Keep the compact style of 1.1. Split a file only when it passes about 250 lines. Feature folders are the rule, exact file names are flexible.

```
.github/workflows/deploy.yml
docs/DEMO_SCRIPT.md
docs/CHANGES_P{n}.md          (copied in by each phase)
public/brand/                  (logos)
public/media/                  (user-supplied photos)
public/media/logos/            (generated SVG logos for the fictional accounts and providers)
src/components/icons.jsx       (one inline SVG icon set, Section 9B)
docs/LICENSES.md               (icon set license notice)
src/app/                       App, routes, role guard, layout (sidebar, rail, bottom tab bar, top bar), splash, sign-in
src/components/ui/             Button, Card, Badge (status, freshness, availability, stock), Select, MultiSelect, Modal, Drawer, Field, CameraPanel, Photo, EmptyState, ErrorState, Skeleton, Bell, Avatar, GearButton, AccountMenu
src/features/farm/home/        Home, CageRow, PigDrawer, ReportSuggestion, FeedingSchedule
src/features/farm/cages/       Cages, CageSelect, ReadingsCard, AnomalyList, TrendCard, FeedingLog, DataHub
src/features/farm/reports/     Reports, Composer, Preview, SendDialog, DeliveryPanel, SentReports
src/features/farm/care/        Care, ProviderCard, ProviderDetail
src/features/clinic/           Clients, Inventory, Inbox, VetProfile
src/features/chat/             ChatList, Conversation (used by both roles)
src/features/demo/             GearPanel (accounts, scenarios, data states, reset, about), scenarios
src/lib/                       time.js, status.js, report.js
src/lib/data/                  index.js (reads, subscribe, actions) and demo/ (seeds, generator, simulator, gateway) when it grows
src/strings/en.js
src/styles/tokens.css, global.css
index.html, package.json, vite.config.js
CLAUDE.md, PLAN.md
```

Phase 4 notes: `src/features/clinic/` is `Clients`, `Inventory` (with its Add item and Set quantity dialogs), `Inbox` (master-detail, the open report is kept in the URL as `?r=`), `VetProfile` (shop card and veterinarian cards), plus the Chat scaffold `TempPhase.jsx`; `src/lib/clinic.js` (inbox, unread and client helpers); `src/lib/data/clinicSeed.js`; `upd` in `src/lib/care.js` ("Updated just now" or "Updated 12 min ago"); `SevChip` in `src/components/ui.jsx`; the Bell is shown for both accounts; logos `farm-sunridge.svg` and `farm-lakeshore.svg`.

Phase 3 notes: `src/features/farm/care/` is `Care` (lists), `ProviderCard`, `ProviderDetail` (Clinic and Store tabs, Products); `src/features/farm/reports/` is `Reports` (mode: list, composer, detail), `Composer`, `ToPicker`, `Attach`, `ReportView` (preview, confirmation and sent detail share it), `DeliveryPanel`, `SentReports` (list and detail); `src/lib/care.js` (provider, vet and stock helpers); `src/lib/report.js` (templates, `subjectOf`, `reportItem`, `suggestSeverity`, `prepState`); `AvailChip`, `KindChips`, `StockChip` in `src/components/ui.jsx`; route `#/farm/care/:providerId`; logos `p2-northfield.svg` and `p3-harvest.svg`.

Phase 2 notes: `src/features/farm/home/FeedingSchedule.jsx`; `src/features/farm/cages/` is split into `Cages`, `ReadingsCard`, `AnomalyList`, `TrendCard`, `FeedingLog`, `DataHub`; `src/components/Bell.jsx` (bell and notification drawer); `src/components/ui.jsx` gained `Photo`, `SnapChip` and the photo-aware `CameraPanel`; `src/lib/media.js` holds photo pixel sizes; `public/media/` holds the five resized photos.

Phase 1R notes: `src/app/SignIn.jsx` replaces `RoleChooser.jsx`. `src/features/demo/GearPanel.jsx` replaces `DemoDrawer.jsx`. `src/components/icons.jsx` holds the icon set (`Icon`, `CATEGORY_ICON`, `ITEM_ICON`). `ui.jsx` gained `Avatar`, `AccountMenu`, `GearButton`, `Skeleton` and `CameraPanel` (was `CameraPlaceholder`) and is about 70 lines. Logos are in `public/media/logos/`.

Phase 1 notes: `src/components/ui.jsx` stays one file (about 60 lines) and splits into `ui/` when it passes about 250 lines. `src/lib/roles.js` holds the role tabs and landing routes. `src/features/clinic/TempPhase.jsx` is the `TEMP-PHASE` stand-in for all five Clinic tabs.

Phase 5 notes: `src/features/chat/` is `Conversation` (used by both accounts), `ChatList` (the Clinic Chat tab, list and conversation side by side from 768 px, open conversation kept in the URL as `?with=<farm id>`) and `FarmChat` (the Farm page `#/farm/chat?with=<provider id>`, not a tab). `src/lib/chat.js` holds the pure helpers (`MAX`, `convOf`, `unreadIn`, `chatPath`, `voice`, `pickReply`). `src/lib/data/chatSeed.js` and `src/lib/data/chatActions.js` hold the seeds and the actions. `TempPhase.jsx` was removed, with its route and `temp` in `src/strings/en.js`: no `TEMP-PHASE` scaffold is left.

## 18. Phases

Each phase is one session, one prompt, one zip. A phase builds only its own scope. Later phases are not started early.

**Status: P1, P1R, P2, P3, P4 and P5 done (`anomalvet_P5_2.0.zip`, version 2.0.5). Next: P6 (Polish and release).**

| Phase | Name | Scope | Verify (sandbox) | Zip |
|---|---|---|---|---|
| **P1 (done)** | Foundation | Data model v2 (camera only, no temperature or humidity, new settings, anomaly catalog, storage key v2). Status logic rewrite. Roles: splash, role chooser (replaced by sign-in in P1R), role guard, Farm and Clinic shells with their tabs (Clinic tabs show a labeled `TEMP-PHASE` empty state until built). Three-tier responsive shell. New tokens. Farm Home and Cages adapted to camera-only (activity, cough, last feeding, "Auto Detected Anomalies" rename and "No anomaly detected"). Care & Supplies renamed from Vet, content as in 1.1. Reports keeps the 1.1 form until P3. Demo tools: Switch role. `package.json` 2.0.0 | Build passes. Both roles reach all tabs. Wrong-role URL redirects. Search finds no temperature or humidity. Shell correct at 360, 768, 1024, 1366 | `anomalvet_P1_2.0.zip` |
| **P1R (done)** | Finished-look retrofit | Remove the Demo banner and all visible demo, placeholder, simulated and TEMP wording outside the gear (Section 4 rule 3). Sign-in screen replaces the role chooser, two accounts (Section 6), account menu with Sign out replaces the role chip, `session` in storage. The gear replaces the Demo tools button and drawer, with Accounts, Scenarios built so far, Data states, Reset demo and About this demo (Section 15). Splash becomes logo only. Seeds and strings renamed to the invented names and safe contact details (Section 14). Generated logos for the Farm account and the Clinic account p1 (Section 9A). One icon set across the app, including the Feed, Supplements, Supplies and Medicine icons for later phases (Section 9B, `docs/LICENSES.md`). UI quality bar (Section 7). Cage caption "Cage status", flag text without "(demo)". Clinic `TEMP-PHASE` scaffolds keep the marker in code and show neutral visible text. No new features | Build passes. Search of visible strings finds no "demo", "placeholder", "simulated", "TEMP" outside the gear panel and its strings. Both accounts sign in by form and by gear, wrong email shows an error, Sign out works, signed-out and wrong-account URLs redirect. Gear reachable on splash, sign-in and both shells at 360, 768, 1024, 1366. Reload keeps the session | `anomalvet_P1_2.0.1.zip` |
| **P2 (done)** | Farm monitoring | Photo pipeline and camera panels with photos, capture-time chips and fallbacks. Full Auto Detected Anomalies (catalog, snapshots, bold labels). Feeding schedule (typed), feeding records, bell and notification drawer (Farm). Cages: readings, activity trend, cough, Feeding log, Data hub. Farm scenarios added to the gear. Feed icon on the feeding schedule | Photos load, missing photo falls back. Feeding time scenario records a session. Bruise and wound scenarios show snapshots. Charts show thresholds. Data hub toggles 7 and 30 days. No demo wording outside the gear | `anomalvet_P2_2.0.zip` |
| **P3 (done)** | Care & Supplies and Reports | Providers and vets with availability, generated logos for p2 and p3 (p1 exists), Care & Supplies cards and detail tabs, Products (read-only) with category and item icons. The email-style composer (multi To, Subject, suggested Severity, auto From and Date, attachments, Include detected anomalies, bold preview, confirm, per-recipient delivery with plain Queued, Sent, Delivered). Sent reports. Prepare report prefill | Multi-recipient send shows one delivery row per recipient. Others requires text. Prefill works from Home and Cages. Attachments never leave the browser. Logos and icons render, with the initials fallback when a logo file is removed | `anomalvet_P3_2.0.zip` |
| **P4 (done)** | Clinic account | Clients (with client-farm logos), Inventory (with Feed, Supplements, Supplies, Medicine icons), Reports inbox, Vet Profile and availability sync, clinic top bar and bell. Scenarios Incoming report and Change vet availability added to the gear. Farm Products fed by inventory | A report sent as Farm appears in the clinic inbox. Availability changed as Clinic shows on Farm. Inventory edits persist across reload and reset restores. Inventory shows the right icon per category | `anomalvet_P4_2.0.zip` |
| **P5 (done)** | Chat and cross-role flows | Chat on both sides, replies that look like ordinary replies, report-linked chat, unread markers, chat notifications, farm Message and Chat buttons, Incoming chat message scenario in the gear | Farm to clinic message gets a reply. Clinic to farm message notifies the farm. Report chat chip shows | `anomalvet_P5_2.0.zip` |
| **P6** | Polish and release | Layout audit at all widths. Keyboard, focus, 44 px targets, contrast. Loading, empty and error on every call. Copy review for diagnosis, treatment and dosage wording **and for demo leftovers outside the gear**. No-network scan, bundle size check. Final `docs/DEMO_SCRIPT.md` (sign in by gear, scenarios, sign out). Whole acceptance checklist | Section 19 passes. Final scenario run for both accounts | `anomalvet_P6_2.0.zip` |

## 19. Acceptance checklist

**Every phase** (Claude runs these in the sandbox and states what could not be verified):

- [x] `npm install` and `npm run build` succeed with no errors or warnings that matter
- [x] The built `dist` opens locally with the base path applied, with no console errors
- [x] Code search shows no requests or URLs except the app's own files (no CDN, fonts, tiles, analytics)
- [x] No demo, placeholder, simulated or TEMP wording visible outside the gear panel (re-check from P1R on). The gear is present on every screen including sign-in
- [x] No diagnosis, disease name, treatment, medicine advice or dosage anywhere in UI, seeds or scripted replies
- [x] No temperature or humidity anywhere
- [x] Status never by color alone (icon plus text), including availability and stock chips
- [x] No hard-coded UI text outside `src/strings/en.js`, no seed or `localStorage` import outside `src/lib/data/`
- [x] Controls at least 44 px, visible focus
- [x] Reload keeps local changes, Reset demo restores the seed, app works with storage blocked
- [x] `CHANGES_P{n}.md` matches the real difference between the previous zip and this one
- [x] `PLAN.md` Sections 18, 19, 20, 22 updated

Ticked at P1 (P1 scope only, re-checked each phase). Notes: availability and stock chips do not exist yet (Phases 3 and 4). Controls were measured at 44 px or more on every P1 screen at all eight widths. The focus ring comes from one global rule and was not checked by eye. Pre-existing 1.1 literals remain outside the strings file (units such as "kg" and "%", chart colors), left alone under the surgical-changes rule.

Ticked at P1R: the demo-wording box. Checked in a browser run of the built code (visible text and `aria-label`, `title`, `alt`, `placeholder` attributes, outside the gear panel) on the splash, sign-in, all four Farm tabs, all five Clinic tabs, the camera-off state, the error state and after a report send. All earlier boxes were re-run and still hold. The `npm run build` box is **not** re-ticked as a Vite result: in the P1R sandbox the npm registry was unreachable, so the build was checked with esbuild and stand-ins for `react-router-dom` and `recharts`. Run `npm run build` (GitHub Actions does) to confirm.

Ticked at P2 (P2 scope, all earlier boxes re-run). Checked in a browser run of the built code with a controlled clock: feeding time notification and session recording at the scheduled time, Done status, typed schedule (validation, save, reload), bell count and Mark all as read, bruise, wound, coughing, no-eating detections with snapshots and eat times, Data hub 7 and 30 days, threshold lines, Back to normal, Feeding time now, Camera lost, a missing photo falling back to "No snapshot available", storage blocked, only own-origin requests, no demo wording outside the gear (27 checks), and 8 widths with no horizontal scroll and no control under 44 px on Home and Cages. The `npm run build` box is **not** re-ticked as a Vite result: the npm registry was unreachable again, so the build was checked with esbuild and stand-ins for `react-router-dom` and `recharts` (the chart stand-in draws from the same props; it is not the real library). Run `npm run build` (GitHub Actions does) to confirm.

Ticked at P3 (P3 scope, all earlier boxes re-run). Checked in a browser run of the built code (252 checks): Care & Supplies cards and detail tabs for p1, p2, p3 (tab hidden by kind, three availability states, "Veterinarian: not available"), Products with the four category icons and In stock, Low and Out chips, logos loading and the initials fallback when the p2 and p3 files are removed, composer validation (recipient, subject, Others text, message or detections), many recipients with search, suggested and editable severity, automatic From and Date, 2000-character limit, attachments (5 files, 2 MB each, images as object URLs, metadata only saved), Include detected anomalies, bold preview headings as elements with HTML typed by the user shown as text, confirmation dialog, one delivery row per recipient passing Queued, Sent, Delivered, Sent reports list and detail, bell notification, Prepare report prefill from Home, Cages and the gear, Send report from a provider, reload and Reset demo, an old P2 saved state, storage blocked, only own-origin requests (blob and data aside), no demo wording outside the gear on 9 screens, no temperature, humidity or treatment words, and 8 widths with no horizontal scroll and no control under 44 px on Care, provider detail, Reports, the composer, the confirmation dialog and the sent detail. The `npm run build` box is **not** re-ticked as a Vite result: the npm registry was unreachable again, so the build was checked with esbuild, stand-ins for `react-router-dom` and `recharts`, and the sandbox's React 19 (the repo declares React 18). Run `npm run build` (GitHub Actions does) to confirm. The focus ring was not checked by eye.

Ticked at P4 (P4 scope, all earlier boxes re-run). **This time the npm registry was reachable, so `npm install` and `npm run build` ran for real** (Vite 5.4.21, React 18.3.1, react-router-dom 6.30.6, recharts 2.15.4): the build passes, and a second build with `VITE_BASE=/anomalvet-test/` served from a sub-path loaded with no console errors, no failed requests and all four logos resolving. Checked in a browser run of the built code (365 checks, all passing): a report sent as Farm reaching the Clinic inbox marked New with a bell notification, opening it clearing New, the email layout (To, Subject, Severity, From, Date, Message, detected anomalies with the safety line, attachment name, size and icon), master-detail side by side from 768 px and full screen with Back below 768 px, the Farm's Sent list excluding other farms' reports, Clients (three logos loading, unread text, report history opening the report in the inbox), Inventory (four category groups, the item icon rules, stock chips with icons, plus, minus, minus disabled at zero, Set quantity with validation, Add item with validation and with no dosage or usage field, category filter, search, no-match state, delete with confirmation and Cancel, empty state), reload keeping edits, Reset restoring the seeds, Farm Products reading the clinic's edits, availability changed as Clinic showing on the Farm cards and detail with "Updated just now", arrow keys on the availability control, shop card edit with validation persisting and showing on the Farm side, the Incoming report and Change vet availability scenarios (and no Farm scenarios for the Clinic account), the Clinic bell, wording scans (no demo, placeholder, simulated, sample or TEMP wording outside the gear, and no dosage, treatment, disease, temperature or humidity words) on 13 screens and dialogs of both accounts, storage blocked, an old P3 saved state, corrupt saved values, the initials fallback for missing client logos, the error state and retry, own-origin requests only, and 8 widths with no horizontal scroll and no control under 44 px on Clients, Inventory (and its three dialogs), Reports (list and detail), Vet Profile, the client drawer, the bell and Farm Products. Not verified: the deployed Pages site, a real tablet and phone, the focus ring by eye, and the look of the screens was only checked by eye in six screenshots (Inventory at 1366 and 390 px, Reports at 1366 and 820 px, Clients at 820 px, Vet Profile at 390 px).

Ticked at P5 (P5 scope, all earlier boxes re-run). `npm install` and `npm run build` ran for real again (Vite 5.4.21, React 18.3.1, real `react-router-dom` and `recharts`). Checked in a browser run of the built code (277 checks, all passing, after the account names were applied): a Farm message getting one scripted reply 3 to 6 seconds later from the veterinarian (no demo wording), a burst of messages getting one reply, replies by provider kind (clinic wording for Northfield, store wording for Harvest), the 500-character limit and counter, a blank message disabled, typed HTML and an image tag shown as text with line breaks kept, Enter and Shift+Enter, reload keeping the thread, a reply still arriving after a reload, Reset demo during a pending reply leaving no stray reply, the Clinic bell notification and unread text for a Farm message, the "N new messages" divider, bell notifications opening their chat and clearing, no notification while the chat is open, a Clinic message giving the Farm a notification and unread text on the Message button and the provider card with no auto reply, Back from a chat returning to the provider or to the sent report, the Chat button per recipient and the report chip (subject and date) from both sides, Open chat on the client drawer, Reply via chat in the inbox, the Incoming chat message scenario for both accounts (each side with its own run of messages), the Chat tab's error state, role guards and bad `?with=` values, old and corrupt saved states, storage blocked, wording scans on 11 screens (no demo, placeholder, simulated, sample or TEMP wording, and no diagnosis, treatment, dosage, temperature or humidity words, apart from the required line "Possible anomaly. Not a diagnosis. Consult a veterinarian."), own-origin requests only, and 8 widths with no horizontal scroll and no control under 44 px on the Farm chat page, provider detail and cards, the sent report with its Chat buttons, the Chat list and conversation, the client drawer and the inbox detail. Code search: no `dangerouslySetInnerHTML`, no storage or seed import outside `src/lib/data/`, no URL in `src`, no `TEMP-PHASE`. Not verified: the deployed Pages site, a real tablet and phone (including the on-screen keyboard and Enter to send), the focus ring by eye, and the look of the screens was checked by eye in six screenshots (Farm chat at 1366, 820 and 390 px, Clinic list and conversation at 1366 and 390 px).

**Final (P6) additionally:**

- [ ] Both accounts: every tab reachable by sidebar, rail or bottom bar, by keyboard and by direct hash URL. Wrong-role URL redirects
- [ ] Layouts usable at 360, 390, 430, 768, 820, 1024, 1366 and 1920 px with no horizontal page scroll. Bottom bar below 768, rail 768 to 1023, full sidebar from 1024
- [ ] Photos load with a capture-time chip, fall back when missing, and no overlays are drawn
- [ ] Report composer: multi To, three subjects, suggested severity editable, auto From and Date, attachments (browser only), bold preview, confirm, per-recipient delivery
- [ ] Cross-role: farm report arrives in the clinic inbox, availability and inventory changes show on the farm side, chat works both ways
- [ ] Exactly two accounts exist. Sign-in by form and by gear, Sign out, and redirects all work
- [ ] One icon set everywhere. Feed, Supplements, Supplies and Medicine icons show in Inventory and Products. Every provider, account and client farm shows its logo, with the initials fallback
- [ ] Every scenario in Section 15 works. `docs/DEMO_SCRIPT.md` matches
- [ ] Contrast meets 4.5:1 for text and 3:1 for icons and borders
- [ ] No seed, file or photo contains a real person, farm, clinic, phone number or address
- [ ] User check: deployed Pages site on a laptop, a tablet and a real phone, and the demo walkthrough runs start to end for both roles

## 20. Environment State

Update after every phase. **Never paste keys here.**

| Item | Status / value |
|---|---|
| Current version | **2.0.5 after P5** (simulated chat on both sides: the Clinic Chat tab, the Farm chat page from Care & Supplies and from sent reports, scripted replies after 3 to 6 seconds, report chip, unread text, chat notifications in the bell, Message, Chat, Open chat and Reply via chat buttons, Incoming chat message in the gear, the last `TEMP-PHASE` scaffold removed). Before that **2.0.4 after P4** (Clients with client-farm logos and report history, editable Inventory with category and item icons and stock chips, Reports inbox with New markers and master-detail, Vet Profile with the shop card and the availability control that shows on the Farm side, Clinic top bar and bell, Farm Products fed by the inventory, Incoming report and Change vet availability in the gear). Before that **2.0.3 after P3** (providers and veterinarians with three availability states, Care & Supplies cards and Clinic and Store detail tabs, read-only Products, generated logos for p2 and p3, the email-style report composer with live preview, confirmation, per-recipient delivery and Sent reports, Prepare report and Send report prefill). Before that **2.0.2 after P2** (feeding schedule typed by the raiser, automatic feeding records, bell and notification drawer for the Farm account, photos with capture-time chips, full Auto Detected Anomalies, Readings, Feeding log, Data hub, farm scenarios in the gear). Before that **2.0.1 after P1R** (logo-only splash, two-account sign-in with stored session, account menu with Sign out, gear with Accounts, Scenarios built so far, Data states, Reset demo and About this demo, Lucide icon set, generated logos for Myrna Saylongo Piggery and Rosario, invented seed names, UI quality bar applied, no visible demo wording outside the gear) |
| v2.0 phase status | **P1, P1R, P2, P3, P4 and P5 done. P6 (Polish and release) is next.** |
| Last zip delivered | `anomalvet_P5_2.0.zip` (`package.json` 2.0.5). Before it: `anomalvet_P4_2.0.zip`, `anomalvet_P3_2.0.zip`, `anomalvet_P2_2.0.zip`, `anomalvet_P1_2.0.1.zip`. Zip has no `package-lock.json`, as in 1.1 |
| GitHub repo | Name not recorded. The workflow reads the repo name, so no code change is needed |
| Repo visibility | Must be public for GitHub Pages on the free plan. Nothing sensitive may be committed |
| Pages source set to "GitHub Actions" | Unknown. Set under Settings > Pages > Source before the first deploy |
| Logos | In 1.1: `public/brand/anomalvet-logo.png`, `anomalvet-mark.png` (same file as the logo), `favicon.png` |
| Photos | Supplied and resized in P2: `cage-c1.jpg`, `cage-c2.jpg`, `cage-c3.jpg`, `anomaly-bruise.jpg`, `anomaly-wound.jpg` in `public/media/` (1280 px or 1195 px wide, 114 to 188 KB each, about 770 KB in total). Originals are not in the repo. The user must confirm the photos show no people, faces or identifying signs and that the user may use them |
| Theme | Light pink and white. Availability tokens added in P1 (contrast 4.67:1 or better on white, page and sidebar). First used in Phase 3 (Online (remote), On-site and Not available chips). UI quality bar added in Section 7 (applied in P1R) |
| Thresholds | Defaults only, not confirmed with a veterinarian. Cough defaults are Claude's own |
| Provider, vet, clinic and store details | Invented names with safe contact details (`.example` emails, `0900 000 0000` style phones, invented streets), marked `is_placeholder: true` in seeds. Replace with verified real values before any real use |
| `TEMP-PHASE` scaffolds (after P5) | **None.** The last one, the Clinic Chat stand-in (`TempPhase.jsx`, its route and `temp` in `src/strings/en.js`), was removed in P5. The only "TEMP" left in code is the AnomalVet wordmark fallback in `src/components/ui.jsx` (used only if the logo file is missing, as `CLAUDE.md` requires) |
| Logos and icons | AnomalVet logo user-supplied (in repo). Generated by Claude (Section 9A): `farm-riverbend.svg` and `p1-greenleaf.svg` done in P1R, `p2-northfield.svg` and `p3-harvest.svg` done in P3, `farm-sunridge.svg` and `farm-lakeshore.svg` done in P4 (each about 450 bytes, shapes only). Icons: Lucide (ISC) as inline SVG in `src/components/icons.jsx`, notice in `docs/LICENSES.md`, not in `package.json`. In P1R the geometry came from the Lucide set inside the `react-icons` package in the sandbox, because `lucide-static` could not be installed offline |
| Size of `src/lib/data/index.js` | 317 lines after P5 (309 after P4), over the 250-line guideline. The new chat code went into its own files (`chatSeed.js`, `chatActions.js`) so the file grew by 8 lines only. A split into `demo/` (seeds, persistence, actions) is still due, best done in P6 where nothing else changes |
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
| Clinic account | One combined clinic and store, "Rosario Veterinary Clinic" (name given by the client, 2026-11-30; everything else about it is invented) |
| Online and offline vet | **Online (remote)** is off-site and reachable through the app. **On-site** is at the shop. **Not available** otherwise |
| "Data hub" and "Monthly" | Data hub section on Cages with 7-day and 30-day ranges |
| Notifications | In-app only |
| Chat | Scripted replies that look like ordinary replies, text only |
| Photos | User-supplied, local files, resized in the sandbox |
| Raiser name | "Juan Dela Cruz" (a generic Filipino placeholder name), farm "Myrna Saylongo Piggery" |
| "AgriVet Trading" | Not used anywhere. Replaced by "Rosario Veterinary Clinic", the name the client gave on 2026-11-30 |
| "Software III" in the notes | Ignored (taken as a page label) |
| Auth | Demo sign-in with exactly two accounts, any non-empty password, and a one-tap sign-in in the gear. Real sign-in is out of scope |
| Auto-send | **Raiser confirms.** App suggests, raiser sends |
| How reports and chat reach clinics in the real system | Out of scope. Simulated gateways |
| Data handling (RA 10173 and farm records) | Demo holds synthetic data only. A handling plan is needed before real data is entered |
| Repo name | Taken from the repo by the workflow |
| Where the demo is disclosed | Only in **About this demo** in the gear, in `docs/DEMO_SCRIPT.md` and in the repo README. Not on working screens (Section 4 rule 3) |
| Invented names and contact details | Section 14. `.example` emails and `0900 000 0000` phones are safe by construction. Street and barangay names are invented and may coincide with real ones. Change them if the client objects |
| Photo caption | A capture-time chip such as "Snapshot 7:05 AM", no "Demo" and no "Live" |
| Logos | AnomalVet's is user-supplied. All others are generated abstract SVG marks (Section 9A) |
| Icons | Lucide (ISC), copied as inline SVG, no dependency (Section 9B). Product icons are generic category icons, not brand pictures |
| TEMP-PHASE scaffold text | Marker stays in code and strings comments. Visible text is neutral, such as "This section is being set up." Removed by P4 and P5 |
| Provider medicine names | Generic class names only (Antiseptic spray, Dewormer). No brand, dosage or usage |

| Feeding gap versus the schedule (found in P1) | The rule is built as written in Section 13. With the 12 h default, the overnight gap (about 14.5 h) puts every cage at Watch from about 4:30 AM to the morning feeding. Defaults not changed. Decision for the user and a veterinarian: raise `feed_gap_watch_h` (for example 16), or ignore the gap overnight. Present outside that window |
| Activity label at night | The Inactive label uses `activity_watch` scaled by `night_factor`, so a label never says Inactive while the cage status is Normal. `activity_high` is not scaled |
| Report form signs and new anomaly kinds | Removed in P3 with the 1.1 form. The composer carries detections as frozen copies (kind, cage, pig, time, confidence, snapshot) instead of observed signs |
| Feeding sessions in P1 | Seeded only. The simulator that records a session when the schedule time passes arrives in P2, so a tab left open past a feeding time does not record it yet |
| Bell | Not in P1 or P1R. Farm bell arrives in P2, Clinic bell in P4. The top bar has no bell until then |
| Reset demo | Also clears the session, so it returns to sign-in (built in P1R) |
| Splash | Logo only, about 1.2 s, once per browser session, skippable by tap or key. A stored session skips sign-in after the splash. **Replay splash** (gear) signs out, plays the splash and ends at sign-in |

| Photo capture chip (P2) | The chip sits directly under the photo, in the caption row, not on it, so the photo is shown as supplied with nothing drawn over it. Text "Snapshot 7:05 AM", with "Yesterday" or the date when not today |
| Snapshot time (P2) | The still is taken when a feeding starts, so its capture time is the latest feeding start for that cage. The photo files are the same stills all day |
| Feeding time now (P2) | Records the next slot that has not fired yet (the afternoon slot if both have fired), starting in seconds. If that slot already has records for today they are replaced by the compressed ones. Durations show as 1 min |
| Schedule edits (P2) | Recorded feedings are never rewritten. A time moved to the past does not fire. A time moved later fires at the new time, and a cage that already has a record for that slot today is not recorded twice |
| Detections by rule (P2) | Besides the scenarios, a Coughing pattern detection appears when coughs in the last hour reach `cough_watch_per_h`, and No eating for 24 hrs when the gap reaches `feed_gap_alert_h`. Both come from settings |
| Eat times (P2) | The No eating detection lists the last two recorded feedings of the cage (day, start, end) |
| Notifications (P2) | Farm only. Kinds: feeding time, feeding recorded (once per slot, when every cage has finished), feeding not detected yet (after `feed_grace_min`), anomaly detected, report delivered. Chat messages arrive in P5, the Clinic bell in P4. Two read seed items (yesterday's feedings) |
| Prepare report on an anomaly card (P2) | Fills the form from that anomaly. `prepState(s, cageId, anomalyId)` takes an optional anomaly id |
| Reports attach preview (P2) | The existing "Attach snapshot" panel now shows the cage's photo. Nothing else in Reports changed (P3 rebuilds it) |
| Known finding, unchanged | A saved open anomaly keeps its original detection time across reloads (seed anomaly `a1`), so its age grows. Seen in P1, not changed in P2 |

| Composer placement (P3) | A mode of the Reports page (list, composer, sent detail), no new route. Tapping the Reports tab while composing returns to the list and the draft is discarded. Prepare report and Send report open it through router state |
| Include detected anomalies (P3) | Section 12 says the block is "still editable text". Built as per-detection tick boxes plus an editable Message. The block's own wording comes from `report_templates` and is not free text. From Prepare report the cage's open detections are all ticked, from an anomaly card only that one. From New report the list covers every cage |
| Cage in the composer (P3) | No cage selector (it is not in the Section 12 layout). The cage comes from Prepare report, or from the included detections. `cage_id` is set when all included detections share one cage |
| Message opener (P3) | Prepare report fills the Message with "Please have a veterinarian look at cage C2." (seed `opener`), editable. Cages with no open detection can still be reported with that text |
| Snapshot in a report (P3) | A detection with its own photo uses it. Otherwise the cage's current camera photo with its capture time (only when the camera is on). Past seed reports keep only their own photos |
| Severity suggestion (P3) | Urgent when a related cage is at Alert or an included detection has confidence 80 percent or more, otherwise Routine. Computed live until the raiser picks one |
| Sending and detections (P3) | Sending a report does not change a detection's status. Cage status and the report suggestion logic are unchanged |
| Delivery (P3) | Each recipient moves Queued, Sent, Delivered with staggered short delays. There is no failed state in the composer. The error toggle in the gear still shows the page error state. The Farm bell gets one notification when every recipient is Delivered |
| Clinic side of a sent report (P3) | The report and its recipient rows are stored with `read_by_provider` false. The Clinic inbox, the Clinic bell notification and unread markers are built in P4 |
| Message and Chat buttons (P3) | Not built. The Care & Supplies detail has Send report only. Message, and Chat per recipient on a sent report, come with chat in P5 |
| Products on the farm side (P3) | Name, unit, category icon, item icon and a stock chip (In stock, Low at or below `low_at`, Out at zero). No quantity, no dosage or usage. Updated time is the newest item. Items are seeds until P4 makes them editable |
| Attachments (P3) | Never read or uploaded. Only name, type and size are kept, image previews are object URLs that are revoked on removal and when the composer closes. A sent report shows names and sizes, no thumbnails |
| Care & Supplies cards (P3) | The same card in both sections. The veterinarian summary shows in the Clinics section only. View from Clinics opens the Clinic tab, from Stores the Store tab |
| Veterinarian summary on cards (P3) | Available vets are listed with their chip. When none is available the card says "Veterinarian: not available" |

| Chat buttons on Clients and the inbox (P4) | Section 11 lists **Open chat** (client drawer) and **Reply via chat** (inbox detail). Not built in P4: Chat is a Phase 5 scaffold, and a button that opens it would show an unfinished screen. They come with chat in P5, together with the Farm's Message and Chat buttons |
| Past reports from the other client farms (P4) | Three seed reports to p1 from Sunridge Farm and Lakeshore Hog Farm (Section 14) so every client has a last report time and an unread count, and so the Incoming report scenario has a sender that is not the Farm account. They carry another `farm_id`, so they never appear in the Farm's Sent reports |
| Incoming report scenario (P4) | Delivers the next of four short reports (Sunridge or Lakeshore, routine or urgent, one with a frozen Inactive detection, one with a Coughing pattern detection, no photos) already `delivered` and unread, with a Clinic bell notification. Wording is seed data and names no disease, treatment or dosage |
| Inbox timing (P4) | A Farm report shows in the Clinic inbox when its delivery to p1 reaches Delivered (a few seconds after sending), and the Clinic bell notification is created then. A report whose delivery was completed by reloading the page shows in the inbox without a bell notification |
| Attachments in the inbox (P4) | Only name, type and size are kept, so a received attachment shows an image or file icon with its name and size. There is no thumbnail, because the browser file is never stored (Section 21, Attachments) |
| Unread (P4) | Opening a report marks it read. There is no "mark unread". Unread counts on Clients and the inbox header are text ("2 new"), never color alone |
| Open report in the URL (P4) | The inbox keeps the open report as `?r=<id>`, so the browser Back button returns to the list on a phone and a Clients history row can open its report. Tapping the Reports tab clears it |
| Inventory rules (P4) | Quantity is a whole number from 0 to 99999, minus stops at 0, Add item needs a name and a unit (quantity and low-at default to 0 and 5). New items get the default icon of their category (wheat, flask, box, pill). Only the signed-in shop's items are listed, the other shop's items stay read-only. Delete asks first. Seed Feed items now use the wheat icon (they used the package icon, which is the Supplies category icon) so each category has its own icon |
| Stock updated time (P4) | Each edit sets the item's `updated_at`. Saved edits keep their real time, so an edited item reads "Updated 3 h ago" after a reload. Inventory, availability and the shop profile are saved as whole lists, so after a reload all of their times are the saved ones, not regenerated. Reset demo restores relative times |
| Shop card (P4) | Shop name, opening hours, address, email, phone and the service lists are text inputs saved with **Save changes** (not on every key). Clinic and store services are two lists, one service per line, up to 12 lines of 80 characters, shown only for the kinds the shop has. Kind chips are not editable. Changing the shop name also renames the Clinic account's name in the top bar and each veterinarian's shop name |
| Availability control (P4) | Three options as a radio group (arrow keys move the choice). A change applies at once, shows "Updated just now" for a minute then "Updated N min ago" on both sides, and gives the Clinic bell a confirmation. Choosing the current option does nothing |
| Clinic bell (P4) | Same bell as the Farm's, with the Clinic's own notifications (new report, availability changed). **Mark all as read** marks only the signed-in account's notifications |
| Clinic route guard and landing (P4) | Unchanged from P1R: the Clinic account lands on Reports and cannot open Farm routes |
| Who replies (P5) | A farm message to a shop gets one scripted reply 3 to 6 seconds later, from the shop's first veterinarian who is not set to Not available (for Rosario, Dr. Elena Reyes), otherwise from the shop name (the store, or a clinic with no available veterinarian). The label is stored with the message. Replies work for every provider, not only Rosario, so no chat looks dead. Clinic wording for clinics, store wording for stores, used in turn. A burst of messages gets one reply. A reply still due when the page reloads (message under 15 seconds old) is sent after the reload |
| Clinic to farm (P5) | No reply. The Farm account gets a bell notification and unread text, unless it has that conversation open |
| One conversation per farm and shop (P5) | As Section 13 says. `report_id` is the report the chat was last opened from (Chat on a sent report, Reply via chat in the inbox). Opening the chat from Message or Open chat keeps the existing link, so the chip stays until another report is chosen. The chip is information, not a link: "Report: <subject>, <date>" |
| Unread (P5) | Text always: "1 new message" on the Care card, the Message button, the Chat button, the Open chat button and the chat list, "2 new" in the Chat header, and a divider "1 new message" inside the thread, worked out when the conversation is opened. Opening a conversation clears its unread state and its bell notification. A message that arrives while that conversation is open is read at once, with no notification. One unread chat notice per conversation, so a burst does not fill the bell |
| Chat notifications (P5) | Kind `chat`. Farm: "New message from Dr. Elena Reyes." Clinic: "New message from Juan Dela Cruz." Tapping one marks it read and opens its chat (an addition: other notifications only mark as read). Only Myrna Saylongo Piggery and Rosario have signed-in sides, so messages in other conversations get no notification |
| Routes (P5) | Farm `#/farm/chat?with=<provider id>`, as Section 6. Clinic `#/clinic/chat` with the open conversation as `?with=<farm id>` (an addition, like `?r=` in the inbox). A missing or unknown Farm provider goes to Care & Supplies, an unknown Clinic farm shows the list. Back on the Farm page returns to the previous screen, or to the provider when the page was opened by address. A chat opened from a sent report returns to that report (the report view is reopened through router state `{ view }`) |
| Message limits and keys (P5) | Plain text, up to 500 characters (the box stops at 500 and shows "N of 500 characters"), blank messages cannot be sent, line breaks are kept, rendered as text. Enter sends and Shift+Enter starts a new line (an assumption for the on-screen keyboard to confirm on a real phone) |
| Chat entry points (P5) | Message on the provider detail (secondary button beside Send report), Chat per recipient on a sent report, Open chat in the client drawer, Reply via chat in the inbox detail. These were left out in P3 and P4 and are now built. No chat tab for the Farm, no unread badge on the Clinic's Chat tab (the list, the Clients and inbox buttons and the bell carry the unread text) |
| Clinic chat list (P5) | All client farms are listed (three), newest message first, farms with no messages last, so the Clinic can start a conversation with any client |
| Incoming chat message (P5) | Farm account: the next of four short messages from Rosario arrives with a bell notification. Clinic account: the next of four short messages from Sunridge Farm, Lakeshore Hog Farm, Myrna Saylongo Piggery and Sunridge Farm again, from the farm's contact. Each side has its own run, restarted by Reset demo or a reload. No reply follows. Wording is seed data and names no disease, treatment, medicine or dosage |
| Chat storage (P5) | Conversations and messages are saved in `anomalvet.demo.v2`, so a reload keeps them and a saved message keeps its real time. Reset demo restores the three seed messages. The chat has no limit on the number of messages |
| Demo account names (P5 revision) | The client gave the names: Farm account **"Myrna Saylongo Piggery"**, Clinic account **"Rosario Veterinary Clinic"** (they replace Riverbend Piggery and Greenleaf Agrivet & Vet Clinic everywhere: seeds, the client list, notifications, chat, docs, `CLAUDE.md`). The sign-in emails and the shop and client contact emails follow the names (`raiser@saylongo.example`, `clinic@rosario.example`, `hello@rosario.example`, `hello@saylongo.example`). The raiser stays **Juan Dela Cruz** (only the farm was renamed). The shop stays "both" (clinic and store). Logo file names `farm-riverbend.svg` and `p1-greenleaf.svg` are kept (never shown, and renaming them would add files to delete in GitHub). A save made under other demo names is dropped once, automatically (the save carries a `seed` stamp of the two names; edits in Vet Profile do not change it), so a browser that visited before shows the new names without pressing Reset demo. In the phone header a long name wraps onto up to three lines |

Still to confirm with the client: real clinic, store and vet details, threshold values with a veterinarian, what the real detection model flags, how reports reach clinics in the real system, whether "Monthly" reporting is wanted, and the meaning of the illegible notes.

## 22. Progress Log

Claude outputs the full updated `PLAN.md` at the end of every phase, with a new row here.

| Date | Phase | Done | Next | Notes / decisions |
|---|---|---|---|---|
| 2026-10-26 | Planning (v1.0) | `CLAUDE.md` and `PLAN.md` drafted from the user's five-screen sketch. Single build | Build v1.0 | One role, PC and phone, light pink and white, simulated gateway, placeholder camera icons |
| 2026-11-27 | **P1 Foundation (2.0.0)** | Data model v2 (camera only), status logic rewrite, splash, role chooser, role guard and routes, Farm shell and Clinic shell (`TEMP-PHASE`), three-tier responsive shell, availability tokens, Home and Cages camera-only, Care & Supplies (1.1 content), Reports (1.1 form, camera-only text), Switch role in Demo tools, version 2.0.0, interim `docs/DEMO_SCRIPT.md`. Demo banner now actually rendered (1.1 defined it but never showed it) | Run Phase 2 from `PROMPT.md` with `anomalvet_P1_2.0.zip` attached, plus the supplied photos | Finding: feed-gap default makes every cage Watch about 4:30 AM to the morning feeding (Section 21). Verified in sandbox: build, role flow, guard redirects, tiers at 8 widths with no horizontal scroll, scenarios, storage blocked. Not verified: deployed Pages site, real tablet and phone |
| 2026-11-26 | Planning (v2.0) | Client notes (`AnomalVet_Changes.pdf`) analyzed. `CLAUDE.md`, `PLAN.md` and `PROMPT.md` rewritten for v2.0 with six phases. 1.1 build reviewed (about 509 lines, single data file, single UI file) | Run Phase 1 from `PROMPT.md` with `anomalvet_1.1.zip` attached | Decisions: two roles, camera-only sensing, tablet support, real photos supplied by the user, email-style report with multi-recipient To, severity kept and auto-suggested, Care & Supplies replaces Vet, clinic tabs Clients, Inventory, Reports, Vet Profile, Chat, in-app notifications, simulated chat |
| 2026-11-27 | **P1R Finished-look retrofit (2.0.1)** | Demo banner and all visible demo, placeholder, simulated and TEMP wording removed outside the gear. Sign-in screen (two accounts, any non-empty password) and stored session replace the role chooser. Account menu with Sign out replaces the role chip. Gear (Accounts, Scenarios built so far, Data states, Reset demo, About this demo) replaces the Demo tools button and drawer, placed per Section 6. Splash is logo only. Seeds and strings use the invented names and safe contact details. Logos `farm-riverbend.svg` and `p1-greenleaf.svg` shown in the top bar and account menu. Lucide icon set across the app plus the Feed, Supplements, Supplies and Medicine icons, `docs/LICENSES.md`. UI quality bar applied (tokens, cards, skeleton loaders, empty and error states, neutral camera panel). Version 2.0.1 | Run Phase 2 from `PROMPT.md` with `anomalvet_P1_2.0.1.zip` attached, plus the supplied photos | Verified in the sandbox with an esbuild bundle and stand-ins for the router and charts (registry unreachable): 67 browser checks on sign-in, redirects, session, gear, scenarios, data states, reset, wording and storage blocked; 8 widths with no horizontal scroll and no control under 44 px; gear position at each tier. Not verified: the real Vite build, real `react-router-dom` and `recharts`, the deployed Pages site, a real tablet and phone, the focus ring by eye |
| 2026-11-28 | **P2 Farm monitoring (2.0.2)** | Photo pipeline (5 photos resized into `public/media`), camera panels with photo, capture-time chip and fallbacks on Home, Cages, anomaly cards and the Reports attach preview. Feeding schedule card (typed times, Feed icon, today's status per slot), simulator that notifies at each time and records feeding sessions, bell and notification drawer for the Farm account. Cages: Readings (activity, coughs, last feeding, each with age and freshness), full Auto Detected Anomalies (bold labels, snapshots, eat times, safety line, Prepare report per item), 24-hour trend, Feeding log, Data hub (7 and 30 days). Gear scenarios: Detect bruise, Detect wound, Coughing spike, No eating for 24 hrs, Feeding time now. Version 2.0.2 | Run Phase 3 from `PROMPT.md` with `anomalvet_P2_2.0.zip` attached | Verified in the sandbox with an esbuild bundle, stand-ins for the router and charts and a headless browser with a controlled clock (27 scenario checks, 8 widths, storage blocked). Not verified: the real Vite build, real `react-router-dom` and `recharts`, the deployed Pages site, a real tablet and phone, the photos' content and rights. Found and fixed during the run: the slot status ignored sessions recorded before the scheduled time |
| 2026-11-30 | **P3 Care & Supplies and Reports (2.0.3)** | Providers p1, p2, p3 and vets with Online (remote), On-site and Not available. Care & Supplies cards (Clinics and Stores) and provider detail with Clinic and Store tabs, read-only Products with category and item icons and stock chips. Generated logos for p2 and p3. Email-style composer: To with many recipients (scroll list, search, chips), Subject with Others text, suggested and editable Severity, automatic From and Date, Message (2000 characters), Attach image or file (5 files, 2 MB each, browser only), Include detected anomalies, live preview with bold headings, send confirmation, per-recipient delivery (Queued, Sent, Delivered). Sent reports list and detail. Prepare report from Home, Cages and the gear, and Send report from a provider. 1.1 report form, signs, template and 1.1 vets and stores removed. Version 2.0.3 | Run Phase 4 from `PROMPT.md` with `anomalvet_P3_2.0.zip` attached | Verified in the sandbox with an esbuild bundle, stand-ins for the router and charts, the sandbox's React 19 and a headless browser (251 checks, 8 widths, storage blocked, old saved state, own-origin requests only). Not verified: the real Vite build, real `react-router-dom` and `recharts`, React 18, the deployed Pages site, a real tablet and phone, the focus ring by eye, a real file picker on a phone |
| 2026-11-30 | **P4 Clinic account (2.0.4)** | Clients (three client-farm logos, contact, cages, last report time, unread text, drawer with report history), Inventory (four category groups, item and category icons, stock chips with icon and text, plus and minus, Set quantity, Add item, confirmed Delete, search and category filter, no dosage or usage fields), Reports inbox (New marker, email layout, attachments, master-detail from 768 px, full screen with Back on a phone), Vet Profile (editable shop card, veterinarian cards with the availability control), Clinic bell, reports sent by the Farm reaching the Rosario inbox with a notification, Farm Products reading the inventory, availability showing "Updated just now" on the Farm side. Gear: Incoming report and Change vet availability. Logos `farm-sunridge.svg` and `farm-lakeshore.svg`. Chat left as the `TEMP-PHASE` scaffold. Version 2.0.4 | Run Phase 5 from `PROMPT.md` with `anomalvet_P4_2.0.zip` attached | Verified in the sandbox with the real Vite build (registry reachable), React 18.3.1, real `react-router-dom` and `recharts`, and a headless browser (365 checks, 8 widths, storage blocked, old saved state, corrupt saved values, own-origin requests only, a sub-path build). Not verified: the deployed Pages site, a real tablet and phone, the focus ring by eye. Decisions: Open chat and Reply via chat wait for P5; 3 seed reports from the other client farms; `index.js` is 309 lines and should be split (P6) |
| 2026-11-30 | **P5 Chat and cross-role flows (2.0.5)** | Simulated chat on both sides: the Clinic Chat tab (client farms, newest first, unread text, conversation side by side from 768 px), the Farm page `#/farm/chat?with=` opened from Care & Supplies (Message) and from sent reports (Chat per recipient), plain text up to 500 characters, scripted replies 3 to 6 seconds after a Farm message that read as ordinary replies (no diagnosis, treatment or dosage), no reply to a Clinic message, report chip (subject and date), unread text and an in-thread divider, chat notifications in both bells that open their chat, Open chat (Clients) and Reply via chat (inbox). Gear: Incoming chat message for both accounts. The last `TEMP-PHASE` scaffold (`TempPhase.jsx`) removed. Version 2.0.5 | Run Phase 6 from `PROMPT.md` with `anomalvet_P5_2.0.zip` attached | Verified in the sandbox with the real Vite build, React 18.3.1, real `react-router-dom` and `recharts`, and a headless browser (277 checks, 8 widths, storage blocked, old and corrupt saved states, own-origin requests only). Not verified: the deployed Pages site, a real tablet and phone, the focus ring by eye. Found and fixed during the run: a message in a brand-new conversation was not counted as unread (its "seen" time equalled its send time); Back from a report's chat returned to the Reports list instead of the report; the Incoming chat message scenario shared one run between the two accounts. Decisions: Section 21 rows marked P5. Revision the same day: the client's account names applied (Section 21, Demo account names), stale-save guard added, phone header wraps long names; 277 checks passing |
| 2026-11-27 | **Planning (revision 2)** | `CLAUDE.md`, `PLAN.md` and `PROMPT.md` revised after P1: finished-product presentation, gear replaces the Demo tools button and role chooser, two-account sign-in, generated logos for fictional accounts and providers, one icon set with Feed, Supplements, Supplies and Medicine icons, P1R retrofit phase inserted, later phase scopes adjusted | Run P1R from `PROMPT.md` with `anomalvet_P1_2.0.zip` attached | Decisions: demo wording only inside the gear (About this demo); invented realistic names; any non-empty password; Lucide icons copied in the sandbox with no dependency; no "Live" label on photos, capture time chip instead |
