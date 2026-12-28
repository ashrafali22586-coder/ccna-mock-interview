# User Guide

## Mock Interview (index.html)

1. **Choose your interview** — either
    - *Choose topics*: tap topic cards (or use **Basics**, **Select all**, **Clear**). The mix chips show how many questions come from each topic; it always totals 25.
    - *Auto from JD*: type the company, pick a role, paste the job description, press **Build my interview**. A note explains why those topics were picked.
2. Press **Start 25-question interview**. Priya asks question 1 (always "tell me about yourself").
3. **Answer** by typing, or press the mic and speak (browser permission required). Press **Submit answer**.
4. **Feedback** shows score /10, concepts you covered (green) and missed (red), mistakes to avoid and the model answer. **Retry** to answer the same question again, **Next** to continue, **Skip** to give up that question (0 marks).
5. **Result** shows total /250, grade, per-topic strengths and a review of all answers. **Practice weak topics** starts a new interview from your weakest topics.

Tips: speak in full sentences — answers under 12 words score at most 2/10 and under 25 words at most 5/10. Understand the concept, don't memorise: explain *what it is, how it works, where it is used*.

## Subnetting (Scenario Lab → "Subnetting" tab; old subnetting.html redirects here)

The **Notes** (notes.html) and **Flashcards** (flashcards.html) pages are in the top menu bar too.


- **Learn**: click bits to see binary ⇄ decimal, learn powers of 2, class ranges, CIDR → mask table, formulas and a worked example.
- **Practice**: choose a level (Basic → Medium) or a specific sum type. Fill every box, press **Check** (or Enter). Use **Hint** or **Show solution** when stuck; **Next** (or Enter) for a new sum. Accepted formats: `/27` or `27`, extra spaces, binary without leading zeros.

## Terminal Lab (terminal-lab.html)

A simulated Cisco IOS terminal, in the style of LeetCode / HackerRank.

1. Pick a scenario (18, grouped Beginner / Intermediate / Advanced) and read the story and the **Requirements** list.
2. Type commands in the terminal like on a real switch/router: `enable`, `configure terminal`, `interface fa0/1`, `show running-config` …
   Short forms work (`conf t`, `int g0/0`, `sh ip int br`), `?` lists options, **Tab** completes, **↑/↓** recall history, **Ctrl+Z** = `end`.
   On a phone use the on-screen **Tab / ? / Prev / Clear** buttons.
3. Press **Run checks**. Every requirement turns ✅ or ❌ (with what was found). Checks look at the *final device state*, so any correct command order and any abbreviation passes.
4. Stuck? **Hint** (2 per scenario), then **Solution**. Status per scenario: ✅ solved, ☑️ solved with hint/solution. Re-solving without help upgrades it.
5. **Reset lab** gives a fresh device.

What is simulated: VLANs, access/trunk ports, SVIs, port-security, SSH (RSA keys, `ip ssh version 2` rules), lines and passwords, DHCP pools, static routes, subinterfaces, named/numbered ACLs, OSPF configuration, `show` commands and output filters. Real-IOS behaviours are kept on purpose (port-security rejected on a dynamic port, `Bad mask` on a network address, SSH v2 needs a 768-bit key, IP address refused on an L2 port).
Not simulated: routing protocol adjacencies/traffic, `ping` only replies for your own interface IPs and for hosts named in the scenario that are reachable by your config, multi-device topologies. Progress is stored in this browser (per logged-in user from the Exam Prep page, otherwise "Guest").

## Scenario Lab (scenarios.html)

- **Worked examples & sums** — nine cards (hosts, prefix for N hosts, same subnet?, wildcard mask, route summarisation, transfer time, OSPF cost, split a /24, IPv6 shortening). Read *idea → formula → solved example*, then do **Your turn**: Check (or Enter), **Show solution**, **Another sum →** as many times as you like. The badge shows how many you solved.
- **Practical scenarios** — 13 real troubleshooting cases. Read the story and the console output, answer *what is the cause?* then *what is the fix?*. Every answer gives an instant explanation. With **activity breaks** on, a short activity pops up after every second scenario: odd-one-out, myth buster (true/false), port quick-fire (type the number), which OSI layer, spot the config bug (tap the wrong line) and what-happens-next. At the end you see your scenario score, activity score and a review of every mistake. Best score is saved in the browser.

## CCNA Exam Prep (ccna-exam.html)

- **Revise** — one cheat-sheet per exam domain with key points, commands and traps; **Drill this domain** gives 10 questions.
- **Activities** — flashcards (flip, Known / Again), match-pairs, ordering sequences (e.g. DORA, STP port states) and a CLI lab where you type the command (abbreviations like `conf t` accepted).
- **Practice sets** — 7 sets × 25 questions, each covering all domains. Toggle *Practice mode* to see the answer and explanation after each question; leave it off to simulate the exam.
- **Real Exam** — 100 questions drawn by official domain weights, 120-minute timer, no feedback, flag questions, question palette. Score is scaled 300–1000; **825 = pass** (practice approximation). Review wrong, flagged and unanswered questions afterwards.

## Suggested 2-week plan

| Days | Do |
|---|---|
| 1–3 | Revise Fundamentals + Network Access; flashcards; Subnetting *Learn* + Basic sums |
| 4–6 | Revise IP Connectivity; Subnetting Easy-medium; Scenario Lab worked examples; Practice sets 1–2 |
| 7–9 | Services + Security; CLI lab; Practice sets 3–5; Mock Interview (topic mode) |
| 10–12 | Automation; Subnetting Medium; Scenario Lab scenarios (aim ≥ 85 %); Practice sets 6–7; interview from a real JD |
| 13–14 | Real Exam ×2 → review every wrong answer; Mock Interview "weak topics" |


## Mock Interview: skills, resume and voice (index.html)

- **Four ways to plan:** Auto from JD, From my resume (upload PDF/TXT or paste), Type my skills (e.g. `Python, SQL, AWS`), or Choose topics (12 networking + 16 tech-skill cards).
- Skills are found by keyword and weighted by how often they appear. A non-network resume/JD gets only its own skills + HR; skills with no question bank yet are listed honestly.
- **Voice engine** (setup card): Whisper Base (~80 MB) or Small (~250 MB) is downloaded once and cached by the browser; "Browser built-in" needs no download but is less accurate. If the model cannot load, switch the engine or type the answer.
- Your resume never leaves the browser.
- Optional end-to-end checks (need internet): `node tests/voice.e2e.js` (fake mic + real Whisper) and `node tests/resume.e2e.js` (real PDF).
