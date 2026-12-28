const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
for (const file of ['vendor/nuvio/server.js','vendor/nuvio/src/addon.js','api/index.js','vercel.json']) {
  assert.ok(fs.existsSync(path.join(__dirname, '..', file)), `Missing ${file}; run npm run build first`);
}
const config = require('../vercel.json');
assert.equal(config.functions['api/index.js'].maxDuration, 30);
console.log('Smoke test passed: upstream bundle and Vercel entrypoint are present.');
