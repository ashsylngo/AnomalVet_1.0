# CHANGES P1 (anomalvet_P1_2.0)

## Summary
- Phase 1 (Foundation) of AnomalVet v2.0, built on `anomalvet_1.1.zip`. `package.json` is now 2.0.0.
- Data model v2 is camera only: activity index, cough events and feeding sessions. No temperature or humidity anywhere. New settings, an anomaly catalog and storage key `anomalvet.demo.v2` (the old `v1` key is removed on load).
- Status logic rewritten: worst tier across activity (night-scaled), coughs in the last hour, hours since feeding ended, and open anomalies.
- New flow: splash, then role chooser, then the Farm shell (Home, Cages, Reports, Care & Supplies) or the Clinic shell (five tabs, each a labeled `TEMP-PHASE` empty state), with a role guard. Three-tier responsive shell: bottom bar below 768 px, icon rail 768 to 1023 px, full sidebar from 1024 px.
- Fixed from 1.1: the Demo banner was defined but never shown, and the splash timer could reset every second. Both are corrected.

## Added
- `src/app/Shell.jsx`: three-tier layout (sidebar, rail, bottom bar), top bar with role chip and clock, Demo banner, loading and error gate.
- `src/app/Splash.jsx`: splash with the simulated start-up checklist, skippable.
- `src/app/RoleChooser.jsx`: Pig Farm and Clinic account cards with the demo note.
- `src/lib/roles.js`: role tabs and landing routes.
- `src/features/clinic/TempPhase.jsx`: `TEMP-PHASE` empty state used by all five Clinic tabs.
- `docs/CHANGES_P1.md`: this file (also delivered next to the zip).

## Changed
- `package.json`: version 2.0.0. No dependency change.
- `CLAUDE.md`: replaced by the v2.0 file you supplied. No rule changed in this phase.
- `PLAN.md`: replaced by the updated v2.0 file (Sections 16, 17, 18, 19, 20, 21, 22).
- `docs/DEMO_SCRIPT.md`: interim rewrite to match Phase 1 (final version is Phase 6).
- `src/app/App.jsx`: routes `/choose`, `/farm/*`, `/clinic/*`, role guard, splash and Demo tools wiring. Old `/home`, `/cages`, `/report`, `/vet` URLs redirect to the role's landing.
- `src/lib/data/index.js`: v2 seed (camera readings, feeding schedule and sessions, settings, anomaly catalog, anomalies with `kind`, role), 10-minute reading buckets updated in place, `setRole`, v1 key cleanup, `readings` renamed `camera_readings`.
- `src/lib/status.js`: status rewrite, activity label, cough per hour, last feeding, `cageView` for the new signals.
- `src/lib/report.js`: readings text is camera only. Prepare report maps a detection kind to a report sign.
- `src/strings/en.js`: camera-only wording, roles, nav labels, chooser, `TEMP-PHASE` text, "Auto Detected Anomalies", "No anomaly detected", "Care & Supplies".
- `src/styles/tokens.css`: added `--avail-online-fg`, `--avail-onsite-fg`, `--avail-off-fg`.
- `src/styles/global.css`: three-tier shell, top bar, banner, chooser, value tiles, 420 px drawers on tablet and laptop, 44 px row labels on phone. Logo scales without stretching.
- `src/components/ui.jsx`: new icons, `Banner`, `LastFeeding`. The `vet` icon is renamed `care`.
- `src/features/demo/DemoDrawer.jsx`: **Switch role**, current role line, cage scenarios and status list only for the Farm role, new Reports path.
- `src/features/farm/home/Home.jsx` (moved from `src/features/home/Home.jsx`): activity with label, coughs in the last hour, last feeding, Auto Detected Anomalies count or "No anomaly detected". Temperature, humidity and feeding index removed.
- `src/features/farm/cages/Cages.jsx` (moved from `src/features/cages/Cages.jsx`): same changes, plus anomaly label from the catalog, anomaly age, and the "defaults, pending veterinary confirmation" caption.
- `src/features/farm/reports/Reports.jsx` (moved and renamed from `src/features/report/Report.jsx`): 1.1 form kept, readings text camera only, new import paths.
- `src/features/farm/care/Care.jsx` (moved and renamed from `src/features/vet/Vet.jsx`): 1.1 content kept, strings key `vet` renamed `care`.

## Removed
- `src/features/home/Home.jsx`: moved to `src/features/farm/home/Home.jsx`.
- `src/features/cages/Cages.jsx`: moved to `src/features/farm/cages/Cages.jsx`.
- `src/features/report/Report.jsx`: moved to `src/features/farm/reports/Reports.jsx`.
- `src/features/vet/Vet.jsx`: moved to `src/features/farm/care/Care.jsx`.
- Inside files: all temperature, humidity and feeding-index fields, settings and text; the 1.1 `sign` field on anomalies (now `kind`).

## Folders
- Added: `src/features/farm/` (with `home/`, `cages/`, `reports/`, `care/`), `src/features/clinic/`.
- Removed: `src/features/home/`, `src/features/cages/`, `src/features/report/`, `src/features/vet/`.

## GitHub upload list
Upload or replace these. Drag whole folders where noted, keeping the same paths.

- Repo root: `package.json`, `CLAUDE.md`, `PLAN.md`
- `docs/`: `DEMO_SCRIPT.md`, `CHANGES_P1.md`
- `src/app/`: `App.jsx`, `Shell.jsx`, `Splash.jsx`, `RoleChooser.jsx`
- `src/components/`: `ui.jsx`
- `src/features/farm/` (whole folder, new): `home/Home.jsx`, `cages/Cages.jsx`, `reports/Reports.jsx`, `care/Care.jsx`
- `src/features/clinic/` (whole folder, new): `TempPhase.jsx`
- `src/features/demo/`: `DemoDrawer.jsx`
- `src/lib/`: `report.js`, `status.js`, `roles.js`
- `src/lib/data/`: `index.js`
- `src/strings/`: `en.js`
- `src/styles/`: `global.css`, `tokens.css`

Do not need re-uploading (unchanged): `.github/workflows/deploy.yml`, `index.html`, `vite.config.js`, `public/`, `src/main.jsx`, `src/lib/time.js`.

## Delete in GitHub
Delete these by hand (uploading does not remove them). GitHub drops a folder once its last file is deleted.
- `src/features/home/Home.jsx`
- `src/features/cages/Cages.jsx`
- `src/features/report/Report.jsx`
- `src/features/vet/Vet.jsx`

## Dependencies
None. Same six packages as 1.1. No `package-lock.json` in the zip, as in 1.1.

## TEMP-PHASE scaffolds left in place
- `src/features/clinic/TempPhase.jsx` and the `temp` block in `src/strings/en.js`: Clients, Inventory, Reports, Vet Profile (replace in Phase 4) and Chat (replace in Phase 5).
- Not marked, but 1.1 stand-ins until Phase 3: the Reports form, `vets`, `stores`, `signs` and `template` seed data. Camera icon placeholders stay until Phase 2 supplies photos.
