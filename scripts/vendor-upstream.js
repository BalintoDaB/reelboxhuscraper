const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');

const OWNER = 'finszterr';
const REPO = 'nuvio-magyar-http';
const REF = process.env.UPSTREAM_REF || 'main';
const ROOT = path.resolve(__dirname, '..');
const DEST = path.join(ROOT, 'vendor', 'nuvio');

async function main() {
  const url = `https://codeload.github.com/${OWNER}/${REPO}/tar.gz/refs/heads/${REF}`;
  console.log(`Downloading upstream ${OWNER}/${REPO}@${REF}`);
  const response = await fetch(url, { headers: { 'User-Agent': 'ReelboxHU-Scraper-Build' } });
  if (!response.ok) throw new Error(`Upstream download failed: HTTP ${response.status}`);
  const archive = path.join(os.tmpdir(), `nuvio-${process.pid}.tar.gz`);
  fs.writeFileSync(archive, Buffer.from(await response.arrayBuffer()));
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'reelboxhu-'));
  try {
    execFileSync('tar', ['-xzf', archive, '-C', temp, '--strip-components=1'], { stdio: 'inherit' });
    const required = ['server.js', 'src/addon.js', 'src/scrapers', 'api/index.js'];
    for (const item of required) {
      if (!fs.existsSync(path.join(temp, item))) throw new Error(`Upstream archive is missing ${item}`);
    }
    fs.rmSync(DEST, { recursive: true, force: true });
    fs.mkdirSync(path.dirname(DEST), { recursive: true });
    fs.cpSync(temp, DEST, { recursive: true });
    console.log('Upstream source installed in vendor/nuvio');
  } finally {
    fs.rmSync(archive, { force: true });
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
main().catch(error => { console.error(error); process.exit(1); });
