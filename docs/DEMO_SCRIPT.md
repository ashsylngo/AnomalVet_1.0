# AnomalVet demo script (interim, Phase 1)

Rewritten in full in Phase 6. This version matches what Phase 1 builds. The Clinic tabs are empty `TEMP-PHASE` screens until Phases 4 and 5.

1. **Splash**: logo and a simulated start-up checklist (each line "Simulated OK"). Skip with a tap or key.
2. **Role chooser**: two cards, **Pig Farm** and **Clinic account**, with the note "Demo role selector. The real app will use sign-in." Pick **Pig Farm**.
3. **Home**: three cages. C2 is at Watch with one auto-detected anomaly (Inactive, PIG-C2-04) and a report suggestion. C1 and C3 say "No anomaly detected". Open **View pigs**.
4. **Demo tools > Anomaly in a cage** (C2): in about 20 s (daytime) the status moves to Alert. **Prepare report** opens **Reports** prefilled. Review, press **Send report (simulated)**, confirm, watch Queued, Sent, Delivered (all labeled Simulated).
5. **Cages**: pick a cage, see the camera placeholder, readings (activity, coughs in the last hour, last feeding) with age, **Auto Detected Anomalies** and the 24-hour activity trend with threshold lines.
6. **Demo tools > Make Stale / Make Offline / Restore**: badges change (icon plus text). **Camera lost** switches the placeholder to "No camera signal". **Back to normal** resolves the anomaly and, after a report was sent, suggests a follow-up.
7. **Care & Supplies**: clinic and store cards (all placeholders).
8. **Demo tools > Switch role**: the **Clinic account** opens on Reports. Walk the five tabs (Clients, Inventory, Reports, Vet Profile, Chat). Each shows a `TEMP-PHASE` label.
9. **Layouts**: resize the window or use a tablet and a phone: bottom bar below 768 px, icon rail 768 to 1023 px, full sidebar from 1024 px.
10. **Loading and error states** via the delay slider and error toggle. **Reset demo** restores the seed and returns to the role chooser.

Note: the demo clock matters. With the default feeding gap (12 h) and the 7:00 AM and 4:00 PM schedule, every cage shows Watch between about 4:30 AM and the morning feeding. Present outside that window.

Thresholds are defaults pending veterinary confirmation. Nothing in the app is a diagnosis.
