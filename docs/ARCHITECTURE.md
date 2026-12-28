# Architecture

```
┌──────────────┐   GET *.html    ┌────────────────────┐
│   Browser    │ ◄────────────── │ Static host (Render)│
│  (all logic) │                 │  /  index.html      │
│              │                 │  /subnetting.html   │
│ localStorage │                 │  /ccna-exam.html    │
│              │                 │  /scenarios.html    │
└──────┬───────┘                 └────────────────────┘
       │ optional: Web Speech API (mic / speech)
```

## Principles

- **No backend.** Questions, scoring and progress all live in the page. This makes hosting free and the site fast, and means nothing a learner types ever leaves their device.
- **One file per page.** Each `.html` holds its CSS, markup, data and JS. Pages link to each other with relative links.
- **Plain JavaScript**, no framework, no build step, no dependencies.

## Pages

### index.html — Mock Interview
`BANK` (92 questions, 12 topics) → `plan()` chooses how many per topic → `buildSession()` picks 25 → `loadQ()` shows a question while the SVG doll (`makeDoll`) animates and types it → `analyse()` scores the answer → `showFeedback()` → `showResult()`.

Interview planning: `PROFILES` (IT services, networking vendor, security vendor, telecom/ISP, cloud/product, bank, default) give base topic weights by company type; JD keywords add weight to matching topics; the role (`NOC`, `network engineer`, `security`, …) adjusts it. Largest-remainder rounding guarantees exactly 25.

### Subnetting (tab inside scenarios.html; subnetting.html is a redirect stub)
Learn tab is interactive explanations. Practice tab: `G` has 17 generator objects grouped by level; each builds a random question, the expected answers and a worked solution from the shared `sub()` calculator.

### terminal-lab.html — Terminal Lab
Three marked sections in one inline script: `/* ===== ENGINE */` (the `IOS` module, no DOM, so Node can load it), `/* ===== SCENARIOS */` (data) and `/* ===== UI */`.
**Engine:** a device is `{spec, cfg, mode, ctx, pending, startup}`; `cfg` holds all configuration (JSON-serialisable, so `startup` is just `JSON.stringify(cfg)` and "saved" = equal strings). Commands are rows in a table `E(modes, pattern, handler, no)`; patterns use keywords (prefix-matched, so `conf t` works) and typed parameters (`<ip> <mask> <wild> <vlan> <n> <w> <vlist> <mac>`, `<*>` = rest of line). `pick()` chooses the best match (most exact keywords) and reports incomplete / ambiguous / invalid-with-caret like IOS; sub-modes fall back to the global config table; `no` prefix flags (`no:1` same args, `no:2` argument-less form). `pending` models interactive prompts (RSA bits, copy filename, multi-line banner). `| include/exclude/begin/section` filters run on the output.
**Scenarios:** each has `device` spec (type, ports, cabled ports, `init`, `reach`), story, topology, `checks:[{t, f(d)}]` (return `true` or a message), two hints and a solution. Checks read the final `cfg`, never the typed text.
**Progress:** `localStorage` key `termProg:<user>` (`ccnaCur` from the Exam page, else `guest`) → `{scenarioId:{st:'solved'|'help'|'sol'}}`.

### scenarios.html — Scenario Lab
Two tabs. **Worked examples**: `EX` holds 9 generators; each card shows the idea, formula, a deterministic solved demo (`seeded()`), and an endless random "your turn" (`rnd`). Progress per type is kept in `labEx`. **Scenarios**: `buildQueue()` interleaves the 13 `SCEN` cases with 6 `ACTS` break activities (after every second scenario); one small state machine (`Q`) renders any ask kind (`mcq`, `fixed`, `tf`, `type`, `line`), gives instant feedback, and collects mistakes for the final review. The data and generators are DOM-free and wrapped in `/*DATA-START*/ … /*DATA-END*/` markers so Node tests can load them without a browser.

### ccna-exam.html — Exam Prep
`QB` (191 questions) is tagged by domain and given an id (its index). Users log in (browser-only, localStorage). `pickFor(counts, repeats)` builds each test per user: 5–6 previously-seen questions (ones the user got wrong first) and the rest never-seen, keeping the domain mix; when unseen questions run out it falls back to the oldest-seen. `buildSet()`, `buildDrill()` and `buildExam()` call it. Per-user keys: `ccnaUsers`, `ccnaCur`, `ccnaSeen:<user>`, `ccnaSetBest:<user>`, `ccnaExamHist:<user>`. A single runner (`startRun`) serves sets, domain drills and the real exam; the config decides timer, instant feedback and palette.

## Deployment

`render.yaml` defines a Render static site (`runtime: static`, `staticPublishPath: .`). Pushing to `main` redeploys when Auto-Deploy is on. The repo also works unchanged on GitHub Pages / Netlify.

## Testing architecture

| Layer | Folder | How |
|---|---|---|
| Logic & data | `tests/data.test.js` | Extracts each page's inline script and runs it in Node (`new Function`) |
| Frontend UI | `tests/ui/` (4 suites) | Injects a harness into a temp copy of each page, drives real headless Chrome, reads results via `--dump-dom` |
| Terminal Lab engine + 18 scenarios | `tests/terminal.test.js` | Runs every written solution and checks all requirements pass, that an unsolved or partly-solved device fails, plus modes, errors, abbreviations, `?`/Tab, show output, pipes, prompts, and a 3000-line random-input robustness run |
| Scenario Lab logic | `tests/lab.test.js` | Loads the marked data section in Node; re-computes every generator answer independently |
| Deployment | `tests/deploy.test.js` | `fetch` against the live URL, byte-compares with local files |
| Report | `tests/make-report.js` | Builds `docs/TEST_REPORT.md` from `tests/results/*.json` |

## Security & privacy

No cookies, analytics, accounts or network calls other than the font stylesheet. Voice audio is processed by the browser's own speech service (browser-dependent; for Chrome that is Google's), not by this site.
