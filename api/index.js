// Vercel serverless entrypoint.
// Translate Reelbox-friendly URLs to Nuvio stream requests, then redirect
// directly to the first playable stream instead of returning the streams JSON.
const app = require('../vendor/nuvio/server');

module.exports = (req, res) => {
  const originalUrl = req.url || '/';
  const queryIndex = originalUrl.indexOf('?');
  const pathname = queryIndex === -1 ? originalUrl : originalUrl.slice(0, queryIndex);
  const query = queryIndex === -1 ? '' : originalUrl.slice(queryIndex);

  const movieMatch = pathname.match(/^\/movie\/(\d+)\/?$/);
  const episodeMatch = pathname.match(/^\/tv\/(\d+)\/(\d+)\/(\d+)\/?$/);
  const isReelboxRoute = Boolean(movieMatch || episodeMatch);

  if (movieMatch) {
    req.url = '/stream/movie/tmdb:' + movieMatch[1] + '.json' + query;
  } else if (episodeMatch) {
    req.url = '/stream/series/tmdb:' + episodeMatch[1] + ':' + episodeMatch[2] + ':' + episodeMatch[3] + '.json' + query;
  }

  if (isReelboxRoute) {
    const originalJson = res.json.bind(res);
    res.json = (payload) => {
      if (!payload || !Array.isArray(payload.streams)) {
        return originalJson(payload);
      }

      const firstStream = payload.streams[0];
      if (!firstStream) {
        res.statusCode = 404;
        return res.type('text').send('No streams found');
      }

      // Stremio stream objects can expose either a direct URL or an external URL.
      const target = firstStream.url || firstStream.externalUrl;
      if (typeof target !== 'string' || !/^https?:\/\//i.test(target)) {
        res.statusCode = 502;
        return res.type('text').send('The first stream does not contain a direct HTTP(S) URL');
      }

      res.setHeader('Cache-Control', 'no-store');
      return res.redirect(302, target);
    };
  }

  return app(req, res);
};
