# CHANGES P4 (anomalvet_P4_2.0)

## Summary
Phase 4, Clinic account. Clients, Inventory, the Reports inbox and Vet Profile replace their scaffolds. A report sent by the Farm account reaches the Greenleaf inbox (marked New, with a bell notification). Inventory edits, veterinarian availability and the shop card are saved, and the Farm side reads them (Products, availability with "Updated just now"). The Clinic top bar gets the bell, the gear gets Incoming report and Change vet availability, and two client-farm logos are generated. Chat stays the TEMP-PHASE scaffold. Version 2.0.4, no new dependency.

## Added
- `public/media/logos/farm-sunridge.svg`: generated logo for Sunridge Farm (shapes only, viewBox 64, about 450 bytes)
- `public/media/logos/farm-lakeshore.svg`: generated logo for Lakeshore Hog Farm (shapes only, viewBox 64, about 450 bytes)
- `src/features/clinic/Clients.jsx`: client cards (logo, contact, cages, last report time, unread text) and the report-history drawer
- `src/features/clinic/Inventory.jsx`: grouped inventory, stock chips, plus and minus, Set quantity, Add item, confirmed Delete, search and category filter
- `src/features/clinic/Inbox.jsx`: Reports inbox, New markers, master-detail on tablet and laptop, full-screen detail on phone
- `src/features/clinic/VetProfile.jsx`: editable shop card and veterinarian cards with the availability control
- `src/lib/clinic.js`: inbox, unread and client-stat helpers
- `src/lib/data/clinicSeed.js`: client farms, past reports from the other two farms, clinic notifications, Incoming report wording
- `docs/CHANGES_P4.md`: this file

## Changed
- `package.json`: version 2.0.3 to 2.0.4 (dependencies unchanged)
- `PLAN.md`: P4 marked done (Section 18), implementation notes (Sections 16 and 17), seed rows (Section 14), P4 checks ticked with notes (Section 19), Environment State (Section 20), new default rows (Section 21), Progress Log row (Section 22)
- `docs/DEMO_SCRIPT.md`: Clinic walkthrough (inbox, Clients, Inventory, Vet Profile, the two new scenarios)
- `src/app/App.jsx`: routes for Clients, Inventory, Reports and Vet Profile; Chat keeps the scaffold
- `src/app/Shell.jsx`: the bell is shown for both accounts
- `src/components/Bell.jsx`: icons for the Clinic notification kinds; Mark all as read applies to the signed-in account only
- `src/components/icons.jsx`: plus, minus and trash icons (Lucide, same set); `DEFAULT_ITEM_ICON`
- `src/components/ui.jsx`: `SevChip` (severity chip, icon plus text)
- `src/features/demo/GearPanel.jsx`: Clinic scenarios Incoming report and Change vet availability
- `src/features/farm/care/ProviderDetail.jsx`: "Updated just now" under a minute (uses `upd`)
- `src/features/farm/reports/ReportView.jsx`: an image or file icon on each attachment row
- `src/features/farm/reports/SentReports.jsx`: lists only the Farm's own reports (the inbox now holds other farms' reports too)
- `src/lib/care.js`: `upd` helper
- `src/lib/data/index.js`: `clients`; editable inventory, availability and shop profile (`stock`, `addItem`, `deleteItem`, `setAvail`, `cycleVet`, `saveShop`); `readReport`; `incomingReport`; Clinic notifications (`notify` takes a role); clinic notification when a report to p1 is delivered; saved `inventory_items`, `vets` and `providers` with shape checks; merge of new seeds into older saves; Feed seed items use the wheat icon (they used the package icon, the Supplies icon); cage follow-up suggestion reads only the Farm's reports
- `src/strings/en.js`: `clients`, `inv`, `inbox`, `vet` strings; Clinic notification text; "Updated just now"; gear scenario labels
- `src/styles/global.css`: Phase 4 styles (existing tokens only)

## Removed
- None (the Clinic scaffold for Clients, Inventory, Reports and Vet Profile was replaced by routes in `App.jsx`; `TempPhase.jsx` stays for Chat)

## Folders
- Added: none
- Removed: none

## GitHub upload list
- Repo root: `PLAN.md`, `package.json`
- `docs/`: `CHANGES_P4.md`, `DEMO_SCRIPT.md`
- `public/media/logos/`: `farm-sunridge.svg`, `farm-lakeshore.svg` (leave the other files alone)
- `src/app/`: `App.jsx`, `Shell.jsx`
- `src/components/`: `Bell.jsx`, `icons.jsx`, `ui.jsx`
- `src/features/clinic/`: `Clients.jsx`, `Inventory.jsx`, `Inbox.jsx`, `VetProfile.jsx` (leave `TempPhase.jsx`)
- `src/features/demo/`: `GearPanel.jsx`
- `src/features/farm/care/`: `ProviderDetail.jsx`
- `src/features/farm/reports/`: `ReportView.jsx`, `SentReports.jsx`
- `src/lib/`: `care.js`, `clinic.js`
- `src/lib/data/`: `index.js`, `clinicSeed.js`
- `src/strings/`: `en.js`
- `src/styles/`: `global.css`
- Not needed: `CLAUDE.md` (no rule changed), `.github/` (unchanged)

## Delete in GitHub
None

## Dependencies
None. No new package. The new icons are more paths in the existing inline icon set. `npm install` was run in the sandbox only to build and test; `package-lock.json` is not in the zip, as before.

## TEMP-PHASE scaffolds left in place
- `src/features/clinic/TempPhase.jsx`, its Chat route in `src/app/App.jsx` and `temp` in `src/strings/en.js` (visible text "This section is being set up."). Chat is built in P5, which removes all three.
