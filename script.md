# Data Room: video script

Nov 19, 2026, updated Dec 2, 2026 · @Mark Fullbrook

Eight scenes, about 400 words of voiceover, 3 minutes 11 seconds. Written for people who build AI-generated reports today, to explain the idea and ask for their feedback. The interactive version is at https://dataroom-explainer.vercel.app.

## Scenes 1 to 4: the problem and the idea

### 1. Business-critical spreadsheets are already a control problem · 0:00 to 0:18

**On screen.** Spreadsheet tiles pile up across a tilted floor, many tagged "critical", under the headline "business-critical spreadsheets". "EUCs" slams in, with "end-user computing" beneath it. The tiles flatten into a grid beside a box labelled "managed systems", and one at a time the critical tiles fly into the box and become checked rows. The first one moves slowly. "one less unknown" appears, then "slow, careful, expensive work.", each word moving the way it reads. The camera dives through a waiting tile into the next scene.

**Voiceover.** For years, enterprises have worked to bring business-critical spreadsheets, also known as EUCs, under control. Each one moved into a managed system is one less unknown. It is slow, careful, expensive work.

### 2. AI tools turn a spreadsheet into an interactive HTML report · 0:18 to 0:46

**On screen.** A browser window. A spreadsheet drops in and the prompt types itself: "analyse the uploaded spreadsheets and create a management dashboard". A dashboard assembles as report.html, then turns in space while a cursor tries it. It folds down into a single file, and an x-ray shows the data inside it. Copies burst out to a ring of people. "who opens it?" rises in the middle. The copies go grey and glitch, and "current?" holds on screen. The copies arrange into a spread of dashboards.

**Voiceover.** AI tools have added a new kind of EUC. Upload a spreadsheet, describe the report you need in a prompt, and you get an interactive report as HTML. The reports are often very good, but they are files. The data sits inside them, and once one is shared, nobody controls who opens it or knows whether its numbers are current.

### 3. Reports that become part of a business process need more control · 0:46 to 1:10

**On screen.** The spread of dashboards. One-off reports get a check and fade back. Three come forward, tagged "every week", "across teams" and "decisions". They gather into one stack, and four needs dock around it, each linked to a corner: "An owner", "Up to date", "Controlled access" and "Auditable". The stack opens into an empty browser window, and the four links become its corners.

**Voiceover.** For a one-off question, the current process works. Some reports go further: they are reused every week, shared across teams, and start to drive decisions. Those reports need what any business system has: an owner, current data, controlled access, and a record of how the numbers were produced.

### 4. dataroom.ai keeps the same way of working inside a governed room · 1:10 to 1:30

**On screen.** Walls trace themselves from the window's corners. The name "dataroom.ai" arrives and settles above it. Inside, a conversation runs on the left and a page forms on the right; refining it re-sorts the bars and adds a trend line. The browser falls away and the room rises in 3D, labelled "a governed space". Three parts drop into place: the data store, the code sandbox and the history.

**Voiceover.** Data Room is an idea for those reports. You build them the same way, by describing what you need and refining it in conversation. The work happens inside a room: a governed space with its own data, code and history.

## Scenes 5 to 8: how a room works

### 5. Data is fetched under the user's identity and stored in the room · 1:30 to 1:49

**On screen.** The warehouse sits outside the room's wall. A query leaves the conversation with an identity badge clipped to it and travels out to the warehouse. An entitlements gate reads the badge: some rows pass, others are turned away and break up. A "background" progress bar runs, then blocks of data stack into the data store inside the walls, marked "private · secure".

**Voiceover.** The AI finds the right data and requests it under your identity. The source applies your entitlements and decides what comes back. Large warehouse queries run in the background, and the results land in the room's private and secure data store.

### 6. Python runs next to the data, and the AI reasons over the results · 1:49 to 2:27

**On screen.** Code tokens fly from the conversation into a sealed sandbox beside the store, and the code types itself. A panel of analytics libraries opens above the sandbox and fills one tile at a time as each is named: NumPy, pandas, DuckDB, PyArrow, Polars and Dask. The tiles drop onto the sandbox's front panel. The whole store pours into the sandbox, labelled "gigabytes", while a small "context window" box fills, overflows and shows "full". Two lines pass through the firewall in the room's wall to two approved services; requests to two other services stop at the wall. A results packet returns to the conversation, and a reasoning panel rises from it: observe, compare, test, then a conclusion.

**Voiceover.** The AI writes Python to do the analysis, and the code runs inside the room, next to the data. The sandbox comes ready with common analytics libraries: NumPy, pandas, DuckDB, PyArrow, Polars and Dask. So the code can work through gigabytes of data, far more than an AI could ever hold in its context window. And it can only reach a short list of approved internal services. The AI then reasons over the results, step by step, to arrive at a conclusion.

### 7. The page holds no data, and a data owner signs off who sees it · 2:27 to 2:44

**On screen.** The page re-forms, tagged "hosted page", and its charts fill in. An x-ray pass shows a hollow frame, "no data inside". Lines run from the page back to the store and the code. An eye opens on the page, and pulses travel up the lines as the charts light. The audience waits outside in grey. The data owner's stamp lands on the page: "signed off for a named audience". Lines reach the invited viewers and they light up; one person outside the list stays grey. The stamp shrinks to a badge and the page fills again.

**Voiceover.** The result is a hosted page with no data inside it. It reads the computed results each time someone opens it. Before anyone else sees it, the data owner signs off what it shows and who it is for.

### 8. Scheduled refresh, the audit record, and a request for feedback · 2:44 to 3:11

**On screen.** A clock marked "schedule" turns to the next morning. The query goes out to the warehouse again, the code runs, and the page's "last refreshed" stamp updates. The conversation turns over to show its history: prompt, run, sign-off. The camera pulls back to a field of rooms, each labelled with its owner, tier, last run and viewers. A scan passes over every room and they pulse in a wave. Fade to the title "dataroom.ai" with "An early idea." and "We would like your feedback." beneath it. Hold.

**Voiceover.** On the schedule the owner sets, the room re-runs the same queries and code, so the page stays current. Every prompt, run, sign-off and view is recorded, so each room can be audited and reproduced. Data Room is an early idea. If you build reports like these today, tell us where it would help and where it would get in your way.

## Production notes

- **Audience.** People who build AI-generated reports today. The script treats their reports as good work and limits the case for control to reports that become part of a business process.
- **Voice.** One calm narrator from ElevenLabs (voice `TYKLc7ViOIGE13dSZYlK`, model `eleven_v4`), at about 150 words a minute. Each scene leaves about a second of motion before the voice starts and two to four seconds after it ends. The voiceover text sent to ElevenLabs is in `tools/vo_text.json` and must match this script.
- **Pronunciation.** "EUCs" is said as letters: E, U, Cs. The current take says it correctly from the text as written. If a new take gets it wrong, put the spelled-out form in `tools/vo_spoken.json`.
- **Sound.** A music bed sits low under the voice, and short effects mark the main actions.
- **The room boundary.** From scene 4 onwards the room's walls stay on screen. The data store, the Python sandbox and the page sit inside them. The warehouse, the approved services, the data owner and the viewers sit outside.
- **Look.** A dark indigo ground with one colour per role: violet for the room, tangerine for data (the store carries it whenever it is on screen), cyan for the AI and its actions, pink for risk, lime for approval. Type is Inter, with Geist Mono for labels.
- **Names.** The voiceover says "Data Room"; on screen the name is "dataroom.ai", in one colour. No employer, system or team names appear. "The warehouse" stands for the first source. The open-source analytics libraries in scene 6 are the one exception: they are named and shown with their logos.
- **Claims.** Scene 7 says the page holds no data, which is true of the page. It does not say the data cannot be copied from a screen.
- **Closing line.** Scene 8 ends by asking for feedback, replacing the earlier ask for a pilot. Delete its last two sentences and the closing title text if you want the video to end on the audit record.
