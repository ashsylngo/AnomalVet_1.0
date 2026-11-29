# CHANGES P3 (anomalvet_P3_2.0)

## Summary
Phase 3, Care & Supplies and Reports. Providers and veterinarians are seeded with three availability states. Care & Supplies has Clinics and Stores cards and a detail page with Clinic and Store tabs and read-only Products (Feed, Supplements, Supplies, Medicine icons). Logos for p2 and p3 are generated and shown on cards and detail headers. Reports gets the email-style composer (To with many recipients, Subject, suggested and editable Severity, automatic From and Date, Message, attachments kept in the browser, Include detected anomalies, live preview with bold headings, send confirmation, per-recipient delivery) and Sent reports with a detail view. Prepare report (Home, Cages, gear) and Send report (provider) prefill the composer. `package.json` is 2.0.3. Nothing from Phase 4 or later.

## Added
- `public/media/logos/p2-northfield.svg`, `p3-harvest.svg`: generated logos for Northfield Veterinary Clinic and Harvest Feed & Supply (shapes only, viewBox 64, under 2 KB)
- `src/features/farm/care/ProviderCard.jsx`: provider card (logo, kind chips, hours, address, services, email, phone, vet availability, View)
- `src/features/farm/care/ProviderDetail.jsx`: detail page with Clinic and Store tabs, vets, read-only Products, Send report
- `src/features/farm/reports/Composer.jsx`: the email-style composer, validation, send confirmation
- `src/features/farm/reports/ToPicker.jsx`: To with many recipients (scroll list, search, chips)
- `src/features/farm/reports/Attach.jsx`: Attach image or file (5 files, 2 MB each, browser only)
- `src/features/farm/reports/ReportView.jsx`: report as the recipient reads it (preview, confirmation, sent detail)
- `src/features/farm/reports/DeliveryPanel.jsx`: one row per recipient (Queued, Sent, Delivered)
- `src/features/farm/reports/SentReports.jsx`: Sent reports list and report detail
- `src/lib/care.js`: provider, vet and stock helpers
- `docs/CHANGES_P3.md`: this file

## Changed
- `package.json`: version 2.0.2 to 2.0.3 (dependencies unchanged)
- `PLAN.md`: P3 marked done (Section 18), implementation notes (Sections 16 and 17), P3 checks ticked with notes (Section 19), Environment State (Section 20), new default rows (Section 21), Progress Log row (Section 22)
- `src/lib/data/index.js`: `providers`, `vets` (availability), `inventory_items`, `report_templates`, new-shape `reports` (6 seeds), `report_recipients`; `sendReport` creates one delivery row per recipient and moves each Queued, Sent, Delivered; saved state adds `report_recipients`; old-shape saved reports are dropped; removed `signs`, the 1.1 `template`, 1.1 `vets` and `stores`
- `src/lib/report.js`: `tpl`, `subjectOf`, `fmtSize`, `reportItem`, `suggestSeverity`; `prepState` now returns composer router state; `readingsText` removed
- `src/features/farm/reports/Reports.jsx`: replaced the 1.1 form with a list, composer and detail
- `src/features/farm/care/Care.jsx`: Clinics and Stores sections of provider cards
- `src/app/App.jsx`: route `farm/care/:providerId`
- `src/components/ui.jsx`: `AvailChip`, `KindChips`, `StockChip`
- `src/components/icons.jsx`: video, store, userX, mail, send, paperclip, search, arrowLeft, file, image, arrowDown, circleX (Lucide, same set)
- `src/strings/en.js`: new `report`, `composer`, `care`, `size` strings; delivery notification text
- `src/styles/global.css`: Phase 3 styles (existing tokens only)
- `docs/DEMO_SCRIPT.md`: steps for the composer and Care & Supplies

## Removed
- None (the 1.1 report form and the 1.1 clinic and store cards were replaced inside `Reports.jsx` and `Care.jsx`)

## Folders
- Added: none
- Removed: none

## GitHub upload list
- Repo root: `PLAN.md`, `package.json`
- `docs/`: `CHANGES_P3.md`, `DEMO_SCRIPT.md`
- `public/media/logos/`: `p2-northfield.svg`, `p3-harvest.svg` (leave the other files alone)
- `src/app/`: `App.jsx`
- `src/components/`: `icons.jsx`, `ui.jsx`
- `src/features/farm/care/`: `Care.jsx`, `ProviderCard.jsx`, `ProviderDetail.jsx`
- `src/features/farm/reports/`: `Reports.jsx`, `Composer.jsx`, `ToPicker.jsx`, `Attach.jsx`, `ReportView.jsx`, `DeliveryPanel.jsx`, `SentReports.jsx`
- `src/lib/`: `care.js`, `report.js`
- `src/lib/data/`: `index.js`
- `src/strings/`: `en.js`
- `src/styles/`: `global.css`

## Delete in GitHub
None

## Dependencies
None. No new package. The new icons are more paths in the existing inline icon set.

## TEMP-PHASE scaffolds left in place
- `src/features/clinic/TempPhase.jsx` and `temp` in `src/strings/en.js` (unchanged; the Clinic tabs are built in P4 and P5)
