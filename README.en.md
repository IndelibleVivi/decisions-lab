# Decisions Lab

**Make decisions and typed values inspectable.**

[中文](README.md) · [Research programme](docs/research-programme.md) · [Local Studio](docs/studio.md) · [Active evidence](experiments/active-evidence/README.md) · [Counterevidence](experiments/counterevidence/README.md) · [Schema inquiry](experiments/schema-inquiry/README.md) · [Typed DAG](experiments/typed-dag/README.md) · [Research infrastructure](docs/research-infrastructure.md) · [API experiments](experiments/api-capabilities/README.md) · [Typed values](docs/typed-values.md) · [Playbook](docs/playbook.md)

Decisions Lab studies decision models and typed value extraction: selecting actions, extracting fields, computing values, and estimating unknown outcomes. It examines their contracts, failure modes, and place in workflows that remain accountable to people and code. Chinese is the primary documentation language; this entry covers setup, supported behavior and limitations in English.

Stable methods, dated research, and replayable experiments have different lifetimes. The initial snapshot indexes 23 model/service entities, 21 repositories, 6 studies and 171 sources. The supplied historical dataset was recomputed: 1,000 cases, 4,000 probability records and 14 matching author aggregates. Historical predictions are not redistributed. See the [snapshot guide](research/2026-10-08/README.md) for reproduction using an independently supplied bundle.

## Use the Reading Desk with your own material

Experiment D now includes a [Reading Desk](docs/studio.md#阅读桌): add excerpts, record conditions and their sources, connect conclusions to required conditions and defeaters, then change a temporary assumption and compare the resulting conclusions with the saved baseline. Inspect missing evidence, follow source links, undo edits, reopen documents, import/export JSON, and export a Markdown comparison with the current assumptions.

It works in the static site without a model or local API. People author the material and relationships; a deterministic three-state evaluator computes their consequences. It does not verify source truth, natural-language inference or completeness. Documents are saved to this browser's IndexedDB for the current origin, never uploaded. Export before changing browsers/ports or clearing site data. JSON contains baseline documents; temporary assumptions reset on reload and can be retained in the Markdown comparison. Exports include the entered source text. The guide explains storage failures, concurrent tabs and size limits.

Build and serve the reader using the instructions below, then select Reading Desk in the navigation. Existing research sessions retain their separate local Studio workflow.

## Continue research in the existing reader

The [local Studio](docs/studio.md) extends the existing home page as Experiment D. E1 probability/native-route, E2 evidence/stopping, and E3 fields/source templates connect an editable question and competing explanations to frozen conditions, offline controls or imported native records, sample inspection, comparisons, and notes. Sessions persist locally and can be reopened, forked, exported, and imported.

```bash
# Use the requirements-site.txt environment described below
.venv/bin/python -m decision_lab studio --port 8776
```

The command builds and serves the same reader. The default workspace is ignored `runs/studio`; the static site shows launch instructions for research sessions while the Reading Desk works directly. Studio currently supports macOS/Linux, binds to `127.0.0.1`, reads no credentials, and makes no model calls. Imported bundles contain data only. Historical reproduction requires the retained local source interpreter and matching Python runtime; current reanalysis preserves earlier results and records differences. Exports contain inputs and raw answers and need a privacy check before sharing.

Numeric ledger measurements preserve absolute error; role tasks retain their dedicated loss. Explicit scientific pairing separates the task from native route/model execution identity while preserving original requests. Semantically different selection signals cannot share a threshold, and heterogeneous measurements do not become one score. This change adds no provider experiment.

## From API capabilities to complete decisions

The continuing question is what structured outputs preserve, and whether they improve downstream decisions. Dated sources, controlled interventions, retained native evidence and complete failure denominators connect that question to reproducible results. The [research programme](docs/research-programme.md) describes the capability map and the gates for further work.

The [active-evidence experiment](experiments/active-evidence/README.md) connects query selection, revealed observations, subsequent native requests and terminal decisions. Seven mechanism families enumerate 16 hidden worlds: key evidence, XOR complementarity, irrelevant queries, robust stopping, unavailable evidence, asymmetric loss and stale-entity distractions. Checklist, immediate-stop, myopic VOI and finite-budget optimal controls share the same visible contract. Replay retains query costs, terminal loss, business abstention, API failures and planned missing episodes. Native rounds reuse api-lab records and the bounded collector. The separate [October 28 study](experiments/active-evidence/pilot-2026-10-28.md) completed 184 native requests and all 96 episodes across three models. Prior/family-weighted total loss was 1.257143 for Clef and Mammoth, 1.571429 for Flash, and 1.4 for the myopic control. The full finite model and exact posterior were supplied; this measures planning fidelity rather than open-ended investigation.

```bash
python3 -m decision_lab research evidence-demo --route decisions --policy optimal --output runs/evidence-native-demo.json
python3 -m decision_lab research evidence-report runs/evidence-native-demo.json
```

The demo uses deterministic synthetic native responses to exercise the full dependent-round path without calling a model. Live collection requires a separately fixed model, input boundary and whole-study budget. Queries reveal local synthetic observations and perform no external action.

The [typed-DAG experiment](experiments/typed-dag/README.md) connects original source text, native Clairic extraction, Decimal arithmetic and a subsequent native decision. Direct, fields-only and source-linked paths share task rules. Gold extraction, calculation and retrieval interventions help localize errors, including cases whose identical gold fields cannot distinguish opposite optimal actions. Stage preparation, application, retained denominators and native request accounting replay offline. The [October 30 pilot](experiments/typed-dag/pilot-2026-10-30.md) completed 126 Clairic and official Luna requests, with 14 terminal samples in each of eight conditions. Direct decisions and gold evidence retrieval scored 14/14; ordinary fields and source-linked paths scored 10/14. No ordinary quote passed the strict source check, and the gold-calculation condition also changed equivalent numeric formatting. These results do not establish general retrieval gains or an arithmetic causal effect.

```bash
python3 -m decision_lab research typed-dag-demo --output runs/typed-dag-demo.json
python3 -m decision_lab research typed-dag-report runs/typed-dag-demo.json
```

[Schema inquiry](experiments/schema-inquiry/README.md) adds a field selector, minimal counterexamples with incompatible optimal actions, and cost-aware source verification to the same Studio. Four authored mechanisms and eight finite worlds reuse native E2 rounds. Fields are synthetic oracle projections; observations retain entity, version, quote and document locator. The separate [October 30 Luna study](experiments/schema-inquiry/pilot-2026-10-30.md) completed 48 requests and 16 episodes in each of two conditions. Adaptive inquiry and full-source reading made no wrong commitments and each abstained four times. Mean total loss was 1.75 versus 2.75, with 1.25 for the exact control. Adaptive inquiry saved source-reading cost but required more model requests, and still queried unavailable evidence unnecessarily.

```bash
python3 -m decision_lab research schema-design --output runs/schema-design.json
python3 -m decision_lab research schema-audit runs/schema-design.json
python3 -m decision_lab research schema-suite runs/schema-design.json --output runs/schema-suite.json
```


[Counterevidence inquiry](experiments/counterevidence/README.md) studies auditing and stopping when a provisional conclusion may rely on stale, wrong-entity, incomplete or unsupported sources. It reuses native E2 rounds while exposing only the initial dossier, public query options and revealed evidence to the model. Full hypotheses, exact posteriors and the oracle remain local. The same Studio supports immediate decisions, adaptive inquiry and reading every source, with inspectable source traces. The finite oracle has additional environment information; its results are not an equal-information model comparison. The [dated pilot](experiments/counterevidence/pilot-2026-11-06.md) stopped after 15 successful official Luna calls and HTTP 503 on attempt 16. A [November 7 continuation](experiments/counterevidence/continuation-2026-11-07.md) retained that failure and completed only unsent requests, resolving all 72 planned episodes. Adaptive inquiry and reading every source produced identical per-episode terminal actions; adaptive inquiry saved four source reads but required 60 model calls versus 24. Lower material cost does not establish lower API cost, and collection across dates limits causal interpretation.

```bash
python3 -m decision_lab research counterevidence-design --output runs/counterevidence/design.json
python3 -m decision_lab research counterevidence-suite runs/counterevidence/design.json --output runs/counterevidence/suite.json
python3 -m decision_lab research evidence-demo --suite runs/counterevidence/suite.json --output runs/counterevidence/oracle.json
```

[Evidence sufficiency × caution framing](experiments/inquiry-framing/README.md) crosses critical-fact visibility with a caution bundle using eight newly authored item templates. The `research framing-*` CLI prepares native requests, issues a terminal round only after an actual query choice, and replays synthetic controls and paired first-action reports. API failures and missing slots remain in the planned denominator; warning, evidence and interaction contrasts stay distinct. The closed query contract does not establish open-ended investigation ability. See the [dated protocol and results](experiments/inquiry-framing/pilot-2026-11-07.md). The November 7 official Luna run completed 144 requests and all 128 episodes: neither sufficient-evidence cell queried, while the missing-evidence warning cell queried in 16/32 episodes versus 0/32 without the warning. Wrong decisions remained; the report preserves per-template differences and limits on generalization.

## Research infrastructure

The [first native-provider protocol](experiments/provider-pilot/README.md) fixes the Clef versus Clef Flash primary comparison, with Jev, Luna and two free OpenRouter routes as task references. It separates numeric probability accuracy from representation effects, checks complete Boolean functions, and studies Clairic fields and downstream judgments. Inputs, repetitions, failure denominators and budgets are fixed before live collection; contract probes are not model-quality results.

The [October 23 results](experiments/provider-pilot/README.md#实测结果) contain 541 bounded native attempts. Four available Decisions conditions each completed 126 formal attempts, plus 14 separate Clairic requests; Luna and Mercury were blocked by the retained privacy routing policy and remain missing. Across the 16 original functions and two repeats, Clef scored 8/32, Flash 6/32, and Jev and Mammoth 32/32 each; Jev still failed some rewording and reversed-order interventions. Numeric event accuracy, menu-mass shifts, missing fields and service failures are reported separately. These fixed synthetic cases do not establish general reliability.

The [research guide](docs/research-infrastructure.md) separates numeric event probabilities from modal-menu option mass, adds perfect/uniform/wrong oracle controls and explicit trial repetitions, and provides a read-only common ledger over the native contracts. Four deterministic generators retain exact truth, source families and grouped splits. The offline rule workflow connects compilation, exhaustive verification, minimal counterexamples, repair controls, version changes and replay. Paired comparisons retain failures in the workflow-loss denominator, aggregate units and bootstrap source families; small cluster counts remain descriptive.

Role-specific losses and guard outcomes also survive projection into the common ledger and comparisons. Legal semantic errors and unsafe suggestions keep distinct retained losses. Comparison results expose both sides' synthetic, imported, collector or unknown source markers; custom role failure penalties must match the frozen matrix.

The [decision-role suite](experiments/decision-roles/README.md) adds evidence selection, complete context bundles, candidate freshness, control authority and unknown effects: 16 finite worlds, three equivalent representations and two default repeats produce 96 requests. `research role-scenarios` prepares native requests offline; `research role-report` replays a retained collection, separating full-denominator accuracy, fixed loss, illegal suggestions and guard rejection. The deterministic policy sees the same bodies as the models. Homepage Samples continue to use the older next-action suite; labels and results remain distinct. The separate [Luna follow-up](experiments/provider-pilot/luna-followup-2026-10-24.md) records new collection without rewriting the first study's privacy failures.

The October 24 Luna follow-up completed 130 requests: 2/32 original functions were fully correct, with numeric MAE 0.0333333. The independent role study is partial at 384/480 attempts: Jev scored 94/96, Luna 92/96 and Mammoth 96/96; Clef scored 42/48 and Flash 33/48, each with 48 further planned slots unsent because the collection environment could not read its credential. The deterministic role policy scored 96/96; no model advantage over this finite-rule baseline is established. The report retains missing slots, separates guard rejection from correct suggestions, and does not rank partial and complete coverage as equivalent evidence.

```bash
python3 -m decision_lab research generate --kind rules --seed 17 --units 20 --output runs/rule-worlds.json
python3 -m decision_lab research rule-workflow --dataset runs/rule-worlds.json --output runs/rule-repair.json
python3 -m decision_lab research rule-replay runs/rule-repair.json
```

The opt-in `research collect` requires explicit network permission, credentials and call/question/estimated-input-token budgets. Sequential attempts retain raw bytes, elapsed time, failures, cancellation and uncertain delivery across checkpoints and resume. The byte-based input estimate is not an output-token or billing cap. Live calls require a fixed model, input boundary and budget; actual calls and failures are reported by dated experiments. Synthetic controls demonstrate the research machinery, not model performance.

`api-lab` also supports native text profiles for `clef`, `clef-flash` and `openrouter-decisions`. Cloudflare preparation requires `--account-id` and keeps the short body selector separate from its URL model ID. OpenRouter uses its native alpha Decisions endpoint, defaults to the free `baseten/mammoth-1:free` route, permits explicitly selected other free or paid models, and does not silently fall back. Native Score, distribution mean and confidence remain separate. See the [route guide](experiments/api-capabilities/README.md#新原生路线) and [collection contract](docs/research-infrastructure.md#有预算的采集与恢复) for credentials and commands.

## New content: API capabilities and experiments

The [October 22 investigation](research/2026-10-22/README.md) connects documented capabilities to falsifiable experiments: compiling Boolean rules with Choice, testing probability composition, and defining Jev criteria with reference images. A separate `api-lab` CLI prepares native multi-question requests, imports raw responses, replays per-question scoring and reports counterexamples. Ground truth comes from enumeration, known synthetic worlds and geometry. Synthetic demos are not model measurements; historical suites retain their `NOT_RUN` authoring status while later real runs are recorded separately.

The [capability guide](docs/api-capabilities.md) covers seven research directions with controls and implementation limits. The [queryable index](catalog/capabilities.json) connects each hypothesis to dated sources, metrics and request coverage. Semantic features, semantic addressing, Clairic list/forecast transformations, and temporal/multimodal evaluation remain research designs. The current reference documents 400 questions while the inspected Python SDK docstring says 200; the service boundary is untested. Experimental Jev image criteria use their own assets/header contract.

The [October 20 investigation](research/2026-10-20/README.md) adds Cloudflare Clairic with eight official sources and seven change records. A [field guide](docs/typed-values.md) distinguishes extraction, computation and prediction. [Three experiment dossiers](experiments/typed-values/README.md) provide original synthetic inputs, native requests, editorial oracles, controls and scoring plans for missing values, context loss after extraction, and prediction intervals.

Authored suite files retain NOT_RUN rather than being overwritten by subsequent runs. A separate `typed-values` CLI prepares requests, runs explicitly synthetic baselines/demos, imports local responses and replays field, arithmetic and interval scoring. It uses its own result contract alongside next-action; an opt-in bounded collector covers Clairic and api-lab. The [dated native-provider experiment](experiments/provider-pilot/README.md) owns its separate live observations and failures. The October 8 census and October 15 investigation retain their original dates.

## Run offline

Python 3.11+; no third-party dependencies for the experiment CLI. From the repository root:

```bash
python3 -m decision_lab api-lab list
python3 -m decision_lab api-lab validate
python3 -m decision_lab api-lab prepare --experiment rule-compile --route decisions --limit 1
python3 tools/catalog.py capabilities --query probability --json
```

See the [experiment guide](experiments/api-capabilities/README.md) for synthetic demos, import format, replay and comparison. These commands do not read credentials or make provider calls. Imported responses are not described as Lab live collection. Numeric event answers, native option probabilities and confidence retain separate meanings. Legacy next-action and typed-values records remain supported under their own contracts:

```bash
python3 -m decision_lab validate experiments/next-action/cases.json
python3 -m decision_lab baseline-run experiments/next-action/cases.json --run-dir runs/baseline-001
python3 -m decision_lab demo experiments/next-action/cases.json --run-dir runs/demo-001
python3 -m decision_lab replay runs/demo-001 experiments/next-action/cases.json
python3 -m decision_lab prepare experiments/next-action/cases.json --route jev --limit 1
python3 -m decision_lab prepare experiments/next-action/cases.json --route decisions --limit 1
python3 tools/catalog.py projects --query calibration
python3 tools/catalog.py updates --query clairic
python3 tools/catalog.py updates --date 2026-10-15 --query jev
python3 tools/catalog.py recipes --query NPC --json
```

The next-action task recommends a reading or verification action for supplied evidence and a claim. It has 25 original synthetic cases in Chinese, English and mixed language, grouped by source across dev/test splits. The baseline is deterministic; the demo deliberately includes an error and an explicit unknown. Neither is model inference or a model-quality benchmark. Use a fresh output directory for each run.

Typed values use a separate subcommand under the same entry point:

```bash
python3 -m decision_lab typed-values validate
python3 -m decision_lab typed-values prepare --case-id source-missing
python3 -m decision_lab typed-values baseline-run --run-dir runs/typed-baseline-001
python3 -m decision_lab typed-values demo --run-dir runs/typed-demo-001
python3 -m decision_lab typed-values replay runs/typed-demo-001
```

`prepare` only prints requests; the baseline and demo are synthetic. Import existing local responses with `typed-values import --responses <responses.json> --run-dir <new-directory>`, then recompute scoring with `replay`. The [typed-values guide](experiments/typed-values/README.md) defines the import format, three decision paths and explicit span conventions. These commands read no credentials, make no provider calls and do not change the authored suite's NOT_RUN status.

The legacy next-action live collector has native profiles for TypeSafe Jev and OpenAI Decisions. It requires credentials via environment variables, an explicit network switch and a call limit. It does not execute the recommended action, retry implicitly, or fall back to another provider. See the [experiment contract and commands](experiments/next-action/README.md). Next-action has no separate live result; the [dated api-lab/Clairic study](experiments/provider-pilot/README.md) is a different experiment and does not prove production integration.

## Build and check the reader

The home page opens with full-screen typography and an original WebGL particle sculpture: morph between a woven knot, branching ribbons and an orbit; pointer movement changes the whole pose, dragging rotates it with inertial release, and tapping scatters it. Arrow keys rotate; Home or Reset restores the initial viewpoint of the selected shape. The large title letters respond to pointer proximity and dragging, spring back into place, and leave sliced echoes. Below the cover, recipes lead into experiments, then tools and reading. The playbook offers 20 recipes with category and keyword filtering and pixel cartridges for switching the active recipe and updating a shareable fragment. An original low-resolution signal field uses the same catalog options, with an explicit cue that square nodes are clickable. Ordinary options follow forward branches, requests for context or human review loop back, and unknown has a separate × outlet and an unnumbered control. The drawing, selection and readable result stay in sync. The result rail distinguishes ok, unknown, refusal and error: manual choices preview the first two, while clearly labeled offline examples of API refusal and call failure clear every selected option. Reset returns to the unanswered state. The readout separates choice from probabilities / confidence and never invents probability values. This workbench demonstrates a Choice profile; see the [result contract](docs/method.md#结果状态与输出类型) for the distinction between output primitives and normalized record states. Each recipe retains expandable steps, mechanisms and failure modes, project references and copyable provider-neutral task JSON. Two have existing offline experiments; the others are integration proposals. Complete recipes link to native API examples. Five project categories retain access to the 21 historical catalog projects.

Further down are an illustrative probability landscape with presets, a bias slider, maxP and entropy, and a historical pixel matrix with task and high-maxP subset controls. Cells settle with a finite stepped animation while the actual counts update immediately. Three original synthetic cases let you choose a next action and compare it with editorial labels and rationale. Particle geometry and color are visual treatments, not model relationships or performance; the probability landscape is also illustrative. The PLAY dot-matrix sign cycles through six group marks, displaying at most two per frame. Entry glyphs, the probability landscape and the historical matrix have controlled motion. Space Grotesk display text and Silkscreen labels are self-hosted. Articles have section navigation, reading progress, code copying and scrollable tables. Project search offers direct links to matching rows while retaining limitations and source notes.

Building requires Python 3.11+ and `requirements-site.txt`; full verification also requires Node.js 22+, with no npm packages. Practice answers are not stored. The static reader saves the selected appearance locally; the Reading Desk additionally stores user-authored documents in this browser without uploading them; the initial theme follows the system and applies throughout the reader. Motion can be paused, respects reduced-motion preferences, and stops while offscreen or in a background tab. Shape changes, dragging and keyboard rotation work as static updates when paused or under reduced motion; hovering does not restart animation. Title motion follows the cover pause control; the shared lower-page pause control also stops the signal field, sign, glyphs, probability landscape and historical matrix. Static route choices, offline outcome examples and distribution controls remain available while paused, with immediate readouts. Reduced motion suppresses these animations. Static images remain when WebGL or Canvas 2D is unavailable. All recipes, historical aggregates, articles and case material remain readable without JavaScript.

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-site.txt
.venv/bin/python tools/check.py
.venv/bin/python tools/build_site.py
python3 -m http.server 8765 --bind 127.0.0.1 --directory _site
```

Open `http://127.0.0.1:8765`. The reader uses the canonical Markdown/catalog and an explicit output allowlist. It makes no requests to external font services, analytics or browser-side model APIs. For the dependency-free CLI/data checks only, run `python3 tools/check.py --core-only`. CI uses the same entry point.

## Interpretation and boundaries

The separate [2026-10-15 targeted update](research/2026-10-15/README.md) records 30 sources and 12 changes across Jev 1.14, OpenAI Decisions contract/SDK differences, Cloudflare, Fastino and Upstage. It does not refresh the entire initial census or overwrite historical evidence. Recipes carry their own project-source dates. Public documentation and advertised prices are not evidence of live calls, billing or task quality.

Results apply to the recorded tasks, routes and versions. Probability, provider confidence and correctness are distinct. Missing context, explicit unknown, refusal and transport failure need distinct treatment. See [evaluation method](docs/method.md), [integration design](docs/integration.md), [maintenance](docs/maintenance.md) and [current state](docs/current-state.md).

Public content uses public sources or original synthetic tasks. Private chats, account information, credentials and real run records stay outside Git. Live collection sends selected task inputs to the chosen provider and retains raw responses locally; protect those records according to the sensitivity of their inputs. The experiment never changes external systems or personal memory.

Original code is under [SUL-1.0](LICENSE); original documentation, diagrams and synthetic cases are under [CC BY-NC-SA 4.0](LICENSE-DOCUMENTATION.md). Third-party rights remain separate. See [LICENSING.md](LICENSING.md). These are source-available terms, not an OSI open-source claim.
