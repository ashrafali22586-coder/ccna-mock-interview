# Test Report — NetPrep CCNA Practice Suite

Generated: 2026-12-28 15:26 UTC · Node v26.13.0 · Google Chrome 159.0.8154.113

**Overall: 443/455 checks passed** ❌

## Summary

| Layer | Suite | Passed | Status |
|---|---|---|---|
| Deployment / "backend" (HTTP) | deployed-site | 16/28 | ❌ 12 failing |
| Logic & data (Node) | exam-bank | 23/23 | ✅ pass |
| Logic & data (Node) | interview-logic | 19/19 | ✅ pass |
| Logic & data (Node) | lab-logic | 13/13 | ✅ pass |
| Logic & data (Node) | subnetting-logic | 12/12 | ✅ pass |
| Logic & data (Node) | terminal-engine | 104/104 | ✅ pass |
| Frontend UI (headless Chrome) | ui-exam | 55/55 | ✅ pass |
| Frontend UI (headless Chrome) | ui-flashcards-dark | 21/21 | ✅ pass |
| Frontend UI (headless Chrome) | ui-flashcards | 21/21 | ✅ pass |
| Frontend UI (headless Chrome) | ui-index | 41/41 | ✅ pass |
| Frontend UI (headless Chrome) | ui-notes-html-dark | 14/14 | ✅ pass |
| Frontend UI (headless Chrome) | ui-notes-html | 14/14 | ✅ pass |
| Frontend UI (headless Chrome) | ui-scenarios | 26/26 | ✅ pass |
| Frontend UI (headless Chrome) | ui-subnetting | 22/22 | ✅ pass |
| Frontend UI (headless Chrome) | ui-terminal | 42/42 | ✅ pass |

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

### deployed-site — 16/28

| # | Test | Result |
|---|---|---|
| 1 | GET / → 200 text/html | ✅ |
| 2 | GET / body is identical to local index.html (deployed = committed) | ❌ deployed 162881B ≠ local 162750B (host may be serving an older commit, or local changes are not pushed yet) |
| 3 | GET / contains page marker "NetPrep" and a <title> | ✅ |
| 4 | GET /index.html → 200 text/html | ✅ |
| 5 | GET /index.html body is identical to local index.html (deployed = committed) | ❌ deployed 162881B ≠ local 162750B (host may be serving an older commit, or local changes are not pushed yet) |
| 6 | GET /index.html contains page marker "NetPrep" and a <title> | ✅ |
| 7 | GET /notes.html → 200 text/html | ❌ status 404 |
| 8 | GET /notes.html body is identical to local notes.html (deployed = committed) | ❌ deployed 10B ≠ local 294801B (host may be serving an older commit, or local changes are not pushed yet) |
| 9 | GET /notes.html contains page marker "Notes" and a <title> | ❌ marker/title missing |
| 10 | GET /flashcards.html → 200 text/html | ❌ status 404 |
| 11 | GET /flashcards.html body is identical to local flashcards.html (deployed = committed) | ❌ deployed 10B ≠ local 281293B (host may be serving an older commit, or local changes are not pushed yet) |
| 12 | GET /flashcards.html contains page marker "Flashcards" and a <title> | ❌ marker/title missing |
| 13 | GET /ccna-exam.html → 200 text/html | ✅ |
| 14 | GET /ccna-exam.html body is identical to local ccna-exam.html (deployed = committed) | ❌ deployed 123079B ≠ local 123086B (host may be serving an older commit, or local changes are not pushed yet) |
| 15 | GET /ccna-exam.html contains page marker "CCNA" and a <title> | ✅ |
| 16 | GET /scenarios.html → 200 text/html | ✅ |
| 17 | GET /scenarios.html body is identical to local scenarios.html (deployed = committed) | ❌ deployed 53346B ≠ local 85009B (host may be serving an older commit, or local changes are not pushed yet) |
| 18 | GET /scenarios.html contains page marker "Scenario Lab" and a <title> | ✅ |
| 19 | GET /terminal-lab.html → 200 text/html | ✅ |
| 20 | GET /terminal-lab.html body is identical to local terminal-lab.html (deployed = committed) | ❌ deployed 85584B ≠ local 85568B (host may be serving an older commit, or local changes are not pushed yet) |
| 21 | GET /terminal-lab.html contains page marker "Terminal Lab" and a <title> | ✅ |
| 22 | unknown path returns 404 (not a soft 200) | ✅ |
| 23 | HEAD request works | ✅ |
| 24 | served over HTTPS | ✅ |
| 25 | response time under 5 s for each page (warm) | ✅ |
| 26 | every relative link between pages resolves to a 200 | ❌ notes.html → 404 |
| 27 | no server API exists: /api, /api/questions return 404 (documented as static-only) | ✅ |
| 28 | only external dependency is Google Fonts (soft: falls back to system fonts); no external scripts/CSS/APIs | ✅ |

### exam-bank — 23/23

| # | Test | Result |
|---|---|---|
| 1 | 191 questions in total | ✅ |
| 2 | domain fund has 35 questions | ✅ |
| 3 | domain access has 35 questions | ✅ |
| 4 | domain conn has 42 questions | ✅ |
| 5 | domain svc has 21 questions | ✅ |
| 6 | domain sec has 28 questions | ✅ |
| 7 | domain auto has 30 questions | ✅ |
| 8 | every question has >=4 unique options | ✅ |
| 9 | k (number of correct) is valid and < options | ✅ |
| 10 | multi-answer questions say "Choose N" | ✅ |
| 11 | single-answer questions do not say "Choose two" | ✅ |
| 12 | every question has an explanation | ✅ |
| 13 | no duplicate question text | ✅ |
| 14 | no "all of the above" style options | ✅ |
| 15 | every domain has enough questions for 7 fresh sets per user (pool >= 7 x per-set count) | ✅ |
| 16 | real exam: 100 questions fit domain weights (20/20/25/10/15/10) | ✅ |
| 17 | domain weights sum to 100% | ✅ |
| 18 | revision notes exist for every domain | ✅ |
| 19 | flashcards: 51 cards, each with 3 fields | ✅ |
| 20 | match pools: each has >=6 pairs and unique left/right values | ✅ |
| 21 | order sequences have >=4 unique steps | ✅ |
| 22 | CLI tasks: regex answers compile; every task has an answer | ✅ |
| 23 | CLI tasks: plain answers are unique across tasks of the same prompt | ✅ |

### interview-logic — 19/19

| # | Test | Result |
|---|---|---|
| 1 | bank: 92 networking Qs in 12 topics + 16 skill packs x 12 + 2 generic HR | ✅ |
| 2 | every question has >=3 concepts and a model answer | ✅ |
| 3 | all concept regexes compile | ✅ |
| 4 | model answers score >= 8/10 for at least 98% of questions | ✅ |
| 5 | irrelevant 20-word answer never scores above 5/10 | ✅ |
| 6 | very short answers are capped at 2/10 | ✅ |
| 7 | empty answer scores 0 | ✅ |
| 8 | pitfall (wrong statement) deducts 1 mark | ✅ |
| 9 | speech normaliser: "v lan", "o s p f", "d h c p" | ✅ |
| 10 | plan(): any selection of topics gives exactly 25 questions (all 4095 subsets) | ✅ |
| 11 | plan(): any mix of networking + skill topics (6000 random subsets) never exceeds capacity and always fills 25 when enough questions exist | ✅ |
| 12 | skill-only interview: only the chosen skills + HR are asked, and no networking-specific HR question | ✅ |
| 13 | network-only interview never asks the generic (skill-flavoured) HR questions | ✅ |
| 14 | skill detection from resume / JD / typed text finds the right topics | ✅ |
| 15 | plan(): empty selection gives 0 questions (Start must be disabled) | ✅ |
| 16 | buildSession(): 25 unique questions, HR intro first, "why hire" last | ✅ |
| 17 | buildSession(): without HR topic, no HR questions asked | ✅ |
| 18 | company profiles detect style | ✅ |
| 19 | company placeholder is replaced in question text | ✅ |

### lab-logic — 13/13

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
| 12 | index and ccna-exam link to scenarios.html; scenarios.html links back to index, ccna-exam and terminal-lab | ✅ |
| 13 | old subnetting.html is only a redirect stub to scenarios.html#subnetting; no page links to it any more | ✅ |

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

### terminal-engine — 104/104

| # | Test | Result |
|---|---|---|
| 1 | 18 scenarios in 3 levels, unique ids, every one has story, topology, checks, 2 hints and a solution | ✅ |
| 2 | [hostname] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 3 | [hostname] the written solution passes ALL 4 checks with no error line | ✅ |
| 4 | [hostname] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 5 | [lines] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 6 | [lines] the written solution passes ALL 3 checks with no error line | ✅ |
| 7 | [lines] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 8 | [svi] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 9 | [svi] the written solution passes ALL 3 checks with no error line | ✅ |
| 10 | [svi] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 11 | [vlans] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 12 | [vlans] the written solution passes ALL 3 checks with no error line | ✅ |
| 13 | [vlans] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 14 | [access] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 15 | [access] the written solution passes ALL 3 checks with no error line | ✅ |
| 16 | [access] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 17 | [router-ip] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 18 | [router-ip] the written solution passes ALL 3 checks with no error line | ✅ |
| 19 | [router-ip] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 20 | [save] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 21 | [save] the written solution passes ALL 2 checks with no error line | ✅ |
| 22 | [save] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 23 | [trunk] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 24 | [trunk] the written solution passes ALL 3 checks with no error line | ✅ |
| 25 | [trunk] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 26 | [portsec] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 27 | [portsec] the written solution passes ALL 5 checks with no error line | ✅ |
| 28 | [portsec] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 29 | [static] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 30 | [static] the written solution passes ALL 2 checks with no error line | ✅ |
| 31 | [static] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 32 | [ssh] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 33 | [ssh] the written solution passes ALL 5 checks with no error line | ✅ |
| 34 | [ssh] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 35 | [dhcp] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 36 | [dhcp] the written solution passes ALL 4 checks with no error line | ✅ |
| 37 | [dhcp] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 38 | [roas] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 39 | [roas] the written solution passes ALL 3 checks with no error line | ✅ |
| 40 | [roas] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 41 | [acl-std] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 42 | [acl-std] the written solution passes ALL 3 checks with no error line | ✅ |
| 43 | [acl-std] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 44 | [acl-ext] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 45 | [acl-ext] the written solution passes ALL 3 checks with no error line | ✅ |
| 46 | [acl-ext] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 47 | [ospf] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 48 | [ospf] the written solution passes ALL 4 checks with no error line | ✅ |
| 49 | [ospf] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 50 | [fix-sw] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 51 | [fix-sw] the written solution passes ALL 4 checks with no error line | ✅ |
| 52 | [fix-sw] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 53 | [fix-rt] fresh device fails at least one check (tests are not vacuous) | ✅ |
| 54 | [fix-rt] the written solution passes ALL 3 checks with no error line | ✅ |
| 55 | [fix-rt] a wrong answer is detected: skipping the last config line fails a check | ✅ |
| 56 | prompt changes with the mode: > # (config)# (config-if)# (config-line)# (config-vlan)# (config-router)# (dhcp-config)# (config-std-nacl)# | ✅ |
| 57 | hostname change updates the prompt | ✅ |
| 58 | exit/end: exit goes one level up, end jumps to #; Ctrl-Z style "end" works from deep modes | ✅ |
| 59 | "do" runs privileged commands from config mode without leaving the mode | ✅ |
| 60 | abbreviations work: conf t, int fa0/1, sh ip int br, sw mo acc, no sh | ✅ |
| 61 | interface name forms: fa0/1, fastethernet0/1, Fa 0/1 style, gi0/1, g0/1, vlan 10, vlan10, lo0 | ✅ |
| 62 | invalid command: caret under the first bad token + "% Invalid input detected" | ✅ |
| 63 | incomplete command: "hostname", "ip route 10.0.0.0" and "show ip" say % Incomplete command. | ✅ |
| 64 | ambiguous command is reported (e.g. "s" + "c" collisions in config-if) | ✅ |
| 65 | commands from the wrong mode are rejected: show run in user mode, conf t in user mode, ip address in config mode | ✅ |
| 66 | "no" prefix: no shutdown, no ip domain-lookup, no vlan, no ip route | ✅ |
| 67 | blank line does nothing; unknown "no" target is invalid | ✅ |
| 68 | "?" lists next keywords; "sh?" lists completions; "ip ?" shows route/ssh/dhcp | ✅ |
| 69 | Tab completes unique prefixes and common prefixes | ✅ |
| 70 | switchport access vlan auto-creates a missing VLAN with a message (like real IOS) | ✅ |
| 71 | interface range: fa0/1 - 4, fa0/1-4, "fa0/1 , fa0/3" and out-of-range rejected | ✅ |
| 72 | trunk allowed vlan: set, add, remove, all, none and compressed ranges in running-config | ✅ |
| 73 | port-security needs access/trunk mode first: "Command rejected … dynamic port" | ✅ |
| 74 | physical switch port refuses "ip address" (L2 port) but SVI accepts it | ✅ |
| 75 | router port refuses switchport commands | ✅ |
| 76 | show vlan brief lists VLANs with their ports; trunk ports are not listed under access VLANs | ✅ |
| 77 | show interfaces trunk prints mode, native VLAN and allowed list | ✅ |
| 78 | router interfaces start administratively down; no shutdown brings them up/up and prints %LINK / %LINEPROTO | ✅ |
| 79 | ip address validation: bad mask, network/broadcast address ("Bad mask /24 for address …"), garbage | ✅ |
| 80 | /30 and /31 and /32 style masks are accepted for host addresses | ✅ |
| 81 | show ip interface brief reflects IP, method and status; Vlan1 is administratively down by default | ✅ |
| 82 | an uncabled switch port shows down/down; a cabled port up/up; shutdown makes it administratively down | ✅ |
| 83 | SVI comes up only when its VLAN exists and has an up port | ✅ |
| 84 | subinterfaces: created only on routers with an existing parent; encapsulation only on subinterfaces | ✅ |
| 85 | enable secret is stored hashed in running-config; enable password shows plain until service password-encryption | ✅ |
| 86 | login before password prints the real IOS warning; with a password it does not | ✅ |
| 87 | line vty ranges: 0 4 and 5 15 are separate blocks; invalid range rejected | ✅ |
| 88 | banner motd: one-line form and multi-line form with delimiter | ✅ |
| 89 | crypto key generate rsa needs a domain name; asks for modulus bits; SSH v2 needs >= 768 bits | ✅ |
| 90 | usernames: secret is hashed, password plain; "no username" removes it | ✅ |
| 91 | static routes appear in show ip route only when the next hop is reachable; default route sets the gateway of last resort | ✅ |
| 92 | ip route validation: bad mask / next hop rejected; "no ip route" removes it | ✅ |
| 93 | ping: replies for own interface IP and for scenario hosts that are routable; times out otherwise | ✅ |
| 94 | DHCP: excluded-address (one and two arguments), pool sub-mode, show ip dhcp pool | ✅ |
| 95 | ACLs: named standard/extended, numbered, rule normalisation (eq www = eq 80), sequence numbers, show access-lists | ✅ |
| 96 | ACL errors: rule must start with permit/deny; extended rule needs a protocol; bad ACL number | ✅ |
| 97 | ip access-group on an interface (in/out) shows in running-config | ✅ |
| 98 | OSPF: router-id, network statements (wildcard validated), passive-interface, show ip protocols | ✅ |
| 99 | startup-config: not present until saved; write memory / copy run start (with filename prompt) save it; later changes make it differ | ✅ |
| 100 | output filters: \| include, \| exclude, \| begin, \| section work on show run | ✅ |
| 101 | show running-config interface fa0/1 prints only that interface block | ✅ |
| 102 | running-config shows non-default values only and ends with "end" | ✅ |
| 103 | pending prompts: Ctrl-C style cancel is handled by the UI (engine keeps a pending prompt object), blank answers use defaults | ✅ |
| 104 | engine robustness: 3000 random garbage/command-fragment lines never throw | ✅ |

### ui-exam — 55/55

| # | Test | Result |
|---|---|---|
| 1 | login screen blocks the page until you sign in; bad PIN / name rejected | ✅ |
| 2 | dashboard: header stats, 4 tabs, Revise shown first | ✅ |
| 3 | tabs switch panels (revise / act / sets / exam) | ✅ |
| 4 | Revise: 6 domain sections with weights, 1st open, each has points/commands/traps | ✅ |
| 5 | Practice sets: 7 cards, none attempted yet | ✅ |
| 6 | Set 1 (practice mode): 25 questions, no timer, 6 domains | ✅ |
| 7 | instant mode: option click selects, Check shows green correct + explanation + palette green | ✅ |
| 8 | after checking, options are locked (clicking does nothing) | ✅ |
| 9 | wrong answer in instant mode: red option, green correct option, explanation | ✅ |
| 10 | Check without selecting anything does nothing | ✅ |
| 11 | Previous / Next / palette navigation and arrow keys | ✅ |
| 12 | Flag for review toggles and shows on the palette | ✅ |
| 13 | multi-answer question: can pick at most N options | ✅ |
| 14 | multi-answer scoring is all-or-nothing | ✅ |
| 15 | Set 1 answered 100% correct through the UI → 25/25, exam-ready, best saved | ✅ |
| 16 | result review: All=25 entries, Wrong=0, Unanswered=0 | ✅ |
| 17 | Set 1 answered 0% → 0/25 with review of all 25 mistakes and correct answers | ✅ |
| 18 | best score keeps the higher value (100 stays after a 0% retry) | ✅ |
| 19 | Practice mode OFF: no feedback during the set, palette shows "answered" | ✅ |
| 20 | unanswered + flagged questions are reported in the submit dialog | ✅ |
| 21 | domain drill from Revise: 10 questions of one domain, instant feedback | ✅ |
| 22 | Real exam: 100 questions drawn by domain weights, 2:00:00 timer, no feedback | ✅ |
| 23 | exam timer counts down (virtual 5 s) | ✅ |
| 24 | timer turns red in the last 10 minutes | ✅ |
| 25 | exam palette: jump to Q50, flag it, answered state, navigation | ✅ |
| 26 | exam boundary: exactly 75/100 correct → scaled 825 = PASS | ✅ |
| 27 | exam boundary: 74/100 correct → scaled 818 = NOT YET | ✅ |
| 28 | exam 100/100 → 1000; 0/100 → 300 | ✅ |
| 29 | exam result: domain table, flagged filter, history row, best score on dashboard | ✅ |
| 30 | exam: time up auto-submits with a notice | ✅ |
| 31 | exam: Retry gives a fresh 100-question paper | ✅ |
| 32 | exam: options are shuffled (correct answer not always option A) | ✅ |
| 33 | Flashcards: 51 cards, flip on click, Known/Again, domain filter | ✅ |
| 34 | Flashcards: finishing the deck shows completion and restart works | ✅ |
| 35 | Match pairs: all 7 pools produce 6 unique pairs that can be solved | ✅ |
| 36 | Match pairs: a wrong pair is rejected, counted as a try, and not locked | ✅ |
| 37 | Match pairs: clicking a right item with no left item selected does nothing | ✅ |
| 38 | Order: Check is disabled until all steps chosen; correct order passes for all 7 sequences | ✅ |
| 39 | Order: reversed order fails and shows the correct sequence | ✅ |
| 40 | Order: clicking a chosen step removes it; Reset and Next sequence work | ✅ |
| 41 | CLI lab: 33 tasks; each accepted answer matches, case/space-insensitive; garbage never matches | ✅ |
| 42 | CLI lab: abbreviations accepted (conf t, sh ip int br, int g0/1, wr) | ✅ |
| 43 | CLI lab UI: correct answer → green box; Enter advances; wrong → red with expected command | ✅ |
| 44 | CLI lab UI: skip, show answer, and complete all 33 tasks | ✅ |
| 45 | navigation links point to existing pages | ✅ |
| 46 | per-login mixes: attempt 1 all new; attempts 2 and 3 have exactly 5-6 old questions, rest new; 25 unique per set | ✅ |
| 47 | wrong answers are brought back first as the old questions | ✅ |
| 48 | two different logins get different sets (not the same 25) | ✅ |
| 49 | progress is per user: best score of asha is not visible to ravi | ✅ |
| 50 | wrong PIN for an existing user is refused; right PIN logs in; names are case-insensitive | ✅ |
| 51 | login survives reload state: ccnaCur stored; logout clears it and shows login | ✅ |
| 52 | exam prefers unseen questions: 100 unique questions | ✅ |
| 53 | after all questions are seen the picker still fills 25 unique (oldest first, no crash) | ✅ |
| 54 | top menu bar lists all 6 tools (Mock Interview first) and marks this page as current | ✅ |
| 55 | no uncaught JavaScript errors during the run | ✅ |

### ui-flashcards-dark — 21/21

| # | Test | Result |
|---|---|---|
| 1 | deck loads: 861 cards with unique ids, non-empty question and answer, valid kinds | ✅ |
| 2 | card kinds per 123 topics: 123 definition, 123 keywords, 246 interview, 123 how, 123 types, 123 quick-fact | ✅ |
| 3 | first screen: "Card 1 / 861", front side shows the question | ✅ |
| 4 | turn shuffle off: cards come in source order | ✅ |
| 5 | tap flips the card and tapping again flips it back | ✅ |
| 6 | Space key flips; arrow keys move | ✅ |
| 7 | "I knew it" saves progress, moves on; "Again" un-saves it | ✅ |
| 8 | keyboard K marks known, A marks again | ✅ |
| 9 | kind filter: interview only = 246 cards, all interview | ✅ |
| 10 | kind filter: definition + keywords = 246 cards | ✅ |
| 11 | unit filter: each of the 12 units gives only its own cards and the counts add up to 861 | ✅ |
| 12 | "Unknown only" hides cards already known | ✅ |
| 13 | shuffle on gives a different order but the same cards | ✅ |
| 14 | finishing a small deck shows the completion message | ✅ |
| 15 | empty deck (everything known) shows a friendly message | ✅ |
| 16 | reset progress clears known cards | ✅ |
| 17 | answers render lists and keyword chips on the back of cards | ✅ |
| 18 | front and back of EVERY one of the 861 cards are readable (WCAG contrast) | ✅ |
| 19 | flashcard controls and header are readable | ✅ |
| 20 | colour scheme under test is really applied (page is dark in the dark run, light in the light run) | ✅ |
| 21 | no uncaught JavaScript errors during the run | ✅ |

### ui-flashcards — 21/21

| # | Test | Result |
|---|---|---|
| 1 | deck loads: 861 cards with unique ids, non-empty question and answer, valid kinds | ✅ |
| 2 | card kinds per 123 topics: 123 definition, 123 keywords, 246 interview, 123 how, 123 types, 123 quick-fact | ✅ |
| 3 | first screen: "Card 1 / 861", front side shows the question | ✅ |
| 4 | turn shuffle off: cards come in source order | ✅ |
| 5 | tap flips the card and tapping again flips it back | ✅ |
| 6 | Space key flips; arrow keys move | ✅ |
| 7 | "I knew it" saves progress, moves on; "Again" un-saves it | ✅ |
| 8 | keyboard K marks known, A marks again | ✅ |
| 9 | kind filter: interview only = 246 cards, all interview | ✅ |
| 10 | kind filter: definition + keywords = 246 cards | ✅ |
| 11 | unit filter: each of the 12 units gives only its own cards and the counts add up to 861 | ✅ |
| 12 | "Unknown only" hides cards already known | ✅ |
| 13 | shuffle on gives a different order but the same cards | ✅ |
| 14 | finishing a small deck shows the completion message | ✅ |
| 15 | empty deck (everything known) shows a friendly message | ✅ |
| 16 | reset progress clears known cards | ✅ |
| 17 | answers render lists and keyword chips on the back of cards | ✅ |
| 18 | front and back of EVERY one of the 861 cards are readable (WCAG contrast) | ✅ |
| 19 | flashcard controls and header are readable | ✅ |
| 20 | colour scheme under test is really applied (page is dark in the dark run, light in the light run) | ✅ |
| 21 | no uncaught JavaScript errors during the run | ✅ |

### ui-index — 41/41

| # | Test | Result |
|---|---|---|
| 1 | home visible; interview & result hidden | ✅ |
| 2 | 3 interviewer dolls are rendered (home, interview, result) | ✅ |
| 3 | doll bubble greets on the home page | ✅ |
| 4 | 28 topic cards (12 networking + 16 tech skills), default selection of 8 networking topics | ✅ |
| 5 | default mix totals exactly 25 questions | ✅ |
| 6 | start button reads "Start 25-question interview" | ✅ |
| 7 | toggling a topic card updates selection and mix | ✅ |
| 8 | Clear disables Start; Select all gives all 28 topics and 25 questions | ✅ |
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
| 31 | 4 input modes: JD, resume, type skills, choose topics – only the active pane is visible | ✅ |
| 32 | typing skills "Python, SQL, AWS" selects those 3 topics + HR and builds a skill-only mix | ✅ |
| 33 | unknown skill in the list is reported honestly (no question bank yet) | ✅ |
| 34 | empty / unrecognised skills selects nothing and explains | ✅ |
| 35 | resume text → skills detected by frequency, networking topics not forced in | ✅ |
| 36 | too-short resume is rejected with a message | ✅ |
| 37 | non-network JD (Python/SQL/AWS) builds a skill interview, a network JD still builds a network one | ✅ |
| 38 | skill-only interview starts, asks only chosen skills, and the doll shows the topic name | ✅ |
| 39 | voice engine selector: Whisper Base / Small / Browser, saved choice | ✅ |
| 40 | top menu bar lists all 6 tools (Mock Interview first) and marks this page as current | ✅ |
| 41 | no uncaught JavaScript errors during the run | ✅ |

### ui-notes-html-dark — 14/14

| # | Test | Result |
|---|---|---|
| 1 | 123 topic cards in 12 unit sections with 12 nav pills | ✅ |
| 2 | every card has Definition, Example, How it works, Types, 5+ keyword chips and exactly 2 interview questions | ✅ |
| 3 | interview answers are hidden until clicked (details closed by default) and non-empty | ✅ |
| 4 | search "ospf" shows only matching topics and hides empty unit sections | ✅ |
| 5 | search with no match shows the empty message | ✅ |
| 6 | clearing the search restores all 123 topics | ✅ |
| 7 | clicking a keyword chip searches for that keyword | ✅ |
| 8 | Show all answers opens all 246 answers; second click closes them | ✅ |
| 9 | studied tick is saved and counted; unticking removes it | ✅ |
| 10 | topic numbers run 1..123 in order and titles are unique | ✅ |
| 11 | every piece of text is readable (WCAG contrast >= 4.5, large text >= 3) against its own background | ✅ |
| 12 | text stays readable when answers are opened and a keyword search is active | ✅ |
| 13 | colour scheme under test is really applied (page is dark in the dark run, light in the light run) | ✅ |
| 14 | no uncaught JavaScript errors during the run | ✅ |

### ui-notes-html — 14/14

| # | Test | Result |
|---|---|---|
| 1 | 123 topic cards in 12 unit sections with 12 nav pills | ✅ |
| 2 | every card has Definition, Example, How it works, Types, 5+ keyword chips and exactly 2 interview questions | ✅ |
| 3 | interview answers are hidden until clicked (details closed by default) and non-empty | ✅ |
| 4 | search "ospf" shows only matching topics and hides empty unit sections | ✅ |
| 5 | search with no match shows the empty message | ✅ |
| 6 | clearing the search restores all 123 topics | ✅ |
| 7 | clicking a keyword chip searches for that keyword | ✅ |
| 8 | Show all answers opens all 246 answers; second click closes them | ✅ |
| 9 | studied tick is saved and counted; unticking removes it | ✅ |
| 10 | topic numbers run 1..123 in order and titles are unique | ✅ |
| 11 | every piece of text is readable (WCAG contrast >= 4.5, large text >= 3) against its own background | ✅ |
| 12 | text stays readable when answers are opened and a keyword search is active | ✅ |
| 13 | colour scheme under test is really applied (page is dark in the dark run, light in the light run) | ✅ |
| 14 | no uncaught JavaScript errors during the run | ✅ |

### ui-scenarios — 26/26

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
| 25 | top menu bar lists all 6 tools (Mock Interview first) and marks this page as current | ✅ |
| 26 | no uncaught JavaScript errors during the run | ✅ |

### ui-subnetting — 22/22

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
| 21 | top menu bar lists all 6 tools (Mock Interview first) and marks this page as current | ✅ |
| 22 | no uncaught JavaScript errors during the run | ✅ |

### ui-terminal — 42/42

| # | Test | Result |
|---|---|---|
| 1 | page loads: 18 scenario chips in 3 level groups, first scenario shown, 4 requirements unchecked | ✅ |
| 2 | typing a command echoes "prompt + command" and the prompt follows the mode (enable → conf t) | ✅ |
| 3 | error line is styled red and has a caret under the bad token | ✅ |
| 4 | Run checks with nothing done: 0/4 passed, every requirement ❌ and a red message | ✅ |
| 5 | partial progress: hostname only → 1/4, that requirement turns green | ✅ |
| 6 | Tab completes a command, Up arrow recalls history, Down clears | ✅ |
| 7 | "?" shows help without running anything | ✅ |
| 8 | Hint button reveals hints one by one, then says there are no more | ✅ |
| 9 | finishing the scenario after using hints: all pass, saved as "solved with help", chip marked, Next button offered | ✅ |
| 10 | Next button opens the next scenario with a fresh device (prompt reset, screen cleared) | ✅ |
| 11 | Solution button reveals the commands and marks the attempt "solved with solution" | ✅ |
| 12 | re-solving cleanly later upgrades the status (sol → solved), never downgrades | ✅ |
| 13 | Reset lab wipes the device and terminal | ✅ |
| 14 | switching scenario via chip loads that scenario; router scenario starts as "Router>" | ✅ |
| 15 | multi-line prompts work in the UI: crypto key asks for bits, banner collects lines | ✅ |
| 16 | Ctrl+Z jumps to privileged mode; Ctrl+C cancels a pending prompt; Ctrl+L clears | ✅ |
| 17 | on-screen buttons (Tab / ? / Up / Clear) work for phones without those keys | ✅ |
| 18 | Ctrl+Z / pending prompts do not leak between scenarios | ✅ |
| 19 | [hostname] solve it only by typing into the terminal UI → Run checks → all 4 requirements ✅ | ✅ |
| 20 | [lines] solve it only by typing into the terminal UI → Run checks → all 3 requirements ✅ | ✅ |
| 21 | [svi] solve it only by typing into the terminal UI → Run checks → all 3 requirements ✅ | ✅ |
| 22 | [vlans] solve it only by typing into the terminal UI → Run checks → all 3 requirements ✅ | ✅ |
| 23 | [access] solve it only by typing into the terminal UI → Run checks → all 3 requirements ✅ | ✅ |
| 24 | [router-ip] solve it only by typing into the terminal UI → Run checks → all 3 requirements ✅ | ✅ |
| 25 | [save] solve it only by typing into the terminal UI → Run checks → all 2 requirements ✅ | ✅ |
| 26 | [trunk] solve it only by typing into the terminal UI → Run checks → all 3 requirements ✅ | ✅ |
| 27 | [portsec] solve it only by typing into the terminal UI → Run checks → all 5 requirements ✅ | ✅ |
| 28 | [static] solve it only by typing into the terminal UI → Run checks → all 2 requirements ✅ | ✅ |
| 29 | [ssh] solve it only by typing into the terminal UI → Run checks → all 5 requirements ✅ | ✅ |
| 30 | [dhcp] solve it only by typing into the terminal UI → Run checks → all 4 requirements ✅ | ✅ |
| 31 | [roas] solve it only by typing into the terminal UI → Run checks → all 3 requirements ✅ | ✅ |
| 32 | [acl-std] solve it only by typing into the terminal UI → Run checks → all 3 requirements ✅ | ✅ |
| 33 | [acl-ext] solve it only by typing into the terminal UI → Run checks → all 3 requirements ✅ | ✅ |
| 34 | [ospf] solve it only by typing into the terminal UI → Run checks → all 4 requirements ✅ | ✅ |
| 35 | [fix-sw] solve it only by typing into the terminal UI → Run checks → all 4 requirements ✅ | ✅ |
| 36 | [fix-rt] solve it only by typing into the terminal UI → Run checks → all 3 requirements ✅ | ✅ |
| 37 | all 18 scenarios solved → progress shows 18 / 18 and last scenario says you finished | ✅ |
| 38 | progress survives a reload (stored per user key) and guest key is used without login | ✅ |
| 39 | page links: back to the other NetPrep pages | ✅ |
| 40 | contrast audit (WCAG AA) of the whole page incl. terminal | ✅ |
| 41 | top menu bar lists all 6 tools (Mock Interview first) and marks this page as current | ✅ |
| 42 | no uncaught JavaScript errors during the run | ✅ |
