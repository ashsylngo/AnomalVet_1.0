# CLAUDE.md

This file has two parts.

- **Part 1: Behavioral guidelines** to reduce common LLM coding mistakes. These apply to every task.
- **Part 2: AnomalVet project specifications (v2.0, revision 2).** The scope, rules, stack, workflow and brand rules for this project.

Read `PLAN.md` at the start of every session. It holds the full plan, the phases, the seeded data specification, the environment state and the progress log.

If Part 1 and Part 2 ever seem to conflict, Part 2 wins for safety, delivery format and project rules, and Part 1 wins for how much code to write and how much to change. Section "How the two parts fit together" explains the common cases.

---

# PART 1: Behavioral Guidelines

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

---

# PART 2: AnomalVet Project Specifications (v2.0)

**Project:** AnomalVet, a responsive web app for **laptop, tablet and cellphone** with **two roles**:

- **Pig Farm (the raiser):** tabs **Home, Cages, Reports, Care & Supplies**. Watches cages through cameras, sees Auto Detected Anomalies, sets feeding times, sends email-style reports to clinics and stores, finds clinics and stores, chats with them.
- **Clinic account (clinic, store or both):** tabs **Clients, Inventory, Reports, Vet Profile, Chat**. Manages clients and inventory, reads incoming reports, sets the veterinarian profile and availability, chats with farms.

This is a **showcase demo on seeded, synthetic data that is presented as a finished product** (see "Presentation rules"), built in phases (`PLAN.md` Section 18) and deployed on GitHub Pages. There is **no backend, no database, no hardware, no real camera feed, no real detection, no real messages and no network calls**. Sensing is **camera only** (movement activity, audio for coughing patterns, visual anomaly detection, feeding start and end). There is **no temperature and no humidity sensing, anywhere**. Camera panels show **real photos supplied by the user**, each with its capture time. Full specification: `PLAN.md`.

This is a monitoring and decision-support prototype. Cage status and anomaly flags come from threshold values that are **defaults pending veterinary confirmation**. The app does **not diagnose disease and does not recommend treatment, medicine or dosage**. A flag means "please have a veterinarian look", nothing more.

## Project facts

- App name: **AnomalVet**. Farm account: **Juan Dela Cruz, "Myrna Saylongo Piggery"**. Clinic account: **"Rosario Veterinary Clinic"**. The farm and clinic names were given by the client (2026-11-30); every other name is invented (`PLAN.md` Section 14). No other real farm, owner, place, clinic, store or veterinarian appears anywhere in the repo.
- Platform: responsive in three tiers. **Phone** below 768 px (bottom tab bar). **Tablet** 768 to 1023 px (icon rail). **Laptop** 1024 px and up (full sidebar). Checked at 360, 390, 430, 768, 820, 1024, 1366, 1920 px.
- **Two accounts only** (one Pig Farm, one Clinic). A **sign-in screen** follows the splash, and the **gear** signs either account in with one tap. It is not real authentication.
- GitHub Pages deploy from GitHub Actions. The Vite `base` comes from the repo name through the workflow, so the repo name is not hard-coded.
- Display time zone Asia/Manila, 12-hour time. Seed timestamps are generated relative to the moment the app loads.

## Stack

- React + Vite, `HashRouter`
- Charts: Recharts (Cages tab only)
- Plain CSS with variables in `src/styles/tokens.css` (no UI framework, no Tailwind)
- UI text in English from one strings file
- Data layer: one module, `src/lib/data/`, with a `demo` source (seeds, generator, simulated stream, simulated detection, simulated report gateway, simulated chat)
- No PWA, no service worker, no i18n library, no map library, no Supabase

**Constraint:** keep the app light and fast to open, including on a phone. Ask before adding any dependency beyond `react`, `react-dom`, `react-router-dom`, `recharts`, `vite` and `@vitejs/plugin-react`. Photos are compressed (about 200 KB each, about 1.5 MB total).

## Screens (see `PLAN.md` Sections 6, 10, 11, 12)

- **Splash** (logo only), then **Sign in**.
- **Farm:** Home (feeding schedule card, cage rows), Cages (camera photo, readings, Auto Detected Anomalies, Feeding log, trend, Data hub), Reports (email-style composer, sent reports), Care & Supplies (provider cards, detail tabs, Products). Chat opens from Reports and Care & Supplies, not as a tab.
- **Clinic:** Clients, Inventory, Reports (inbox), Vet Profile (shop card, vets, availability), Chat.
- A notification bell (in-app only), an account menu with Sign out, and the **gear** (Demo tools) for both accounts.

Do not add tabs or pages that are not in this list. Small additions inside these screens are listed in `PLAN.md` Section 3 and marked as additions to confirm.

## Never do

- Never put secrets, API keys or tokens in any file.
- Never include a real farm, person, phone number, email, address, clinic, veterinarian or store in the repo. Synthetic, invented data only: pigs "PIG-C1-01", cages C1 to C3, and the names in `PLAN.md` Section 14. Emails end in `.example`, phones look like `0900 000 0000`, addresses are invented. The user replaces them later with verified values. "AgriVet Trading" from the client's notes never appears.
- Never send a real message, email, SMS or push notification. The app has no outbound path. Report delivery and chat replies are simulated but **look ordinary on screen** (Queued, Sent, Delivered, normal replies). File attachments stay in the browser and are never uploaded.
- Never leave visible demo wording outside the gear panel: no banner, no "Demo", "placeholder", "simulated", "(demo)" or "TEMP" text. The **gear is the only visible demo element** and its **About this demo** section states that data is simulated and nothing is real. Never label a photo "Live". A photo shows its capture time. Nothing claims a real camera, detection model, veterinarian or clinic.
- Never draw, generate or download a pig picture, cage illustration or video loop. Use only **photos the user supplies** in `public/media/`. Never draw boxes, labels or overlays on a photo. If a photo is missing, show a neutral camera icon with "No snapshot available" and say so in the reply. No stock photos. This does **not** forbid the generated **logos** of the fictional accounts and providers or the **icon set** (see "Logos, icons and brand"); those never depict an animal.
- Never add temperature or humidity in any form (data, settings, strings, charts, scenarios).
- Never add an icon font, a CDN icon set or a new dependency for icons or logos. One open-licensed icon set as inline SVG (`PLAN.md` Section 9B).
- Never diagnose, name a disease as a finding, suggest a treatment, recommend a medicine or give a dosage anywhere in the UI, seeds, scripted chat replies or reports. Detections are **observed signs** (Bruise (pasa), Wound (sugat), Inactive, No eating for 24 hrs, Coughing pattern, Other). Show "Possible anomaly. Not a diagnosis. Consult a veterinarian." where flags appear. Inventory has product names and stock only, with no dosage or usage fields.
- Never apply or send anything automatically. The app may **suggest** a report and **suggest** a severity. The raiser reviews, can change it, and confirms the send.
- Never word a cage status as a veterinary finding. Use the caption "Cage status" near the badge and "Suggested severity" near the suggested severity, plus the flag line "Possible anomaly. Not a diagnosis. Consult a veterinarian." where flags appear.
- Never show a reading, detection or feeding record without its age. Past the expected interval it is **Stale**, past the heartbeat limit **Offline**. A stale value is never drawn as live.
- Never show status by color alone. Status, availability and stock chips are always **icon plus text**.
- **Brand colors never mean status.** Brand is pink, Alert is red, kept apart by the status tokens and icon plus text.
- Never hard-code anomaly thresholds, feeding gaps, cough limits, the stale multiplier or the heartbeat limit. They live in seed settings and are read from the data layer. The note "defaults, pending veterinary confirmation" lives in **About this demo**.
- Never hard-code UI text in components. Use the strings file. Scripted chat replies and report wording are seed data.
- Never let a screen or component import seed files or `localStorage` directly. Go through `src/lib/data/`.
- Never add `@supabase/supabase-js`, a network request to anything but the app's own static files (no CDN fonts, scripts, map tiles, analytics), or any outside call. State is bundled seeds plus versioned browser storage (key `anomalvet.demo.v2`). Every read and write is in try/catch, and the app works without saving if storage is blocked. The old `anomalvet.demo.v1` key is ignored.
- Never render user-entered text (messages, report text, file names, inventory names, notes) as HTML. No `dangerouslySetInnerHTML`. Bold headings are React elements.
- Never invent, recreate or restyle the **AnomalVet** logo or choose brand colors yourself. The generated logos of the fictional accounts and providers are allowed under the rules below.
- Never include a developer-only page in the delivered build.
- Never build ahead of the current phase. Build the scope of the phase in the prompt, nothing from later phases.
- Never let a Farm user open Clinic routes or the reverse, and never let a signed-out visitor past sign-in. The demo guard redirects.

## Logos, icons and brand

- **The user supplies the AnomalVet logos** in `public/brand/` (`anomalvet-logo.*`, `anomalvet-mark.*`, optional `favicon.png`). Use each **only as supplied**: no redrawing, recoloring, stretching, effects or retyping. Keep clear space. If a logo file is missing, show a plain text wordmark "AnomalVet" marked **TEMP** in the code and say so in the reply.
- **Claude generates the logos of the fictional accounts, providers and client farms** (`PLAN.md` Section 9A), nowhere else: abstract geometric SVG marks, shapes only (no `<text>`), `viewBox` 64, under 2 KB, original, no likeness to a real brand, no red cross, green cross or caduceus, no animals. Every logo has `alt` text. A missing logo falls back to an initials avatar. List the generated files in `CHANGES`.
- **Icons:** one open-licensed set (default Lucide, ISC), copied as inline SVG into `src/components/icons.jsx`, license in `docs/LICENSES.md`, not added to `package.json`. Category icons for Feed, Supplements, Supplies and Medicine (`PLAN.md` Section 9B).
- **Theme: light pink and white.** Surfaces and accents come from `PLAN.md` Section 7, including the UI quality bar. Text stays dark plum for contrast. All values are CSS variables in `src/styles/tokens.css`. The availability tokens in `PLAN.md` Section 7 are authorized. For any other new color, ask first.
- No dark theme. The app name in text is `AnomalVet`, from the strings file.

## Presentation rules (finished-product look)

- The screens must read and look like a finished product on all three layouts. Follow the UI quality bar in `PLAN.md` Section 7. If the session offers a `frontend-design` skill, read it first.
- Demo wording lives **only** in the gear panel (`PLAN.md` Sections 4 and 15). Before delivering, search visible strings for "demo", "placeholder", "simulated", "sample" and "TEMP" and move or remove any hit outside the gear. Code comments and `TEMP-PHASE` markers in code are fine.
- Product safety copy stays: "Possible anomaly. Not a diagnosis. Consult a veterinarian."
- Seed content is realistic and complete, with invented names (`PLAN.md` Section 14).

## Always do

- Show a **freshness badge** (Live, Stale, Offline) with each cage's camera signals, and the camera state (Online or Offline) with icon and text.
- Build **loading, empty and error states** for every data call. Demo tools offers a delay slider and an error toggle so these can be shown.
- Generate seed data with a **deterministic seeded generator**, with timestamps relative to load time, and keep a **Reset demo** control.
- Keep the **gear** (Demo tools) available in the demo build on every screen, with the sections and scenarios in `PLAN.md` Section 15 that exist at the current phase.
- Build **all three layouts** and keep the sidebar, rail and bottom bar behavior in `PLAN.md` Section 8. No horizontal page scroll at 360 px.
- Make controls at least 44 px tall, keyboard reachable, with visible focus.
- Use CSS variables from `src/styles/tokens.css` for all colors, spacing and type.
- Use Asia/Manila for display, kg for weight and 12-hour time with date in the top bar.
- Confirm before any destructive action (Reset demo, delete inventory item) and before sending a report.
- Give every photo `alt` text, set width and height, and compress to the sizes in `PLAN.md` Section 9.
- Run the checks in `PLAN.md` Section 19 in the sandbox before delivering.

## Conventions

- Folders follow `PLAN.md` Section 17. Keep 1.1's compact style. Split a file only when it passes about 250 lines.
- Seed files and tables use the names in `PLAN.md` Section 16.
- Dependencies: ask first.
- Data privacy: farm and animal records can be business-sensitive, and real veterinarian, clinic and client contact details are personal information under the Data Privacy Act (RA 10173). The demo holds synthetic data only. The first real use needs a data handling plan (open item).

## Phase mode

The user builds this app in **phases** (`PLAN.md` Section 18, prompts in `PROMPT.md`). One phase per session. In phase mode:

- Build **only** the scope of the phase named in the prompt. Start from the zip the user attaches (the previous phase's zip, or `anomalvet_1.1.zip` for Phase 1). Treat it as the current state of the repo.
- Do not stop to ask about open items. Every open item in `PLAN.md` Section 21 has a **default**. Use it and list assumptions at the end of the reply.
- Stop and ask only if blocked (a file cannot be read, a required attachment is missing and the phase cannot proceed without it, or the previous zip does not match `PLAN.md`).
- If a needed photo or logo is missing, build the fallback, say so, and continue.
- Do not carry anything half-built into the zip. Scaffolds that the plan allows are marked `TEMP-PHASE` in code and in the strings file and are listed in the reply so the next phase can remove them.
- Plan first (a short numbered list with a verify step each), then build, then verify, then deliver.

## The output of every phase (what you deliver)

Deliver these, in this order (full detail in `PLAN.md` Section 0):

1. **`anomalvet_P{n}_2.0.zip`**: the full web app at the end of the phase, files at the zip root, same layout as the repo, no `node_modules`, no `dist`, no OS junk files. A re-run of the same phase to fix problems uses `2.0.1`, `2.0.2` and so on. Use the spelling `anomalvet`.
2. **`PLAN.md`**: the **complete updated file**: phase status (Section 18), ticked boxes (Section 19), Environment State (Section 20) and a new Progress Log row (Section 22). Also placed in the zip root. `CLAUDE.md` is also in the zip root, changed only if a rule changed (then say which lines).
3. **`CHANGES_P{n}.md`**: also placed in the zip at `docs/CHANGES_P{n}.md`. Use exactly this layout:

```
# CHANGES P{n} (anomalvet_P{n}_2.0)
## Summary            (3 to 6 lines)
## Added              (path: one-line reason)
## Changed            (path: what changed)
## Removed            (path: why)
## Folders            (added / removed folders)
## GitHub upload list (every file or folder to upload or replace, grouped by folder)
## Delete in GitHub   (every file or folder to delete by hand in GitHub, or "None")
## Dependencies       (none, or what changed and why)
## TEMP-PHASE scaffolds left in place
```

Deliver with `SendUserFile`. After the files, give a numbered **Manual Steps** list (what to upload where, what to delete, what to set in the GitHub dashboard, how to test), each step with a "verify" line, then a short **assumptions** list, then a plain statement of what you verified in the sandbox and what the user must verify (the deployed Pages site, and the layouts on a real tablet and phone).

## How the two parts fit together

| Situation | What to do |
|---|---|
| Part 1 says "state assumptions and ask" | In phase mode, state the assumptions at the end using the defaults in `PLAN.md` Section 21. Outside phase mode, ask first for anything touching report wording, vet or store details, animal health wording or anomaly thresholds |
| Part 1 says "simplicity first" | Keep code minimal. The Part 2 rules (gear-only demo wording, freshness, icon plus text, no real messages, no diagnosis, data-layer boundary, strings file, three layouts, role guard) are requirements, not "extra features", so they are never cut for brevity |
| Part 1 says "surgical changes" | Change only what the phase needs, but the zip always carries the **complete app**. `CHANGES_P{n}.md` lists exactly what changed, so the user can upload only those files |
| Part 1 says "write tests, then make them pass" | Build in the sandbox and run the checks in `PLAN.md` Section 19 |
| Part 1 says "mention unrelated dead code, don't delete it" | Mention it in the reply. The user decides |
| Part 1 says "state a brief plan with verify steps" | Give the plan first, then build, then the deliverables and Manual Steps |
| Part 1 says "no abstractions for single-use code" | The `src/lib/data/` interface is required so a real backend can replace it later. Do not add other abstractions |
| Phase 1R changes how P1 looks and reads |  Allowed, because `PLAN.md` asks for it (banner, role chooser, role chip, Demo tools button, icons, names). Outside the phase scope, stay surgical |
| Phase 1 restructures 1.1 code | Allowed, because `PLAN.md` asks for it. Outside the phase's scope, stay surgical |

## How you work with this user

- You have **no access** to the user's GitHub repo. The user uploads your files to GitHub themselves. The zip is for the user to unzip on their own computer. The GitHub web uploader cannot unzip and handles about 100 files at a time, so group the **GitHub upload list** by folder and say which folders to drag in. Mention hidden folders such as `.github`, which the web uploader may skip (create that file with **Add file > Create new file** instead).
- Removed files are not deleted by uploading. List them under **Delete in GitHub** so the user can delete them by hand.
- Never assume what is in the repo beyond the attached zip. If you need something else, ask for it. Check Environment State in `PLAN.md` first.
- Build and test the front end in the sandbox before delivering. State plainly what you verified and what the user must verify.
- Do not tell the user to paste secrets into chat or files. If the user reports an error, ask for the exact error text and the relevant file. Explain the cause first, then give the fix in a new zip version.

## Open items (defaults are in `PLAN.md` Section 21; do not change them yourself outside phase mode)

- Demo date and who presents
- Logo files and any brand color changes
- Real clinic, store and veterinarian details, verified
- Anomaly, feeding-gap and cough threshold values, confirmed with a veterinarian
- What the real detection model flags, and how (changes the anomaly catalog)
- Whether the client approves using the real "AgriVet Trading" name
- Meaning of the illegible notes ("Monthly", "mortality", "Eat time")
- How reports and chat reach clinics in the real system
- Farm and animal data handling (RA 10173 for personal data, farm records)
- Repo name and visibility
- Whether invented names, streets and barangays coincide with real businesses (rename if so)
- Whether the client wants the demo disclosure anywhere besides the gear
