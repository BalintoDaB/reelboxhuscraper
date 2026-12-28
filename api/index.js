// Vercel serverless entrypoint.
// Translate Reelbox-friendly URLs into the upstream Nuvio stream URL format.
const app = require('../vendor/nuvio/server');

module.exports = (req, res) => {
  const originalUrl = req.url || '/';
  const queryIndex = originalUrl.indexOf('?');
  const pathname = queryIndex === -1 ? originalUrl : originalUrl.slice(0, queryIndex);
  const query = queryIndex === -1 ? '' : originalUrl.slice(queryIndex);

  const movieMatch = pathname.match(/^\/movie\/(\d+)\/?$/);
  if (movieMatch) {
    req.url = `/stream/movie/tmdb:${movieMatch[1]}.json${query}`;
  }

  const episodeMatch = pathname.match(/^\/tv\/(\d+)\/(\d+)\/(\d+)\/?$/);
  if (episodeMatch) {
    req.url = `/stream/series/tmdb:${episodeMatch[1]}:${episodeMatch[2]}:${episodeMatch[3]}.json${query}`;
  }

  return app(req, res);
};
