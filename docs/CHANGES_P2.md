# CHANGES P2 (anomalvet_P2_2.0)

## Summary
Phase 2, Farm monitoring. The five supplied photos are resized into `public/media` and shown in camera panels on Home, Cages, anomaly cards and the Reports attach preview, each with a capture-time chip under the photo and a "No snapshot available" fallback. Home gets the feeding schedule card (times typed by the raiser, Feed icon) and the Farm bell with a notification drawer. The camera now records feedings automatically at the scheduled times. Cages gets Readings, the full Auto Detected Anomalies list, Feeding log and Data hub (7 and 30 days). The gear gets the farm scenarios. `package.json` is 2.0.2. Nothing from Phase 3 or later.

## Added
- `public/media/cage-c1.jpg`, `cage-c2.jpg`, `cage-c3.jpg`: camera snapshots per cage (resized from your photos, 114 to 188 KB each)
- `public/media/anomaly-bruise.jpg`, `anomaly-wound.jpg`: snapshots for the Bruise (pasa) and Wound (sugat) detections (143 and 165 KB)
- `src/lib/data/feeding.js`: pure feeding helpers (session plan, slot status, snapshot time, Data hub series)
- `src/lib/media.js`: pixel sizes of the photos, for width and height attributes
- `src/components/Bell.jsx`: bell with unread count and the notification drawer (Farm account)
- `src/features/farm/home/FeedingSchedule.jsx`: feeding schedule card
- `src/features/farm/cages/ReadingsCard.jsx`, `AnomalyList.jsx`, `TrendCard.jsx`, `FeedingLog.jsx`, `DataHub.jsx`: Cages cards, split out of `Cages.jsx`
- `docs/CHANGES_P2.md`: this file

## Changed
- `package.json`: version 2.0.1 to 2.0.2 (dependencies unchanged)
- `PLAN.md`: P2 marked done (Section 18), P2 checks ticked with notes (Section 19), Environment State (Section 20), new defaults rows (Section 21), implementation notes (Sections 16 and 17), Progress Log row (Section 22)
- `src/lib/data/index.js`: daily summaries, notifications, snapshot fields, feeding plan and simulator (fires at the schedule time, records sessions, "not detected yet" after the grace time), detections by rule (cough, no eating), actions `detect`, `cough`, `noEating`, `feedNow`, `setSchedule`, `markRead`, `markAllRead`, scenario flags per cage, report-delivered notification, saved state now includes `feeding_schedule` and `notifications`
- `src/lib/time.js`: `fmtDay`, `sameDay`, `dayWord`, `fmtDM`
- `src/lib/report.js`: `prepState` takes an optional anomaly id so Prepare report on an anomaly card fills the form from that anomaly
- `src/strings/en.js`: schedule, feeding log, Data hub, anomaly, notification, bell, camera and gear scenario strings; About this demo notes that snapshot capture times are simulated
- `src/components/ui.jsx`: `Photo`, `SnapChip`, photo-aware `CameraPanel`
- `src/components/icons.jsx`: `bell` icon (Lucide, same set)
- `src/app/Shell.jsx`: bell in the top bar for the Farm account
- `src/features/farm/home/Home.jsx`: feeding schedule card, camera thumbnails
- `src/features/farm/cages/Cages.jsx`: now a layout of the new cards
- `src/features/farm/reports/Reports.jsx`: the "Attach snapshot" panel shows the cage's photo (one line, nothing else)
- `src/features/demo/GearPanel.jsx`: Detect bruise (pasa), Detect wound (sugat), Coughing spike, No eating for 24 hrs, Feeding time now
- `src/styles/global.css`: styles for photos, chips, schedule, bell, anomaly cards, Data hub toggle (existing tokens only)
- `docs/DEMO_SCRIPT.md`: interim script updated for feeding, notifications and detections

## Removed
- None

## Folders
- Added: none new at the top level. `public/media/` now holds the photos (the folder existed)
- Removed: none

## GitHub upload list
- Repo root: `PLAN.md`, `package.json`
- `public/media/` (drag in the 5 `.jpg` files; leave `logos/` alone)
- `docs/`: `CHANGES_P2.md`, `DEMO_SCRIPT.md`
- `src/components/`: `Bell.jsx`, `ui.jsx`, `icons.jsx`
- `src/app/`: `Shell.jsx`
- `src/lib/`: `media.js`, `time.js`, `report.js`
- `src/lib/data/`: `feeding.js`, `index.js`
- `src/strings/`: `en.js`
- `src/styles/`: `global.css`
- `src/features/demo/`: `GearPanel.jsx`
- `src/features/farm/home/`: `Home.jsx`, `FeedingSchedule.jsx`
- `src/features/farm/cages/`: `Cages.jsx`, `ReadingsCard.jsx`, `AnomalyList.jsx`, `TrendCard.jsx`, `FeedingLog.jsx`, `DataHub.jsx`
- `src/features/farm/reports/`: `Reports.jsx`

## Delete in GitHub
None

## Dependencies
None. No new package. The bell icon is one more path in the existing inline icon set.

## TEMP-PHASE scaffolds left in place
- `src/features/clinic/TempPhase.jsx` and `temp` in `src/strings/en.js` (unchanged; the Clinic tabs are built in P4 and P5)
