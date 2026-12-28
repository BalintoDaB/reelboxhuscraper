# ReelboxHU Scraper 🇭🇺

A Vercel-hosted Hungarian streaming source backend for Reelbox. It reuses the scraper implementation from [finszterr/nuvio-magyar-http](https://github.com/finszterr/nuvio-magyar-http) and exposes its Stremio/Nuvio-compatible JSON stream API.

## Deploy

1. Import this repository into Vercel.
2. Keep the Build Command as `npm run build` (or set it explicitly).
3. Deploy. The build downloads the upstream source into the ignored `vendor/nuvio` directory.
4. In Reelbox, add these source URL templates:

**Movie URL**
```
https://YOUR-PROJECT.vercel.app/movie/{id}
```

**Series URL**
```
https://YOUR-PROJECT.vercel.app/tv/{id}/{season}/{episode}
```

The short Reelbox routes rewrite to the upstream stream API. The equivalent direct API routes are:

- Movie: `/stream/movie/tmdb:{id}.json`
- Episode: `/stream/series/tmdb:{id}:{season}:{episode}.json`

The API responds with `{ "streams": [...] }`. Stream URLs are resolved by the upstream scrapers; this service does not proxy video bytes.

## Important Vercel notes

- The upstream project explicitly skips some IP-restricted scrapers on cloud runtimes. Availability depends on each source and Vercel's outbound IP.
- Serverless instances are ephemeral: in-memory caches are per-instance and are not persistent.
- Vercel function duration is configured to 30 seconds. Individual upstream scraper timeouts may still return partial results.
- Set `TMDB_API_KEY` in Vercel if you want to override the upstream fallback key.

## Upstream attribution

Scraper logic and related assets are downloaded at build time from [finszterr/nuvio-magyar-http](https://github.com/finszterr/nuvio-magyar-http), currently tracking its `main` branch. See the upstream repository for its license and source notices. This repository contains the Reelbox/Vercel adapter and deployment configuration, not a copied snapshot of the upstream scraper source.
