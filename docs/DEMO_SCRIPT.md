# AnomalVet demo script (interim, after Phase 4)

Rewritten in full in Phase 6. The Clinic Chat tab shows a neutral "This section is being set up." screen until Phase 5. Camera panels show the supplied photos with a capture-time chip, and fall back to "No snapshot available" if a file is missing.

The **gear** (bottom of the sidebar, bottom of the icon rail, floating on a phone, bottom right on the splash and sign-in screens) is the only demo element. Everything else reads as the product.

1. **Splash**: the AnomalVet logo for about a second. Skip with a tap or key.
2. **Sign in**: enter `raiser@riverbend.example` with any password, or open the gear and tap **Sign in as Juan Dela Cruz (Pig Farm)**. A wrong email shows "We couldn't find that account."
3. **Home**: three cages. C2 is at Watch with one auto-detected anomaly (Inactive, PIG-C2-04) and a report suggestion. C1 and C3 say "No anomaly detected". Open **View pigs**.
4. **Gear > Scenarios > Anomaly in a cage** (C2): in about 20 s (daytime) the status moves to Alert. **Prepare report** opens the composer prefilled: Subject Anomaly findings, the cage's detection included with its photo, and a suggested severity (Urgent at Alert) that you can change. Pick one or more recipients in **To**, review the live preview, press **Send report**, confirm, and watch each recipient go Queued, Sent, Delivered. The report then shows under **Reports > Sent reports**.
5. **Cages**: pick a cage, see the camera panel, readings (activity, coughs in the last hour, last feeding) with age, **Auto Detected Anomalies** and the 24-hour activity trend with threshold lines.
6. **Gear > Sensor goes silent** (Make Stale, Make Offline, Restore): badges change (icon plus text). **Camera lost** switches the panel to "No camera signal". **Back to normal** resolves the anomaly and, after a report was sent, suggests a follow-up.
7. **Feeding and notifications** (Home): the **Feeding schedule** card holds the morning and afternoon times typed by the raiser and today's status per slot. Change a time and press **Save schedule**. The bell shows unread notifications. **Gear > Scenarios > Feeding time now** fires the notification and records a feeding for every cage in seconds. Open the **Feeding log** on Cages.
8. **Detections** (Gear > Scenarios): **Detect bruise (pasa)** and **Detect wound (sugat)** add a detection with the supplied snapshot, **Coughing spike** raises cough events until a Coughing pattern appears, **No eating for 24 hrs** shows the last recorded eat times. Open Cages to read the list, then **Back to normal**. The **Data hub** switches between 7 and 30 days.
9. **Care & Supplies**: **Clinics** and **Stores** cards with logo, hours, address, services, email, phone and veterinarian availability (Online (remote), On-site, Not available). **View** opens the detail page: **Clinic** tab (veterinarians) and **Store** tab (store information and read-only **Products** with category icons and In stock, Low, Out). **Send report** opens the composer with that provider in To.
   **Reports > New report**: choose several recipients, Subject Others (type the concern), attach up to 5 files of 2 MB each (they stay in the browser), tick **Include detected anomalies**, and read the preview.
10. **Account menu** (top right): **Sign out**. Then sign in as `clinic@greenleaf.example`, or use **Gear > Accounts**. The Clinic account opens on Reports.
    - **Reports** (inbox): received reports, newest first, with **New** on unread ones. Open one to read it in an email layout (From, To, Subject, Date, Severity, Message, detected anomalies, attachments). It is marked read. On a phone the report opens full screen with **Back to reports**.
    - To see the farm-to-clinic flow: as the farm, send a report to Greenleaf from **Reports > New report** (or **Care & Supplies > Greenleaf > Send report**), wait for Delivered, then switch to the Clinic account. The report is first in the inbox, marked **New**, and the bell has a notification. **Gear > Scenarios > Incoming report** (Clinic account) delivers a report from Sunridge Farm or Lakeshore Hog Farm.
    - **Clients**: three client farms with logo, contact, cages, last report time and unread count. **View** shows the farm's report history. A row opens that report in the inbox.
    - **Inventory**: grouped by Feed, Supplements, Supplies and Medicine, with stock chips (In stock, Low, Out). Use plus and minus, **Set quantity**, **Add item**, or delete an item (asks first). Changes show on the farm side under **Care & Supplies > Greenleaf > Store > Products**.
    - **Vet Profile**: edit the shop details and **Save changes**. On each veterinarian card choose **Online (remote)**, **On-site** or **Not available**. The change applies at once and the farm side shows "Updated just now". **Gear > Scenarios > Change vet availability** cycles the first veterinarian.
    - **Chat**: set up in Phase 5.
11. **Layouts**: resize the window or use a tablet and a phone: bottom bar below 768 px, icon rail 768 to 1023 px, full sidebar from 1024 px.
12. **Gear > Data states**: delay slider and error toggle show the loading and error screens. **Reset demo** asks to confirm, restores the starting data and signs out.
13. **Gear > About this demo** states that the data is simulated and nothing in it is real.

Note: with the default feeding gap (12 h) and the 7:00 AM and 4:00 PM schedule, every cage shows Watch between about 4:30 AM and the morning feeding. Present outside that window.

Thresholds are defaults pending veterinary confirmation. Nothing in the app is a diagnosis.
