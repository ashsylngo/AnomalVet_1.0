# CHANGES P5 (anomalvet_P5_2.0)

## Summary
Phase 5, Chat and cross-role flows. The Clinic Chat tab and a Farm chat page (opened from Care & Supplies and from sent reports) replace the last scaffold. Messages are plain text up to 500 characters. A Farm message gets one scripted reply 3 to 6 seconds later that reads as an ordinary reply, a Clinic message gets none. Chats opened from a report show a chip with the report's subject and date, unread state is shown in text, and chat notifications reach both bells and open their chat. The Message, Chat, Open chat and Reply via chat buttons and the Incoming chat message scenario are added. The `TEMP-PHASE` scaffold is removed. Version 2.0.5, no new dependency.

**Revision (same day):** the client's names are applied: Farm account "Myrna Saylongo Piggery", Clinic account "Rosario Veterinary Clinic" (replacing Riverbend Piggery and Greenleaf Agrivet & Vet Clinic). This list is cumulative, so upload everything below once. The raiser stays Juan Dela Cruz. The sign-in and contact emails follow the new names (`raiser@saylongo.example`, `clinic@rosario.example`). Logo file names are unchanged. A browser that saved state under the old names is reset once, automatically. In the phone header a long name wraps onto up to three lines.

## Added
- `src/features/chat/Conversation.jsx`: the conversation view used by both accounts (header slot, report chip, messages, "new messages" divider, composer with the 500-character counter)
- `src/features/chat/ChatList.jsx`: Clinic Chat tab (client farms, last message, unread text, conversation beside the list from 768 px)
- `src/features/chat/FarmChat.jsx`: Farm page `#/farm/chat?with=<provider id>`
- `src/lib/chat.js`: pure helpers (limit, unread count, reply choice, chat path, who answers)
- `src/lib/data/chatSeed.js`: seeded conversation (3 messages), seven scripted replies, wording of the Incoming chat message scenario
- `src/lib/data/chatActions.js`: send, scripted reply timer, seen, watch, linkChat, incomingChat, resume
- `docs/CHANGES_P5.md`: this file

## Changed
- `package.json`: version 2.0.4 to 2.0.5 (dependencies unchanged)
- `CLAUDE.md`: account names updated; the "all names are invented" line now says the farm and clinic names came from the client
- `PLAN.md`: P5 marked done (Section 18), seed rows (14), implementation notes (16, 17), P5 checks ticked with notes (19), Environment State (20), P5 default rows (21), Progress Log row (22)
- `docs/DEMO_SCRIPT.md`: Chat walkthrough for both accounts and the new scenario
- `src/app/App.jsx`: Clinic `chat` route is `ChatList`, new Farm `chat` route is `FarmChat`, `TempPhase` import and route removed
- `src/components/Bell.jsx`: chat icon; a chat notification opens its chat
- `src/features/clinic/Clients.jsx`: Open chat button in the client drawer (with unread text)
- `src/features/clinic/Inbox.jsx`: Reply via chat button in the report detail (links the chat to that report)
- `src/features/demo/GearPanel.jsx`: Incoming chat message scenario (Farm and Clinic)
- `src/features/farm/care/ProviderCard.jsx`: unread text on a provider card
- `src/features/farm/care/ProviderDetail.jsx`: Message button beside Send report, with unread text
- `src/features/farm/reports/DeliveryPanel.jsx`: Chat button per recipient (links the chat to the report)
- `src/features/farm/reports/Reports.jsx`: router state `{ view }` reopens a sent report, so Back from its chat returns to it
- `src/lib/data/clinicSeed.js`: client farm name, its email, clinic name in the seeded notifications (new names)
- `src/lib/data/index.js`: new account, farm and clinic names and emails; a `seed` stamp saved with the state so a save made under other names is dropped once; `conversations`, `messages`, `scripted_replies` in the state; saved and shape-checked on load; `notify` takes a conversation id; chat actions spread into `actions`; per-side scenario counters
- `src/strings/en.js`: `chat` strings, chat notification text, gear labels; the `temp` string and its comment removed
- `src/styles/global.css`: Phase 5 styles (existing tokens only); phone header name wraps up to three lines

## Removed
- `src/features/clinic/TempPhase.jsx`: the last `TEMP-PHASE` scaffold, replaced by the Chat tab

## Folders
- Added: `src/features/chat/`
- Removed: none

## GitHub upload list
- Repo root: `CLAUDE.md`, `PLAN.md`, `package.json`
- `docs/`: `CHANGES_P5.md`, `DEMO_SCRIPT.md`
- `src/app/`: `App.jsx`
- `src/components/`: `Bell.jsx`
- `src/features/chat/` (new folder, drag it in whole): `Conversation.jsx`, `ChatList.jsx`, `FarmChat.jsx`
- `src/features/clinic/`: `Clients.jsx`, `Inbox.jsx` (leave `Inventory.jsx` and `VetProfile.jsx`)
- `src/features/demo/`: `GearPanel.jsx`
- `src/features/farm/care/`: `ProviderCard.jsx`, `ProviderDetail.jsx`
- `src/features/farm/reports/`: `DeliveryPanel.jsx`, `Reports.jsx`
- `src/lib/`: `chat.js`
- `src/lib/data/`: `index.js`, `clinicSeed.js`, `chatSeed.js`, `chatActions.js`
- `src/strings/`: `en.js`
- `src/styles/`: `global.css`
- Not needed: `.github/` (unchanged), `public/` (unchanged; the logo files keep their names)

## Delete in GitHub
- `src/features/clinic/TempPhase.jsx` (replaced by the chat screens; nothing imports it any more)

## Dependencies
None. No new package. `npm install` was run in the sandbox only to build and test; `package-lock.json` is not in the zip, as before.

## TEMP-PHASE scaffolds left in place
None. The Clinic Chat scaffold was the last one.
