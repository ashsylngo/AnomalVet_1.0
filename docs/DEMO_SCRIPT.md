# AnomalVet demo script (interim, after Phase 1R)

Rewritten in full in Phase 6. This version matches what Phase 1R builds. The Clinic tabs show a neutral "This section is being set up." screen until Phases 4 and 5. Camera panels show "No snapshot available" until photos are supplied in Phase 2.

The **gear** (bottom of the sidebar, bottom of the icon rail, floating on a phone, bottom right on the splash and sign-in screens) is the only demo element. Everything else reads as the product.

1. **Splash**: the AnomalVet logo for about a second. Skip with a tap or key.
2. **Sign in**: enter `raiser@riverbend.example` with any password, or open the gear and tap **Sign in as Juan Dela Cruz (Pig Farm)**. A wrong email shows "We couldn't find that account."
3. **Home**: three cages. C2 is at Watch with one auto-detected anomaly (Inactive, PIG-C2-04) and a report suggestion. C1 and C3 say "No anomaly detected". Open **View pigs**.
4. **Gear > Scenarios > Anomaly in a cage** (C2): in about 20 s (daytime) the status moves to Alert. **Prepare report** opens **Reports** prefilled. Review, press **Send report**, confirm, watch Queued, Sent, Delivered.
5. **Cages**: pick a cage, see the camera panel, readings (activity, coughs in the last hour, last feeding) with age, **Auto Detected Anomalies** and the 24-hour activity trend with threshold lines.
6. **Gear > Sensor goes silent** (Make Stale, Make Offline, Restore): badges change (icon plus text). **Camera lost** switches the panel to "No camera signal". **Back to normal** resolves the anomaly and, after a report was sent, suggests a follow-up.
7. **Care & Supplies**: the Greenleaf clinic card and the Harvest Feed & Supply store card.
8. **Account menu** (top right): **Sign out**. Then sign in as `clinic@greenleaf.example`, or use **Gear > Accounts**. The Clinic account opens on Reports. Walk the five tabs.
9. **Layouts**: resize the window or use a tablet and a phone: bottom bar below 768 px, icon rail 768 to 1023 px, full sidebar from 1024 px.
10. **Gear > Data states**: delay slider and error toggle show the loading and error screens. **Reset demo** asks to confirm, restores the starting data and signs out.
11. **Gear > About this demo** states that the data is simulated and nothing in it is real.

Note: with the default feeding gap (12 h) and the 7:00 AM and 4:00 PM schedule, every cage shows Watch between about 4:30 AM and the morning feeding. Present outside that window.

Thresholds are defaults pending veterinary confirmation. Nothing in the app is a diagnosis.
