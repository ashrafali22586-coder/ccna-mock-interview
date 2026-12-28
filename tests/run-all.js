// Runs every layer, then regenerates docs/TEST_REPORT.md.   Usage: npm test   (SKIP_DEPLOY=1 to skip the live-site checks)
const { spawnSync } = require('child_process'); const path = require('path');
const run = (f, args = []) => spawnSync('node', [path.join(__dirname, f), ...args], { stdio: 'inherit' }).status;
let bad = 0;
bad += run('data.test.js') ? 1 : 0;
bad += run('lab.test.js') ? 1 : 0;
bad += run('terminal.test.js') ? 1 : 0;
bad += run('ui/run.js') ? 1 : 0;
if (!process.env.SKIP_DEPLOY) bad += run('deploy.test.js') ? 1 : 0;
run('make-report.js');
console.log(bad ? `\n${bad} layer(s) had failures — see docs/TEST_REPORT.md` : '\nAll layers passed.');
process.exit(bad ? 1 : 0);
