# CHANGES P1 (anomalvet_P1_2.0.1)

## Summary
Phase 1R, the finished-look retrofit. The demo banner and every visible demo, placeholder, simulated and TEMP wording are gone outside the gear panel. A sign-in screen (two accounts, any non-empty password, session stored) replaces the role chooser, an account menu with Sign out replaces the role chip, and the gear replaces the Demo tools button and drawer. The splash is logo only. Seeds and strings use the invented names and safe contact details. Two generated logos and one icon set (Lucide) are added, and the UI quality bar is applied to every existing screen. `package.json` version is 2.0.1. No new features, nothing from Phase 2 or later.

## Added
- `src/app/SignIn.jsx`: sign-in screen (Email, Password, Sign in, error "We couldn't find that account.")
- `src/features/demo/GearPanel.jsx`: gear panel (Accounts, Scenarios built so far, Data states, Reset demo, About this demo)
- `src/components/icons.jsx`: the one icon set (30 Lucide icons as inline SVG), plus `CATEGORY_ICON` and `ITEM_ICON` maps for later phases
- `docs/LICENSES.md`: Lucide (ISC) notice, and a note that the logos are original
- `public/media/logos/farm-riverbend.svg`: generated logo, Riverbend Piggery (Farm account). 402 bytes, shapes only, teal and cream
- `public/media/logos/p1-greenleaf.svg`: generated logo, Greenleaf Agrivet & Vet Clinic (Clinic account and provider p1). About 420 bytes, shapes only, forest green and cream

## Changed
- `package.json`: version 2.0.0 to 2.0.1 (dependencies unchanged)
- `CLAUDE.md`: replaced with the revision 2 file you supplied, unchanged by me. The copy in your 2.0.0 zip was the older one
- `PLAN.md`: P1R marked done (Section 18), demo-wording box ticked with a note (Section 19), Environment State (Section 20), defaults rows for Splash, Bell and Reset (Section 21), implementation notes (Sections 16 and 17), new Progress Log row (Section 22)
- `docs/DEMO_SCRIPT.md`: interim script rewritten for sign-in, the gear and the neutral Clinic screens
- `docs/CHANGES_P1.md`: this file replaces the Phase 1 one
- `src/lib/data/index.js`: `accounts` and `session` replace `role`, `me()`, `signIn`, `signInAs`, `signOut`; seeds renamed (Riverbend Piggery, Juan Dela Cruz, Dr. Elena Reyes, Greenleaf Agrivet & Vet Clinic, Harvest Feed & Supply, `.example` emails, `0900 000 0000` phones, invented addresses); "(demo)" removed from seed notes; report template no longer says "demo report"; storage saves `session` instead of `role` (an old saved role is ignored, so each browser signs in once); Reset also signs out
- `src/lib/roles.js`: signed-out landing is `/signin`
- `src/strings/en.js`: banner, chooser, "Demo Farm", "Demo Agrivet Trading (placeholder)", "(demo)", "(placeholder)", "Simulated" and "TEMP-PHASE" visible text removed; sign-in, account menu, gear and care strings added; demo wording lives only under `gear`; cage caption is "Cage status"; flag text is "Possible anomaly. Not a diagnosis. Consult a veterinarian."; the Cages note about defaults moved into About this demo
- `src/app/App.jsx`: routes for `/signin`, guard sends signed-out visitors to sign-in, gear panel mounted, splash replay ends at sign-in
- `src/app/Shell.jsx`: top bar with account logo and name, account menu and clock; gear at the bottom of the sidebar and rail and floating on phone; skeleton loader in the data-delay state; banner and role chip removed
- `src/app/Splash.jsx`: logo only, about 1.2 s, skippable, with the gear at bottom right
- `src/components/ui.jsx`: `Avatar` (logo with initials fallback), `AccountMenu`, `GearButton`, `Skeleton`, `CameraPanel` (was `CameraPlaceholder`, now "No snapshot available" or "No camera signal"), `EmptyState` with icon and action slot, drawer with close icon and veil; `Banner` and `Spinner` removed; icons moved to `icons.jsx`
- `src/features/clinic/TempPhase.jsx`: marker kept in code; visible text is "This section is being set up."
- `src/features/farm/home/Home.jsx`, `cages/Cages.jsx`, `reports/Reports.jsx`, `care/Care.jsx`: new icon import, `CameraPanel`, "Simulated" labels and "(placeholder)" removed, empty states with icon, Care & Supplies with a heading and icon rows
- `src/styles/tokens.css`: type scale, shadow, radius and 20 px space tokens added; demo banner tokens removed (orphaned by the banner removal); colors otherwise unchanged
- `src/styles/global.css`: restyled to the UI quality bar (weights 400 and 600, one soft shadow, 150 to 200 ms transitions, reduced-motion rule, gear, account menu, sign-in, skeleton, drawer and sheet)

## Removed
- `src/app/RoleChooser.jsx`: replaced by `SignIn.jsx`
- `src/features/demo/DemoDrawer.jsx`: replaced by `GearPanel.jsx`

## Folders
- Added: `public/media/`, `public/media/logos/`
- Removed: none

## GitHub upload list
Upload or replace (drag each folder's contents so paths match):
- Root: `package.json`, `CLAUDE.md`, `PLAN.md`
- `docs/`: `CHANGES_P1.md`, `DEMO_SCRIPT.md`, `LICENSES.md`
- `public/media/logos/` (new folder): `farm-riverbend.svg`, `p1-greenleaf.svg`
- `src/app/`: `App.jsx`, `Shell.jsx`, `Splash.jsx`, `SignIn.jsx`
- `src/components/`: `ui.jsx`, `icons.jsx`
- `src/features/clinic/`: `TempPhase.jsx`
- `src/features/demo/`: `GearPanel.jsx`
- `src/features/farm/home/`: `Home.jsx`
- `src/features/farm/cages/`: `Cages.jsx`
- `src/features/farm/reports/`: `Reports.jsx`
- `src/features/farm/care/`: `Care.jsx`
- `src/lib/`: `roles.js`
- `src/lib/data/`: `index.js`
- `src/strings/`: `en.js`
- `src/styles/`: `tokens.css`, `global.css`

Not changed, do not need re-uploading: `index.html`, `vite.config.js`, `.github/workflows/deploy.yml`, `public/brand/*`, `src/main.jsx`, `src/lib/time.js`, `src/lib/status.js`, `src/lib/report.js`.

## Delete in GitHub
- `src/app/RoleChooser.jsx`
- `src/features/demo/DemoDrawer.jsx`

## Generated logo files
- `public/media/logos/farm-riverbend.svg` (Farm account, Riverbend Piggery)
- `public/media/logos/p1-greenleaf.svg` (Clinic account, provider p1)
- Not yet generated, by plan: `p2-northfield.svg`, `p3-harvest.svg` (Phase 3), `farm-sunridge.svg`, `farm-lakeshore.svg` (Phase 4)

## Icon mapping (Lucide name in `src/components/icons.jsx`)
- Navigation: home = House, cages = LayoutGrid, report = FileText, care = Stethoscope, clients = Users, inventory = Boxes, profile = IdCard, chat = MessageSquare
- Status and freshness: check = CircleCheck (Normal), eye = Eye (Watch), alert = TriangleAlert (Alert), live = CircleDot (Live), clock = Clock (Stale, pending), off = WifiOff (Offline)
- Camera: camera = Camera, cameraOff = CameraOff
- Shell and actions: gear = Settings, signout = LogOut, down = ChevronDown, close = X, pin = MapPin, phone = Phone
- Category icons for later phases: Feed = Wheat (`wheat`), Supplements = FlaskConical (`flask`), Supplies = Package (`package`), Medicine = Pill (`pill`)
- Item `icon` keys (`ITEM_ICON`): grain = Wheat, bottle = FlaskConical, sack = Package, capsule = Tablets, vial = TestTube, box = Box, drop = Droplet, pill = Pill
- Lucide has no bottle, capsule or vial glyph, so the closest icons are used

## Dependencies
None. Lucide is not in `package.json`. Version 2.0.1 only.

## TEMP-PHASE scaffolds left in place
- `src/features/clinic/TempPhase.jsx` and `temp` in `src/strings/en.js`: stand-in for Clients, Inventory, Reports and Vet Profile (replaced in Phase 4) and Chat (Phase 5). Marker is in code comments only. Visible text is "This section is being set up."
