# Test Report — NetPrep CCNA Practice Suite

Generated: 2026-12-20 14:16 UTC · Node v26.13.0 · Google Chrome 159.0.8154.108

**Overall: 198/206 checks passed** ❌

## Summary

| Layer | Suite | Passed | Status |
|---|---|---|---|
| Deployment / "backend" (HTTP) | deployed-site | 14/22 | ❌ 8 failing |
| Logic & data (Node) | exam-bank | 23/23 | ✅ pass |
| Logic & data (Node) | interview-logic | 15/15 | ✅ pass |
| Logic & data (Node) | lab-logic | 12/12 | ✅ pass |
| Logic & data (Node) | subnetting-logic | 12/12 | ✅ pass |
| Frontend UI (headless Chrome) | ui-exam | 45/45 | ✅ pass |
| Frontend UI (headless Chrome) | ui-index | 31/31 | ✅ pass |
| Frontend UI (headless Chrome) | ui-scenarios | 25/25 | ✅ pass |
| Frontend UI (headless Chrome) | ui-subnetting | 21/21 | ✅ pass |

## What "backend" means here

The site is **100% static** (3 HTML files, no server code, no database, no API). The only "backend" is the static host (Render). Backend testing therefore checks the host: status codes, content types, 404 behaviour, HTTPS, response time, link integrity and that the deployed bytes match the repository. See [API.md](API.md).

## How it was tested

- **Logic & data (Node):** the inline `<script>` of each page is extracted and executed headlessly. Includes a 50 000-case cross-check of the subnet calculator against an independent implementation, exhaustive check of every topic subset for the interview planner (4 095), scoring checks over every interview question, and integrity checks over every exam question.
- **Frontend UI (headless Chrome):** each page is loaded in real Chrome with a test harness injected; the tests click, type and press keys like a user and assert on the DOM. Includes full 25-question interview runs, all 17 subnetting generators answered correctly and wrongly, and complete practice-set and 100-question exam runs including pass/fail boundary scores and the timer auto-submit.
- **Deployment (HTTP):** `fetch` against the live URL.

## Not covered (be aware)

- **Microphone / voice input and spoken questions** need a real mic, speaker and a permission prompt, so they are manual-test only. The typed-answer path is fully tested.
- **Mobile / touch layouts** were checked visually on desktop only.
- **A real, uninterrupted 120-minute exam** was not waited out; the timer is tested by counting down and by forcing time-up.
- **Answer-scoring is keyword-based**, so tests prove it is consistent (model answers score ≥ 8, irrelevant answers ≤ 5) but not that it equals a human examiner.
- **Content accuracy:** question content was checked for structural integrity, not by an independent CCNA subject expert. Report any wrong answer as an issue.

## Detailed results

### deployed-site — 14/22

| # | Test | Result |
|---|---|---|
| 1 | GET / → 200 text/html | ✅ |
| 2 | GET / body is identical to local index.html (deployed = committed) | ❌ deployed 161631B ≠ local 161850B (host may be serving an older commit, or local changes are not pushed yet) |
| 3 | GET / contains page marker "NetPrep" and a <title> | ✅ |
| 4 | GET /index.html → 200 text/html | ✅ |
| 5 | GET /index.html body is identical to local index.html (deployed = committed) | ❌ deployed 161631B ≠ local 161850B (host may be serving an older commit, or local changes are not pushed yet) |
| 6 | GET /index.html contains page marker "NetPrep" and a <title> | ✅ |
| 7 | GET /subnetting.html → 200 text/html | ✅ |
| 8 | GET /subnetting.html body is identical to local subnetting.html (deployed = committed) | ❌ deployed 38572B ≠ local 38631B (host may be serving an older commit, or local changes are not pushed yet) |
| 9 | GET /subnetting.html contains page marker "Subnetting" and a <title> | ✅ |
| 10 | GET /ccna-exam.html → 200 text/html | ✅ |
| 11 | GET /ccna-exam.html body is identical to local ccna-exam.html (deployed = committed) | ❌ deployed 109382B ≠ local 109604B (host may be serving an older commit, or local changes are not pushed yet) |
| 12 | GET /ccna-exam.html contains page marker "CCNA" and a <title> | ✅ |
| 13 | GET /scenarios.html → 200 text/html | ❌ status 404 |
| 14 | GET /scenarios.html body is identical to local scenarios.html (deployed = committed) | ❌ deployed 10B ≠ local 52430B (host may be serving an older commit, or local changes are not pushed yet) |
| 15 | GET /scenarios.html contains page marker "Scenario Lab" and a <title> | ❌ marker/title missing |
| 16 | unknown path returns 404 (not a soft 200) | ✅ |
| 17 | HEAD request works | ✅ |
| 18 | served over HTTPS | ✅ |
| 19 | response time under 5 s for each page (warm) | ✅ |
| 20 | every relative link between pages resolves to a 200 | ❌ scenarios.html → 404 |
| 21 | no server API exists: /api, /api/questions return 404 (documented as static-only) | ✅ |
| 22 | only external dependency is Google Fonts (soft: falls back to system fonts); no external scripts/CSS/APIs | ✅ |

### exam-bank — 23/23

| # | Test | Result |
|---|---|---|
| 1 | 175 questions in total | ✅ |
| 2 | domain fund has 35 questions | ✅ |
| 3 | domain access has 35 questions | ✅ |
| 4 | domain conn has 42 questions | ✅ |
| 5 | domain svc has 21 questions | ✅ |
| 6 | domain sec has 28 questions | ✅ |
| 7 | domain auto has 14 questions | ✅ |
| 8 | every question has >=4 unique options | ✅ |
| 9 | k (number of correct) is valid and < options | ✅ |
| 10 | multi-answer questions say "Choose N" | ✅ |
| 11 | single-answer questions do not say "Choose two" | ✅ |
| 12 | every question has an explanation | ✅ |
| 13 | no duplicate question text | ✅ |
| 14 | no "all of the above" style options | ✅ |
| 15 | 7 sets x 25 cover all 175 questions exactly once | ✅ |
| 16 | real exam: 100 questions fit domain weights (20/20/25/10/15/10) | ✅ |
| 17 | domain weights sum to 100% | ✅ |
| 18 | revision notes exist for every domain | ✅ |
| 19 | flashcards: 51 cards, each with 3 fields | ✅ |
| 20 | match pools: each has >=6 pairs and unique left/right values | ✅ |
| 21 | order sequences have >=4 unique steps | ✅ |
| 22 | CLI tasks: regex answers compile; every task has an answer | ✅ |
| 23 | CLI tasks: plain answers are unique across tasks of the same prompt | ✅ |

### interview-logic — 15/15

| # | Test | Result |
|---|---|---|
| 1 | bank has 92 questions across 12 topics | ✅ |
| 2 | every question has >=3 concepts and a model answer | ✅ |
| 3 | all concept regexes compile | ✅ |
| 4 | model answers score >= 8/10 for at least 98% of questions | ✅ |
| 5 | irrelevant 20-word answer never scores above 5/10 | ✅ |
| 6 | very short answers are capped at 2/10 | ✅ |
| 7 | empty answer scores 0 | ✅ |
| 8 | pitfall (wrong statement) deducts 1 mark | ✅ |
| 9 | speech normaliser: "v lan", "o s p f", "d h c p" | ✅ |
| 10 | plan(): any selection of topics gives exactly 25 questions (all 4095 subsets) | ✅ |
| 11 | plan(): empty selection gives 0 questions (Start must be disabled) | ✅ |
| 12 | buildSession(): 25 unique questions, HR intro first, "why hire" last | ✅ |
| 13 | buildSession(): without HR topic, no HR questions asked | ✅ |
| 14 | company profiles detect style | ✅ |
| 15 | company placeholder is replaced in question text | ✅ |

### lab-logic — 12/12

| # | Test | Result |
|---|---|---|
| 1 | 9 worked-example types, 13 scenarios, 6 activity breaks | ✅ |
| 2 | every example has idea, formula, level, title and a demo that renders | ✅ |
| 3 | demo (seeded) output is deterministic | ✅ |
| 4 | 30,000 random sums across all generators: no exceptions, no NaN/undefined in text | ✅ |
| 5 | independent check: hosts / need / xfer / ospf / wild / subs / summ / v6 / same answers | ✅ |
| 6 | every example answer is accepted by the same normaliser the page uses (e.g. "/27" == "27") | ✅ |
| 7 | scenarios: 2 steps each, 4 distinct options, non-empty why/story/terminal output | ✅ |
| 8 | scenario titles are unique and the correct (first) option is never an exact duplicate of another | ✅ |
| 9 | activities: every item valid for its kind (answer index in range, options distinct) | ✅ |
| 10 | fact checks on well-known ports and subnet facts used in the activities | ✅ |
| 11 | subnetting scenario facts: /26 blocks of 64 (100 -> .64 net, 130 -> .128 net) | ✅ |
| 12 | index, subnetting and ccna-exam all link to scenarios.html; scenarios.html links back to all three | ✅ |

### subnetting-logic — 12/12

| # | Test | Result |
|---|---|---|
| 1 | 17 generator types exist | ✅ |
| 2 | level split: 6 basic, 5 easy-medium, 6 medium | ✅ |
| 3 | 20,000 sums per generator type: no exceptions, no NaN/undefined | ✅ |
| 4 | cross-check: sub() == independent binary implementation (50,000 random IP/CIDR) | ✅ |
| 5 | subnet24 & subnetWide answers verified by independent code (3,000 sums each) | ✅ |
| 6 | hostsNeed: CIDR is the smallest subnet that fits the host requirement (all 11 cases) | ✅ |
| 7 | subnetsNeed: borrowed bits satisfy 2^b >= S and are minimal | ✅ |
| 8 | vlsm: allocations are aligned, non-overlapping, largest-first and fit the /24 | ✅ |
| 9 | summary: summary route covers all and only the listed /24 networks | ✅ |
| 10 | nthSubnet: N-th subnet network = (N-1) x block size | ✅ |
| 11 | binary / decimal converters are exact (all 256 values) | ✅ |
| 12 | mask helpers: /0../32 masks round-trip | ✅ |

### ui-exam — 45/45

| # | Test | Result |
|---|---|---|
| 1 | dashboard: header stats, 4 tabs, Revise shown first | ✅ |
| 2 | tabs switch panels (revise / act / sets / exam) | ✅ |
| 3 | Revise: 6 domain sections with weights, 1st open, each has points/commands/traps | ✅ |
| 4 | Practice sets: 7 cards, none attempted yet | ✅ |
| 5 | Set 1 (practice mode): 25 questions, no timer, 6 domains | ✅ |
| 6 | instant mode: option click selects, Check shows green correct + explanation + palette green | ✅ |
| 7 | after checking, options are locked (clicking does nothing) | ✅ |
| 8 | wrong answer in instant mode: red option, green correct option, explanation | ✅ |
| 9 | Check without selecting anything does nothing | ✅ |
| 10 | Previous / Next / palette navigation and arrow keys | ✅ |
| 11 | Flag for review toggles and shows on the palette | ✅ |
| 12 | multi-answer question: can pick at most N options | ✅ |
| 13 | multi-answer scoring is all-or-nothing | ✅ |
| 14 | Set 1 answered 100% correct through the UI → 25/25, exam-ready, best saved | ✅ |
| 15 | result review: All=25 entries, Wrong=0, Unanswered=0 | ✅ |
| 16 | Set 1 answered 0% → 0/25 with review of all 25 mistakes and correct answers | ✅ |
| 17 | best score keeps the higher value (100 stays after a 0% retry) | ✅ |
| 18 | Practice mode OFF: no feedback during the set, palette shows "answered" | ✅ |
| 19 | unanswered + flagged questions are reported in the submit dialog | ✅ |
| 20 | domain drill from Revise: 10 questions of one domain, instant feedback | ✅ |
| 21 | Real exam: 100 questions drawn by domain weights, 2:00:00 timer, no feedback | ✅ |
| 22 | exam timer counts down (virtual 5 s) | ✅ |
| 23 | timer turns red in the last 10 minutes | ✅ |
| 24 | exam palette: jump to Q50, flag it, answered state, navigation | ✅ |
| 25 | exam boundary: exactly 75/100 correct → scaled 825 = PASS | ✅ |
| 26 | exam boundary: 74/100 correct → scaled 818 = NOT YET | ✅ |
| 27 | exam 100/100 → 1000; 0/100 → 300 | ✅ |
| 28 | exam result: domain table, flagged filter, history row, best score on dashboard | ✅ |
| 29 | exam: time up auto-submits with a notice | ✅ |
| 30 | exam: Retry gives a fresh 100-question paper | ✅ |
| 31 | exam: options are shuffled (correct answer not always option A) | ✅ |
| 32 | Flashcards: 51 cards, flip on click, Known/Again, domain filter | ✅ |
| 33 | Flashcards: finishing the deck shows completion and restart works | ✅ |
| 34 | Match pairs: all 7 pools produce 6 unique pairs that can be solved | ✅ |
| 35 | Match pairs: a wrong pair is rejected, counted as a try, and not locked | ✅ |
| 36 | Match pairs: clicking a right item with no left item selected does nothing | ✅ |
| 37 | Order: Check is disabled until all steps chosen; correct order passes for all 7 sequences | ✅ |
| 38 | Order: reversed order fails and shows the correct sequence | ✅ |
| 39 | Order: clicking a chosen step removes it; Reset and Next sequence work | ✅ |
| 40 | CLI lab: 33 tasks; each accepted answer matches, case/space-insensitive; garbage never matches | ✅ |
| 41 | CLI lab: abbreviations accepted (conf t, sh ip int br, int g0/1, wr) | ✅ |
| 42 | CLI lab UI: correct answer → green box; Enter advances; wrong → red with expected command | ✅ |
| 43 | CLI lab UI: skip, show answer, and complete all 33 tasks | ✅ |
| 44 | navigation links point to existing pages | ✅ |
| 45 | no uncaught JavaScript errors during the run | ✅ |

### ui-index — 31/31

| # | Test | Result |
|---|---|---|
| 1 | home visible; interview & result hidden | ✅ |
| 2 | 3 interviewer dolls are rendered (home, interview, result) | ✅ |
| 3 | doll bubble greets on the home page | ✅ |
| 4 | 12 topic cards, default selection of 8 | ✅ |
| 5 | default mix totals exactly 25 questions | ✅ |
| 6 | start button reads "Start 25-question interview" | ✅ |
| 7 | toggling a topic card updates selection and mix | ✅ |
| 8 | Clear disables Start; Select all gives 12 topics and 25 questions | ✅ |
| 9 | Basics pack selects 5 topics | ✅ |
| 10 | single small topic is topped up to 25 and a note explains it | ✅ |
| 11 | tabs: "Choose topics" shows the grid, "Auto from JD" shows the textarea | ✅ |
| 12 | JD + company (Airtel, NOC role): detects telecom style, keywords, routing-heavy plan | ✅ |
| 13 | JD for a security company (Palo Alto) makes Security the biggest topic | ✅ |
| 14 | building with an empty JD still works (company/role only) | ✅ |
| 15 | Start interview: switches to interview screen with 25 progress segments | ✅ |
| 16 | session starts with the HR intro question | ✅ |
| 17 | doll types the question into its speech bubble | ✅ |
| 18 | company name appears on the doll badge | ✅ |
| 19 | empty submit is blocked with a message | ✅ |
| 20 | short answer → feedback panel with low score, red chips, model answer | ✅ |
| 21 | Retry returns to the same question with an empty answer box | ✅ |
| 22 | full run: answer all 25 questions with model answers → result screen | ✅ |
| 23 | result: ring shows points, grade shows percentage, 25 review entries | ✅ |
| 24 | best score is stored and shown in the header pill | ✅ |
| 25 | "New interview" returns to the home screen | ✅ |
| 26 | skip flow: 3 skips score 0 and are listed | ✅ |
| 27 | "End interview" needs a second click, then shows the result for answered questions | ✅ |
| 28 | "Practice weak topics" starts a new interview limited to the weak topics | ✅ |
| 29 | ending with no answers goes back home | ✅ |
| 30 | mic button without speech support shows a typed fallback hint (no crash) | ✅ |
| 31 | no uncaught JavaScript errors during the run | ✅ |

### ui-scenarios — 25/25

| # | Test | Result |
|---|---|---|
| 1 | page loads: examples tab first, scenarios hidden, nav links to the other 3 pages | ✅ |
| 2 | 9 worked-example cards; first one is open; each has formula, solved example and a your-turn sum | ✅ |
| 3 | level filter shows only matching cards and "All" restores 9 | ✅ |
| 4 | every example type: correct answers are accepted (30 sums each) and counted as solved | ✅ |
| 5 | wrong answers are rejected and show the correct answer | ✅ |
| 6 | answer formats: "27" = "/27", spaces ignored, decimals within 0.05, case-insensitive yes/no | ✅ |
| 7 | empty check shows a prompt and is not counted | ✅ |
| 8 | Show solution reveals steps and counts as an attempt; Enter key checks | ✅ |
| 9 | tabs: Practical scenarios shows intro and Start button | ✅ |
| 10 | start with breaks: queue has 13 scenarios + 6 activity breaks, break after every 2nd scenario | ✅ |
| 11 | scenario screen: story, dark terminal output, 4 shuffled options, question 1/2 | ✅ |
| 12 | wrong choice: red on picked, green on right answer, explanation, options locked | ✅ |
| 13 | clicking again after answering does nothing (no double count) | ✅ |
| 14 | correct choice then Next moves to question 2, then to scenario 2 | ✅ |
| 15 | after scenario 2 an activity break appears (Odd one out) | ✅ |
| 16 | finish the whole run: first 4 asks done by hand; then all correct → 26/26 and activities all correct | ✅ |
| 17 | result: scenario score is out of 26 (one early miss) with activity score and review of the miss | ✅ |
| 18 | best score saved (96%) and shown in header pill; history recorded | ✅ |
| 19 | Try again restarts from scenario 1 with fresh option order | ✅ |
| 20 | all-wrong run: 0/26, every ask appears in the review list, best score stays 96% | ✅ |
| 21 | without breaks: queue is only the 13 scenarios (26 questions) | ✅ |
| 22 | "type" activity: empty submit ignored, wrong then right input handled; Enter key works | ✅ |
| 23 | "line" activity: clicking the wrong line shows the bug line in green | ✅ |
| 24 | "fixed" (OSI layer) and "tf" activities score correctly in both directions | ✅ |
| 25 | no uncaught JavaScript errors during the run | ✅ |

### ui-subnetting — 21/21

| # | Test | Result |
|---|---|---|
| 1 | learn tab visible first; practice hidden | ✅ |
| 2 | binary toggles: click 128 and 1 → 129 | ✅ |
| 3 | typing a decimal sets the right bits (192 → 11000000, 255, 0) | ✅ |
| 4 | decimal input is clamped to 0–255 | ✅ |
| 5 | CIDR slider /8–/30: mask, host bits, usable hosts, block size are right for every value | ✅ |
| 6 | practice tab opens and shows the first sum | ✅ |
| 7 | level buttons filter sum types (6 / 5 / 6 / all 17) | ✅ |
| 8 | every one of the 17 sum types: correct answers are accepted (10 sums each, all fields green) | ✅ |
| 9 | score counters: attempted/correct/streak updated correctly | ✅ |
| 10 | wrong answers are rejected, show the correct answer, and reset the streak | ✅ |
| 11 | partially correct answer: only the right fields turn green | ✅ |
| 12 | answer formats: "/27" or "27", spaces in IPs, binary without leading zeros | ✅ |
| 13 | choice fields (class, same subnet, type) are selects with a placeholder | ✅ |
| 14 | empty check shows a prompt and does NOT count as an attempt | ✅ |
| 15 | Hint reveals a hint box | ✅ |
| 16 | Show solution counts as an attempt (streak reset), reveals Next | ✅ |
| 17 | Next sum gives a fresh question and hides the old solution | ✅ |
| 18 | keyboard: Enter checks, Enter again moves to next sum | ✅ |
| 19 | lifetime "Solved" counter is persisted in localStorage | ✅ |
| 20 | 1,000 random sums of the Mixed level generate without problems and are solvable by their own answers | ✅ |
| 21 | no uncaught JavaScript errors during the run | ✅ |
