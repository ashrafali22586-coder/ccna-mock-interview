# Architecture

```
┌──────────────┐   GET *.html    ┌────────────────────┐
│   Browser    │ ◄────────────── │ Static host (Render)│
│  (all logic) │                 │  /  index.html      │
│              │                 │  /subnetting.html   │
│ localStorage │                 │  /ccna-exam.html    │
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

### subnetting.html — Subnetting Lab
Learn tab is interactive explanations. Practice tab: `G` has 17 generator objects grouped by level; each builds a random question, the expected answers and a worked solution from the shared `sub()` calculator.

### ccna-exam.html — Exam Prep
`QB` (175 questions) is tagged by domain. `buildSet(i)` selects a fixed domain mix for each of the 7 sets (no question repeats across sets). `buildExam()` samples 100 questions using the official domain weights. A single runner (`startRun`) serves sets, domain drills and the real exam; the config decides timer, instant feedback and palette.

## Deployment

`render.yaml` defines a Render static site (`runtime: static`, `staticPublishPath: .`). Pushing to `main` redeploys when Auto-Deploy is on. The repo also works unchanged on GitHub Pages / Netlify.

## Testing architecture

| Layer | Folder | How |
|---|---|---|
| Logic & data | `tests/data.test.js` | Extracts each page's inline script and runs it in Node (`new Function`) |
| Frontend UI | `tests/ui/` | Injects a harness into a temp copy of each page, drives real headless Chrome, reads results via `--dump-dom` |
| Deployment | `tests/deploy.test.js` | `fetch` against the live URL, byte-compares with local files |
| Report | `tests/make-report.js` | Builds `docs/TEST_REPORT.md` from `tests/results/*.json` |

## Security & privacy

No cookies, analytics, accounts or network calls other than the font stylesheet. Voice audio is processed by the browser's own speech service (browser-dependent; for Chrome that is Google's), not by this site.
