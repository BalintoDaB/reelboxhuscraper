// Vercel serverless entrypoint. The upstream Express app handles the Nuvio-compatible
// stream routes; Reelbox can call these directly with its {id}/{season}/{episode} tokens.
const app = require('../vendor/nuvio/server');
module.exports = app;
