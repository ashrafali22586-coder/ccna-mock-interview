# NetPrep — CCNA Fresher Practice Suite

Four free, static web pages for preparing for CCNA-fresher interviews and the CCNA 200-301 exam. No install, no login, no server — open the HTML or visit the live site.

**Live site:** https://ccna-mock-interview.onrender.com

| Page | What it is |
|---|---|
| [`index.html`](index.html) — **Mock Interview** | **28 topics**: 12 networking + 16 tech skills (Python, SQL, Java, JS/React, DSA, CS, APIs/system design, Linux, Git/DevOps, AWS, Docker/K8s, ML, GenAI/LLM, data/BI, cybersecurity, QA). Build the interview from a **resume (PDF/TXT)**, **typed skills**, a **JD** or by choosing topics. Voice answers are transcribed by **in-browser Whisper** (model downloaded once).  25-question interview run by "Priya", an animated interviewer. Pick topics yourself, or paste a job description + company and get an auto-planned mix. Type or speak your answer; get a score out of 10, what you got right, what you missed, common mistakes and a model answer. Final score out of 250 with a topic breakdown and a "practice weak topics" button. |
| **Subnetting** (a tab inside Scenario Lab; `subnetting.html` is just a redirect) | Learn tab (binary toggler, powers of 2, CIDR slider, cheat table, worked example) and a Practice tab with 17 random sum generators, basic → medium, with hints and step-by-step solutions. |
| [`terminal-lab.html`](terminal-lab.html) — **Terminal Lab** | A **simulated Cisco IOS terminal** (user/privileged/config modes, abbreviations, `?` help, Tab, history, real error messages, `show` commands, `\| include`). 18 scenarios (Beginner → Advanced: hostname, VLANs, trunks, port-security, SSH, DHCP, static routes, router-on-a-stick, ACLs, OSPF, troubleshooting). LeetCode-style: type commands, press **Run checks**, each requirement shows ✅/❌ on the final device state. |
| [`scenarios.html`](scenarios.html) — **Scenario Lab** | **Worked examples** of 9 common network sums (hosts, prefix, same-subnet, wildcard, summarisation, transfer time, OSPF cost, subnet splitting, IPv6 shortening): idea → formula → solved example → endless random "your turn" sums. Plus **13 practical troubleshooting scenarios** (DHCP/APIPA, missing default route, trunk VLANs, BPDU guard, duplex mismatch, SSH, OSPF, ACL, NAT, Wi-Fi channels, STP root, subnets, rogue DHCP) with real console output, and **6 activity breaks** between them (odd-one-out, myth buster, port quick-fire, OSI layer, spot the config bug, what-happens-next). |
| [`notes.html`](notes.html) — **Notes** | 123 colourful CCNA topics with search, click-to-reveal interview answers and "studied" ticks (light + dark mode). |
| [`flashcards.html`](flashcards.html) — **Flashcards** | 861 flip cards with decks, shuffle, known/again tracking (saved in the browser). |
| [`ccna-exam.html`](ccna-exam.html) — **CCNA Exam Prep** | Revise cheat-sheets per exam domain, activities (flashcards, match-pairs, ordering, CLI lab), **7 practice sets × 25 questions** and a **Real Exam** mode (100 questions, 120 min, flag/review, scaled 300–1000 score, pass ≥ 825). 191 questions in total, with per-user login (browser-only) and a different mix for each user. |

## Run locally

```bash
git clone https://github.com/ashrafali22586-coder/ccna-mock-interview
cd ccna-mock-interview
open index.html            # or: python3 -m http.server 8000
```

Voice features need a Chromium-based browser and microphone permission; typing always works.

## Tests

```bash
npm test                  # logic + headless-Chrome UI + live-site checks, then rebuilds docs/TEST_REPORT.md
SKIP_DEPLOY=1 npm test    # skip the live-site HTTP checks
```

Includes 200+ checks across logic, UI and the live site. Requires Node ≥ 18 and Google Chrome (set `CHROME=/path/to/chrome` if it is not at the macOS default). See [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## Documentation

- [User guide](docs/USER_GUIDE.md) — how to use each page and study plan
- [API reference](docs/API.md) — there is **no server API**; documents routes, browser APIs, storage keys and internal functions
- [Architecture](docs/ARCHITECTURE.md) — how the pages are built and deployed
- [Question bank](docs/QUESTION_BANK.md) — data schemas, scoring and how to add questions
- [Test report](docs/TEST_REPORT.md)
- PDFs of the above: [`docs/NetPrep-Documentation.pdf`](docs/NetPrep-Documentation.pdf), [`docs/NetPrep-Test-Report.pdf`](docs/NetPrep-Test-Report.pdf)

## Deploy

Static hosting only. `render.yaml` is a Render Blueprint (`runtime: static`, publish path `.`). GitHub Pages or any static host works too.

## Known limitations

- Interview scoring is keyword/regex based: it rewards covering the right concepts, it is not a human examiner. Judge by the feedback, not only the number.
- Voice input depends on browser support; it is not tested automatically.
- In the exam question bank the correct option tends to be the longest one (about 62 % of single-answer questions) — a test-taking shortcut to ignore. Rewriting distractors is a planned improvement.
- Progress (best scores, history) is stored in the browser only, per device.
