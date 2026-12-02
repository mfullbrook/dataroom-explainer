# Data Room: proposal (draft v1)

Nov 19, 2026 · @Mark Fullborok

## Summary

Data Room is a governed workspace where business users build analyses and dashboards by prompting, on enterprise data they are entitled to, with every step recorded and re-runnable. It answers a specific new risk: AI tools let anyone turn a spreadsheet into an interactive HTML report, with no control over the data inside it or who receives the file.

It is an internal platform for one enterprise. The first source is the on-premises Cloudera warehouse, with Databricks next. The model is Gemini on Google Vertex.

Three decisions shape it:

- **Sharing by sign-off.** The owner builds with their own entitlements. Before anyone else sees the result, the data owner signs off the aggregated output for a named audience.
- **Precomputed pages.** Viewers explore derived data. A new warehouse query needs the room's owner or an editor.
- **Two-year records.** Data snapshots and audit records are kept for two years.

Two questions remain open: how a scheduled refresh runs when no user is logged in, and who approves a room moving up a tier.

Next step: share the idea with people who build these reports today and collect their feedback, before any decision on a pilot.

## The problem: AI has restarted end user computing

AI artefact tools share the weaknesses of spreadsheet EUC and make these reports much faster to build. A user uploads an extract, describes the report in a prompt, refines it, and downloads an interactive HTML report.

|  | Spreadsheet EUC | AI-generated HTML artefact |
| --- | --- | --- |
| Data | Copied into the file | Embedded in the file, copied again on every forward |
| Access control | File share or email | None once downloaded |
| Logic | Formulas a reviewer can read | Generated code, rarely reviewed |
| Freshness | Manual refresh | Frozen at the moment of upload |
| Inventory | Partial, through EUC registers | None: it is a file on a desktop |
| Effort to create | Excel skill | A prompt and a few refinements |

For a one-off question, the current process works. Some reports go further: they are reused every week, shared across teams and used in decisions. Those need an owner, current data, controlled access and a record of how the numbers were produced, and they are what Data Room is for.

Regulators already treat this class of tool as in scope. The PRA's SS1/23, in force since 17 May 2024, expects EUCs to sit in the model inventory where they meet the definition of a model ([Deloitte summary](https://www.deloitte.com/uk/en/blogs/ecrs/countdown-to-compliance-with-ss1-23-model-risk-management.html)). In the US, [SR 26-2](https://www.federalreserve.gov/supervisionreg/srletters/sr2602.htm) replaced SR 11-7 on 17 April 2026.

## The proposal

Data Room gives business users the same prompt-to-dashboard experience, with the data, the compute and the output all held inside enterprise controls. It has five parts:

- **A prompting environment** where the user describes the analysis and iterates in conversation.
- **Connectors** to the data warehouse, APIs and MCP servers, each called under the user's single sign-on identity.
- **A room store** that holds query results as Parquet, plus everything derived from them.
- **A Python sandbox** where AI-written code analyses the full data without burning model tokens.
- **A hosted page** at a managed URL, with invited viewers and named editors.

The unit is a room: one analysis, with its conversation, queries, data snapshots, code, page, members and refresh schedule. Because a room is a record and not a file, it can be inventoried, audited and re-run.

The focus is large warehouse data: queries that run for minutes and return gigabytes. That is the gap between this and a secure folder with an AI chat on top.

Data Room is not a replacement for strategic BI, a system of record, or a question-and-answer chatbot. Its output is a durable report that other people rely on.

## Design principles

The first four come from the brief. The last two are additions this draft proposes, because the pressure test shows the idea needs them.

1. **Data is fetched as someone.** Every query carries a named identity, and the source decides what comes back. Data Room never holds its own copy of the entitlement rules.
2. **Code computes, the model reasons.** Python does the arithmetic over the full data. The model plans, writes the code, and reads the derived results.
3. **Data stays in the room.** The page contains no data. It reads derived datasets at view time through a checked, logged interface.
4. **Everything is recorded.** Prompts, generated SQL and code, library versions, data snapshots and views are all kept.
5. **Refresh re-runs pinned code, never the model.** (Proposed.) A scheduled run executes the exact SQL and Python that the owner last published.
6. **Controls scale with reliance.** (Proposed.) A private exploration is cheap. A room that other people depend on has to earn that status.

## How it works

A room goes from a sentence to a shared, refreshing report in eight steps, and each step leaves a record.

1. **Describe.** The owner says what report they want.
2. **Discover.** The agent asks its connectors what data exists and proposes sources. The owner confirms them.
3. **Fetch.** The agent submits queries under the owner's identity. Long warehouse queries run in the background, land as Parquet in the room store, and the agent is notified.
4. **Analyse.** The agent writes Python that runs in an isolated function. The function can reach the room store, plus the internal services that approved proprietary libraries need, and nothing else. It reads Parquet with DuckDB or PyArrow, uses Pandas, NumPy and approved libraries, and writes derived data back.
5. **Reason.** The agent reads the derived results and looks for patterns, gaps and things worth showing.
6. **Present.** The agent builds the page. The page fetches precomputed, derived data at view time and embeds none of it. A new warehouse query needs the owner or an editor.
7. **Share.** The data owner signs off the aggregated output for a named audience. The owner then invites those viewers and names editors. Every load is checked and logged.
8. **Refresh.** On the owner's schedule, the platform re-runs the fetch and the analysis, so the page shows current data.

Steps 2 to 6 repeat as the owner iterates. Each iteration is a recorded version.

&#91;embedded content: Data Room architecture · 8 components over a control plane\]

The room store is the centre: connectors write to it, the sandbox works on it, and the page reads from it. The agent also writes the code that the sandbox runs.

## Entitlement model: the decision the idea depends on

The brief settles whose entitlements apply at creation: the owner's. At viewing, a data owner's sign-off decides. At refresh, one question is still open.

Take an owner entitled to desks A and B who shares a dashboard with a viewer entitled only to A. If the page serves the owner's data, Data Room has bypassed the source's entitlements and logged itself doing it. Call this entitlement laundering. Every reviewer from security or compliance will look for it first.

| Model | How it works | Cost | Fits |
| --- | --- | --- | --- |
| Owner-run, gated viewers | Data is fetched once, as the owner. A viewer is admitted only if each source confirms they hold the same entitlements. | Each source needs a way to answer that question. Narrower viewers are refused, not filtered. | Team dashboards where the audience shares one scope |
| Viewer-run | Fetch and analysis re-run per viewer, or per entitlement group, under their identity. | Compute multiplies with the audience. Each viewer may see different numbers. | Broad audiences with row-level differences |
| Attested aggregate | A data owner approves the derived output for a named audience, whatever their row-level access. | A human approval step, and a classification for derived data. | Management reporting on aggregates |

**Decision: attested aggregates.** Viewers are admitted on the data owner's sign-off of the aggregated output. This suits the design. The fetch takes minutes and the analysis runs in Python, so re-running it for each viewer would be expensive. The warehouse vendors went the other way because their dashboard tiles are live SQL: [Snowflake's new Dashboards](https://docs.snowflake.com/en/user-guide/snowflake-dashboards) run each viewer's queries with that viewer's privileges.

For the sign-off to hold up, it needs five things:

- **A named data owner per source.** A room that draws on three sources needs three sign-offs.
- **A pinned version as its subject.** The sign-off covers the output of one version of the SQL and Python, for one named audience. A data refresh keeps it. A change to what the analysis exposes needs a new one.
- **A floor on aggregation.** A total over one client or one trader is row-level data under another name. Set a minimum group size and check it on every run.
- **A fast path.** If sign-off takes a week, users go back to loose files. Some sources can report what a user is entitled to. Use that to pre-check the audience, so the data owner reviews only the exceptions.
- **A rule for uploads.** An uploaded file has no source and no data owner. The uploader attests its classification, and the room is marked as holding uploaded data.

**Still open: a scheduled refresh has no user present.** At 3am nobody is logged in, yet the query must still run as the owner. The platform has to either keep the owner's token or use a service identity that is allowed to act as them, and security has to accept one of the two. Draft assumption: a service identity that impersonates the owner, with every use logged. If the owner leaves, moves or loses an entitlement, the refresh fails closed and the room freezes until a new owner takes it on.

## Governance and lifecycle

Securing the data solves half of the EUC problem. The other half is wrong numbers, unowned tools and tactical builds that become permanent. Tiers address that half.

| Tier | What it is | Controls |
| --- | --- | --- |
| Explore | One person, private | Audit log, quotas, automatic expiry |
| Team | Shared with named viewers, on a schedule | Named owner and deputy, pinned versions, data owner sign-off, refresh monitoring |
| Relied-on | Feeds a decision, a control or a formal report | Independent review of the logic, tests, change approval, inventory entry, a plan to move it to a strategic system |

**Reproducible has a precise meaning here.** Running the same prompts again will not produce the same code, because the model is not deterministic. What reproduces a result is the pinned SQL, the pinned Python, the library versions and the data snapshot. The conversation records intent. The pinned code is what runs.

**Change control.** An edit to a Team or Relied-on room creates a new version. The published version keeps running until the owner publishes the new one.

**Refresh failures.** When an upstream schema changes, the refresh fails visibly. The page shows the date of its last good run and the owner is told. The agent may propose a repair, but publishing it is an edit like any other.

**The audit record.** Who prompted what, which SQL ran as whom, what data landed, which code version produced which output, who signed it off, and who viewed it when. Audit records and data snapshots are kept for two years.

**Model risk.** A room that computes prices, risk measures or forecasts may meet the definition of a model. Promotion to Relied-on should ask that question. Confirm with model risk how SR 26-2 treats generative AI: the commentary found for this draft disagrees on the point.

## Alternatives: what the market already offers

Prompt-to-dashboard on governed warehouse data is now a shipping product category, so Data Room cannot lead with that. Its case rests on what these products leave out.

| Product | What it does today | What it leaves out |
| --- | --- | --- |
| [Snowflake Dashboards](https://docs.snowflake.com/en/user-guide/snowflake-dashboards), with Cortex Analyst and Snowflake Intelligence | Dashboards described in natural language, built by Cortex Code, shared under role-based access, each viewer's queries run with their own privileges. Public preview. | Data outside Snowflake. Python analysis between query and chart. |
| [Databricks Genie One](https://docs.databricks.com/aws/en/genie-ui/), with Genie Agents and Databricks Apps | Natural-language questions answered with SQL run as the user, so row filters and column masks apply. Scheduled prompts, AI/BI dashboards, apps. | Warehouse data held outside Unity Catalog. |
| [Hex](https://learn.hex.tech/changelog/archive) | Notebook agent, conversational Threads, Generative Data Apps (May 2026), a governed agent mode (October 2026), warehouse OAuth. | Deployment inside an enterprise that bars SaaS. An EUC lifecycle. |
| General AI assistants with connectors | The prompt-to-HTML experience that created the problem. | Hosting, entitlement at view time, refresh, inventory. |

Data Room is distinct in three places:

- **Across sources.** One room can combine an on-premises warehouse, internal APIs and MCP servers that no single vendor governs.
- **Lifecycle as the product.** Tiers, inventory, pinned refresh and a path to strategic systems are the EUC remediation story. The vendor tools stop at sharing.
- **Inside the perimeter.** It can run where SaaS is not permitted, with proprietary calculation libraries in the sandbox.

The test: would the vendor's own tool do? Here the first source is an on-premises Cloudera warehouse, which none of these products reach. Once Databricks is added, Genie could serve that estate alone. Data Room earns its place on rooms that span both, and on the lifecycle around them.

## Pressure test

Twelve holes, most serious first. Each has a proposed position to accept, change or reject.

1. **Sharing can launder entitlements.** Decided: the data owner signs off the aggregated output. The remaining risk is an aggregate over a group too small to hide its rows.
2. **Nobody checks the numbers.** A business user cannot review generated Python, so a wrong join produces a confident, well-governed, wrong dashboard. Position: the agent states its method in plain words, every run reconciles row counts and totals against the source, and Relied-on rooms get independent review.
3. **Finding the right data is the hard part.** An agent let loose on thousands of raw warehouse tables will pick plausible, wrong columns. Position: connectors expose curated, described data products with example queries. No free roaming over the raw warehouse in the first release.
4. **"Harder to download" is a deterrent, not a control.** Anything a browser renders can be copied. Position: say so. The real controls are the view-time check, the audit trail, watermarking and the absence of a file to forward.
5. **The generated page is untrusted code.** It runs in every viewer's browser inside their session. Position: serve it from a separate origin in a sandboxed frame, with no outbound network and data only through the room's interface.
6. **Data can carry instructions.** A free-text field in a query result can tell the model what to do when it reads it. Position: treat all fetched data as untrusted, and give the model that reads data no tools that reach outside the room.
7. **The room store is a new copy of the data.** Gigabytes extracted from the warehouse need retention, residency, encryption, classification and deletion rules. Position: a room inherits the highest classification of its sources, and work is pushed down into the warehouse where it can be. Snapshots are kept for two years, which at gigabytes per refresh needs a storage budget for each room.
8. **A sentence can start an expensive query.** Position: a cost estimate before each run, quotas per user and per room, and a concurrency budget agreed with the warehouse owner.
9. **Serverless functions have ceilings.** They cap run time and memory, and Pandas loads data into memory. Position: default to engines that work out of core, such as DuckDB, and add a container job tier for heavy runs.
10. **"Storage access only" must mean this room only.** If the sandbox can read the whole bucket, one room's code can read another's data. Position: credentials issued per run and scoped to the room. Decided: proprietary libraries get network access, firewalled to the services they need. Those services still have to know which user is asking.
11. **The model sees data too.** Derived results sent to the model for reasoning are still data. Decided: the model is Gemini on Google Vertex, which is cleared for any data, so no further control is planned.
12. **A governed home can make tactical permanent.** Position: the Relied-on tier carries an exit. A room's pinned queries and code become the specification for the strategic build.

One naming point: "data room" already means the secure document site used in mergers and acquisitions due diligence. In a bank, that reading comes first.

## Decisions and open questions

Twelve questions are settled and six remain. None of the six blocks the deck or the video.

| Question | Decision |
| --- | --- |
| Internal or product | Internal platform for one enterprise |
| Who says yes | Technology leadership and a business sponsor |
| First warehouse | Cloudera, on-premises. Databricks next |
| Sharing model | Data owner sign-off on aggregated output |
| Entitlement checks | Varies by source: some only enforce when a query runs, some report what a user holds |
| Data libraries | Both curated datasets and approved Python libraries |
| Uploads | Allowed, not a goal |
| Page data | Precomputed only. A new warehouse query needs the owner or an editor |
| Export | Not a goal. May be allowed later |
| Model | Gemini on Google Vertex, cleared for any data |
| Proprietary libraries | Network access, firewalled to the services they need |
| Retention | Two years for snapshots and audit records |

Still open:

1. **Refresh identity.** A scheduled refresh runs when nobody is logged in. Will security let the platform keep the owner's token, or act as the owner through a service identity?
2. **Tier approval.** When a private room becomes one a team depends on, who approves that step? For a room that feeds a decision or a formal report, who other than its builder checks the logic?
3. **Data owners.** Who is the data owner for each source, and how quickly can they sign off?
4. **Aggregation floor.** What is the smallest group an aggregate may cover?
5. **Library identity.** When a proprietary library calls an internal service from the sandbox, does it call as the user or as the platform?
6. **Snapshot volume.** Does two-year retention cover every raw snapshot, or the derived outputs plus a thinned set of snapshots?

## First release and measures

The first release should prove three things with one business team: that discovery works on curated data, that data owner sign-off is fast enough to use, and that business users trust the result enough to stop making loose HTML files.

| In | Out, for later |
| --- | --- |
| Cloudera warehouse connector | Databricks, APIs and MCP connectors |
| Curated data products only | Free search across the raw warehouse |
| Data owner sign-off on aggregates | Viewer-run sharing |
| Explore and Team tiers | Relied-on tier and independent review |
| Scheduled refresh on pinned code | Agent-proposed repairs |
| Approved open-source libraries | Proprietary calculation libraries, file uploads, export |

Measures for the pilot, with targets to set once the team is chosen:

- Rooms created and still refreshing after 30 days
- Time from first prompt to a shared dashboard
- Share of scheduled refreshes that succeed
- Time from sign-off request to approval, and entitlement exceptions found in audit (target: none)
- Warehouse cost per room per month

## Story arc for the presentation and video

Eight beats take the audience, people who build these reports today, from a familiar problem to a request for their feedback. Each is one scene in the video and one or two slides in the deck.

1. **Business-critical spreadsheets are already a control problem.** Enterprises have spent years moving them into managed systems.
2. **AI tools turn a spreadsheet into an interactive HTML report.** Show it: upload, a prompt, a refinement, a good dashboard, saved to a desktop, forwarded.
3. **Reports that become part of a business process need more control.** One-off reports are fine as they are. The ones reused, shared and used in decisions need an owner, current data, controlled access and a record.
4. **Data Room keeps the same way of working inside a governed room.** Introduce the room.
5. **Data is fetched under the user's identity and stored in the room.** The source decides what returns, and results land in the room's private and secure data store.
6. **Python runs inside the room, next to the data.** It reaches the data store and a short list of approved services, and nothing else.
7. **The page holds no data, and a data owner signs off who sees it.** Anyone outside the named audience is turned away.
8. **Scheduled refresh, the audit record, and a request for feedback.** The schedule re-runs the pinned code, every step is recorded, and the video closes by asking report builders where it would help and where it would get in the way.

The video script follows these beats and is kept in its own doc.

## Sources

- [Snowflake Dashboards documentation](https://docs.snowflake.com/en/user-guide/snowflake-dashboards)
- [Databricks Genie One documentation](https://docs.databricks.com/aws/en/genie-ui/)
- [Hex changelog archive](https://learn.hex.tech/changelog/archive)
- [Federal Reserve SR 26-2 cover letter](https://www.federalreserve.gov/supervisionreg/srletters/sr2602.htm)
- [Deloitte on PRA SS1/23](https://www.deloitte.com/uk/en/blogs/ecrs/countdown-to-compliance-with-ss1-23-model-risk-management.html)
