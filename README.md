# INVITEZZ Voice

Round 2 prototype for Scaler × Wispr Flow, under **Everyday access for all**. INVITEZZ Voice makes it easier for guests who prefer speaking to receive an invitation, ask about the venue and confirm attendance in their own language. Organizers see the headcount and follow-up requests in one place.

## Run the prototype

~~~sh
docker compose up --build
~~~

Open http://localhost:3000. The included Compose file exposes port 3000 and keeps a SQLite database in a named volume. Startup needs no API keys, environment file or signup. Use the browser’s private window for a fresh demo workspace, which starts with fictional guests.

For development outside Docker, use Node.js 24 or later and run **npm start**. Run **npm test** for the conversation and API checks. No npm dependencies are required.

| Variable | Default | Purpose |
|---|---|---|
| PORT | 3000 | HTTP port |
| DATA_DIR | ./data | Directory for SQLite data, set to /data inside Docker |

## Judge walkthrough

1. Open **Ananya & Arjun’s Wedding**. **Confirmed attendees** starts at **5** across two guest records.
2. Select **Lakshmi Reddy**, keep Telugu selected and click **Start simulated call**. Use the **Mic** button to transcribe a guest reply, then click **Reply**. The suggested replies and input field also work.
3. Reply **“Avunu, cheppandi”** to give consent. Say **“Yes, memu four members vastamu. Venue ekkada?”** The assistant provides the venue and reads back four attendees. The overall count remains **5**.
4. Say **“Avunu, confirm cheyyandi.”** Lakshmi’s row updates to **Confirmed / 4**, and the overall count becomes **9**.
5. Say **“Actually aiduguram vastam”**, then confirm again. Lakshmi’s row moves from **4 to 5**, and the overall count becomes **10**.
6. Ask **“Location WhatsApp lo pampandi.”** The preview appears in the call panel.
7. In **Talk to INVITEZZ**, ask **“How many people confirmed?”** The summary reads the current SQLite records and reports three confirmed guest records representing ten attendees.

Test recovery with **Simulate noise** twice. Switch the language or type a reply after the fallback prompt. **Pause** saves the transcript and leaves the call incomplete until resumed. Other examples include **“Call me tomorrow”**, **“Maybe”**, **“I cannot attend”**, and **“Stop calling.”**

The organizer can create or edit events, add guests manually or import CSV and queue simulated calls. Example CSV:

~~~csv
name,phone,language
Lakshmi Demo,,Telugu
Meera Demo,,Hindi
Karthik Demo,,Tamil
Priya Demo,,English
~~~

For a voice event draft, say **“Create a wedding for December 15, 2026 at 7 PM in Hyderabad.”** Review the extracted fields, enter the exact venue and host, and save.

## Dependencies and prototype boundaries

- Node.js serves a responsive browser UI and the JSON API. SQLite persists event records, guest statuses, call transcripts and follow-up requests. A browser session cookie selects a seeded workspace.
- The assistant uses a deterministic conversation state machine and supported phrases in Telugu, Hindi, Tamil and English. It can recognize supported code-switching patterns. It asks guests to confirm a proposed headcount before writing it. Free-form understanding and accuracy across accents are pilot questions.
- Browser speech recognition and speech synthesis are optional. Language coverage and microphone access depend on the browser and operating system. Recognition may use the browser vendor's service. Typed input, on-screen replies and the full transcript remain available without voice services. Use localhost or HTTPS for microphone access.
- Calls, callbacks, reminders and WhatsApp delivery are simulated. The prototype records requests and shows a preview. Use fictional contact information in the demo.
- Wispr Flow is an authoring tool for the competition. The prototype uses browser speech at runtime and starts without a Wispr account. To demonstrate the authoring workflow, use actual Wispr Flow dictation to prompt an iteration and capture it in your recording.

## Suggested video recording

Keep the video below three minutes and record the actual app.

| Time | What to show | What to say |
|---|---|---|
| 0:00–0:20 | Wedding dashboard and guest list | “Families still call relatives one by one to invite them, answer questions and count who’s coming. INVITEZZ Voice lets a guest handle those steps in a conversation.” |
| 0:20–1:10 | Lakshmi’s Telugu call, venue question and four-person confirmation | Speak Lakshmi’s lines from the walkthrough. Show that the dashboard only updates after she confirms. |
| 1:10–1:45 | Correct four to five and show the organizer summary | “When Lakshmi corrects the count, the organizer sees the update immediately. Three guest records now represent ten attendees.” |
| 1:45–2:15 | Noise recovery and WhatsApp preview | “An unclear reply gets a retry. Guests can switch language, type or ask for a human follow-up. This is a simulated call and message preview.” |
| 2:15–2:35 | Compose startup or actual Wispr Flow authoring clip | “The judging build starts from Docker Compose without keys. We’ll pilot with Hyderabad event planners and measure attendance accuracy and time saved.” |
