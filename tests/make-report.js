// Builds docs/TEST_REPORT.md from tests/results/*.json
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const dir = path.join(__dirname, 'results'), files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
const layer = n => /^ui-/.test(n) ? 'Frontend UI (headless Chrome)' : n === 'deployed-site' ? 'Deployment / "backend" (HTTP)' : 'Logic & data (Node)';
let chrome = ''; try { chrome = execSync('"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --version').toString().trim(); } catch (e) { chrome = 'n/a'; }
let total = 0, pass = 0; const sec = [], rows = [];
for (const f of files) {
  const j = JSON.parse(fs.readFileSync(path.join(dir, f))); const p = j.results.filter(r => r.ok).length; total += j.results.length; pass += p;
  rows.push(`| ${layer(j.suite)} | ${j.suite} | ${p}/${j.results.length} | ${p === j.results.length ? '✅ pass' : '❌ ' + (j.results.length - p) + ' failing'} |`);
  sec.push(`### ${j.suite} — ${p}/${j.results.length}\n\n| # | Test | Result |\n|---|---|---|\n` + j.results.map((r, i) => `| ${i + 1} | ${r.name.replace(/\|/g, '\\|')} | ${r.ok ? '✅' : '❌ ' + String(r.err).replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, 200)}`.replace(/$/, ' |')).join('\n'));
}
const now = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
const md = `# Test Report — NetPrep CCNA Practice Suite

Generated: ${now} · Node ${process.version} · ${chrome}

**Overall: ${pass}/${total} checks passed** ${pass === total ? '✅' : '❌'}

## Summary

| Layer | Suite | Passed | Status |
|---|---|---|---|
${rows.join('\n')}

## What "backend" means here

The site is **100% static** (3 HTML files, no server code, no database, no API). The only "backend" is the static host (Render). Backend testing therefore checks the host: status codes, content types, 404 behaviour, HTTPS, response time, link integrity and that the deployed bytes match the repository. See [API.md](API.md).

## How it was tested

- **Logic & data (Node):** the inline \`<script>\` of each page is extracted and executed headlessly. Includes a 50 000-case cross-check of the subnet calculator against an independent implementation, exhaustive check of every topic subset for the interview planner (4 095), scoring checks over every interview question, and integrity checks over every exam question.
- **Frontend UI (headless Chrome):** each page is loaded in real Chrome with a test harness injected; the tests click, type and press keys like a user and assert on the DOM. Includes full 25-question interview runs, all 17 subnetting generators answered correctly and wrongly, and complete practice-set and 100-question exam runs including pass/fail boundary scores and the timer auto-submit.
- **Deployment (HTTP):** \`fetch\` against the live URL.

## Not covered (be aware)

- **Microphone / voice input and spoken questions** need a real mic, speaker and a permission prompt, so they are manual-test only. The typed-answer path is fully tested.
- **Mobile / touch layouts** were checked visually on desktop only.
- **A real, uninterrupted 120-minute exam** was not waited out; the timer is tested by counting down and by forcing time-up.
- **Answer-scoring is keyword-based**, so tests prove it is consistent (model answers score ≥ 8, irrelevant answers ≤ 5) but not that it equals a human examiner.
- **Content accuracy:** question content was checked for structural integrity, not by an independent CCNA subject expert. Report any wrong answer as an issue.

## Detailed results

${sec.join('\n\n')}
`;
fs.mkdirSync(path.join(__dirname, '..', 'docs'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'TEST_REPORT.md'), md);
console.log('docs/TEST_REPORT.md written (' + pass + '/' + total + ')');
