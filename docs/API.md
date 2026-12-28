# API Reference

> **There is no server API.** NetPrep is three static HTML files; every feature runs in the browser. There are no REST endpoints, no database and no authentication. This page documents the surfaces that *do* exist, so you know what is safe to rely on.

## 1. HTTP routes (static host)

| Method | Path | Returns |
|---|---|---|
| GET/HEAD | `/` and `/index.html` | Mock Interview page (`text/html`) |
| GET/HEAD | `/subnetting.html` | Redirect stub → `scenarios.html#subnetting` |
| GET/HEAD | `/notes.html` | Interactive notes (123 topics) |
| GET/HEAD | `/flashcards.html` | Interactive flashcards (861 cards) |
| GET/HEAD | `/ccna-exam.html` | CCNA Exam Prep |
| GET/HEAD | `/scenarios.html` | Scenario Lab (worked examples, scenarios, activities) |
| GET/HEAD | `/terminal-lab.html` | Terminal Lab (simulated Cisco IOS terminal, 18 scenarios) |
| any | anything else | `404` (e.g. `/api`, `/api/questions` → 404) |

Each of the four pages is one self-contained file (inline CSS and JS). The only external request is the optional Google Fonts stylesheet; without it system fonts are used.

## 2. Browser APIs used

| API | Used for | Fallback |
|---|---|---|
| `SpeechRecognition` / `webkitSpeechRecognition` | Voice answers (Mock Interview) | Type the answer |
| `speechSynthesis` | Interviewer reads questions aloud | Silent, text only |
| `claude.use("dictation")`, `claude.use("tts")` | Same two features when the page is opened as a Claude artifact | Web Speech API above |
| `localStorage` | Best scores / history | Wrapped in try/catch; works without |

## 3. localStorage schema

| Key | Page | Type / value |
|---|---|---|
| `netprepBest` | index | number, best interview percentage |
| `netprepCompany` | index | string, last company typed |
| `netprepRole` | index | string, last role code |
| `subTotal` | subnetting | number, lifetime solved sums |
| `labBest` | scenarios | number, best scenario-run percentage |
| `labHist` | scenarios | JSON array, last 10 runs: `{date, pct, ok, total}` |
| `labEx` | scenarios | JSON object per worked-example key: `{ok, done}` (e.g. `{"hosts":{"ok":12,"done":15}}`) |
| `ccnaSetBest` | exam | JSON `{ "s0": 92, "s1": 80, … }` best % per practice set (0-based index) |
| `ccnaExamHist` | exam | JSON array, last 10 real exams: `{date, scaled, correct, total}` |

Clear with `localStorage.clear()` in the browser console to reset progress.

## 4. Data schemas

### Interview question (`index.html`)

```js
{ t: "rt",                       // topic id
  q: "Question text; may contain {company} / {role}",
  concepts: [ { n: "concept name", kw: ["regex", "alt regex"], tip: "...", w: 1 } ],
  model: "Model answer",
  tip: "Short coaching tip",
  pit: [ { re: "regex of a common mistake", msg: "explanation" } ],
  pos: "optional ‘where this matters’ note" }
```

Built with helpers `C(name, keywords, weight)` and `N(topic, question, concepts, model, tip, pitfalls, pos)`.

### Exam question (`ccna-exam.html`)

```js
Q(domain, text, opts, why, k)
// domain: 'fund' | 'access' | 'conn' | 'svc' | 'sec' | 'auto'
// opts:   array of options — the FIRST k are the correct ones (options are shuffled at runtime)
// why:    explanation shown in review
// k:      number of correct answers (default 1); k>1 shows "Choose k"
```

### Subnetting generator (`scenarios.html`, Subnetting tab; IIFE, exposed as `window.__SUB`)

`G[key].make()` returns `{ prompt, fields:[{label, kind, ans, opts?}], hint, steps:[...] }`. `kind` is one of `ip`, `cidr`, `bin`, `num`, `net` (network/CIDR such as `10.0.0.0/26`), `choice`.

### Scenario Lab (`scenarios.html`)

```js
// Worked example generator: EX[key].mk(r) — r(n) returns an int in [0, n); use rnd for random, seeded(seed) for a repeatable demo
EX.hosts = { icon, title, level: 'Basic'|'Easy-Medium'|'Medium', idea, formula,
             mk(r) -> { q, fields:[{label, ans, num?}], steps:[html], raw } }
// keys: hosts, need, same, wild, summ, xfer, ospf, subs, v6

// Scenario: first option of each step is the correct one (shuffled at runtime)
SCEN[i] = { title, tag, story, term /* console output */, steps:[{ q, opts:[4], why }, { … }] }

// Activity break: items by kind
ACTS[i] = { title, icon, blurb, items:[
  { kind:'mcq',   q, opts:[4] /* first correct */, why },
  { kind:'fixed', q, opts:[…], ans:index, why },     // e.g. OSI layers L1–L7
  { kind:'tf',    q, ans:true|false, why },
  { kind:'type',  q, ans:'53', why },                // typed answer, normalised
  { kind:'line',  q, lines:[…], ans:index, why }     // tap the faulty config line
] }
```

Answer normalisation for typed answers: lowercase, whitespace removed, leading `/` removed. Numeric fields (`num: 1`) accept a tolerance of ±0.05.

## 5. Internal JavaScript functions

Not a public API (they are page globals), but documented because the test-suite calls them.

**index.html** — `normalize(text)` fixes speech-to-text artefacts ("v lan"→"vlan"); `analyse(item, text, seconds)` → `{score, hit, miss, pits, words, …}`; `profileFor(company)` picks a company profile; `buildFromJD()` reads the form and sets the topic selection; `plan()` → `{cnt, used, extra}` allocates exactly 25 questions (largest-remainder; HR capped at 5; tops up from related topics); `buildSession()` picks and orders the questions (intro first, "why us" second, "why hire you" last); `startInterview()`, `loadQ(i)`, `showFeedback(i, r)`, `next()`, `showResult()`.

**subnetting.html** — `sub(ip, cidr)` → `{m, net, bc, first, last}` as unsigned 32-bit integers (mask, network, broadcast, first and last host); `G` (17 generators); `check()`, `newQ()`.

**scenarios.html** — `startScen()` builds the run queue (`buildQueue(breaks)`: a break after every 2nd scenario), `drawStep()`, `answer(correct, shown)`, `advance()`, `finishScen()`, `newEx(key)`, `checkField(field, value)`, `norm(s)`.

**ccna-exam.html** — `buildSet(i)`, `buildExam()`, `startRun(cfg)`, `drawQ()`, `isRight(item)`, `finish(auto)`, `cliMatch(task, input)`, `fcBuild()`, `mtBuild()`, `orBuild(i)`.

## 6. Scoring rules (summary)

- Interview: score = matched concept weight ÷ total weight × 10; each matched pitfall −1; < 12 words caps at 2/10; < 25 words caps at 5/10. Session total is out of 250.
- Exam set: percentage correct. Multi-answer questions are all-or-nothing.
- Real exam: 100 questions by domain weight; scaled = `300 + 700 × (correct ÷ total)`; pass ≥ 825 (75 %). This is a *practice* approximation; Cisco's real scaling is not public.
