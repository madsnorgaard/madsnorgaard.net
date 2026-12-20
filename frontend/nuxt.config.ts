// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },

  modules: [
    '@nuxt/image',
    '@vueuse/nuxt',
    '@nuxtjs/seo',
  ],

  site: {
    url: 'https://madsnorgaard.net',
    name: 'Mads Nørgaard',
    description: 'Mads Nørgaard is a Danish senior developer and DevOps engineer working with Drupal, Nuxt, Docker and Linux. Technical lead at South African History Online. Documentary photographer.',
    defaultLocale: 'en',
  },

  // nuxt-seo-utils: keep share-relevant query params in the canonical / og:url
  // (default whitelist drops them), so each ?photo=<id> share caches separately.
  seo: {
    canonicalQueryWhitelist: [
      'page', 'sort', 'filter', 'search', 'q', 'category', 'tag',
      'photo', 'set', 'favs',
      // /lab share state: arm count, ruler length, Nobel country
      'n', 'ruler', 'country', 'd',
    ],
  },

  sitemap: {
    sources: ['/api/__sitemap__/urls'],
    // Stories, series and subjects have no published content yet.
    exclude: ['/api/**', '/stories', '/stories/**', '/series/**', '/subject/**'],
  },

  robots: {
    groups: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/'],
      },
    ],
  },

  // Person identity for the site-wide JSON-LD graph. The bare name is shared
  // with an unrelated fashion brand, so the entity is pinned down with
  // alternate spellings, a disambiguating description, location, employer,
  // topics and every profile that is about this person (sameAs).
  schemaOrg: {
    identity: {
      type: 'Person',
      name: 'Mads Nørgaard',
      alternateName: ['Mads Norgaard', 'Mads Noergaard'],
      url: 'https://madsnorgaard.net',
      image: 'https://madsnorgaard.net/og-image.png',
      jobTitle: 'Senior Developer and DevOps Engineer',
      description: 'Mads Nørgaard is a Danish senior developer and DevOps engineer working with Drupal, Nuxt, Docker and Linux. Technical lead at South African History Online. Documentary photographer.',
      disambiguatingDescription: 'Danish software developer and documentary photographer. Not the fashion designer or the clothing brand.',
      nationality: 'Danish',
      homeLocation: {
        '@type': 'Place',
        name: 'Skanderborg, Denmark',
        address: { '@type': 'PostalAddress', addressLocality: 'Skanderborg', addressCountry: 'DK' },
      },
      worksFor: {
        '@type': 'Organization',
        name: 'Eksponent',
        url: 'https://eksponent.com',
      },
      knowsAbout: [
        'Drupal',
        'DevOps',
        'Headless CMS',
        'Nuxt',
        'Docker',
        'Linux',
        'Civic tech',
        'Documentary photography',
      ],
      sameAs: [
        'https://github.com/madsnorgaard',
        'https://www.linkedin.com/in/mads-norgaard/',
        'https://www.drupal.org/u/madsnorgaard',
        'https://www.thedroptimes.com/people/34313/madsnorgaard',
        'https://www.facebook.com/MadsNorgaardPhotographer',
        'https://photo.madsnorgaard.net',
      ],
    },
  },

  image: {
    domains: ['photo.madsnorgaard.net', 'drupal.madsnorgaard.net', 'madsnorgaard.net'],
    quality: 80,
    format: ['avif', 'webp', 'jpg'],
  },

  runtimeConfig: {
    // Private: server only
    drupalBaseUrl: process.env.DRUPAL_BASE_URL || 'http://drupal:80',
    githubToken: process.env.GITHUB_TOKEN || '',
    photoSiteUrl: process.env.PHOTO_SITE_URL || 'https://photo.madsnorgaard.net',
    // /lab Nobel page. Override with NUXT_NOBEL_API_BASE (e.g. a local mock).
    nobelApiBase: 'https://api.nobelprize.org/2.1',
    public: {
      siteUrl: 'https://madsnorgaard.net',
    },
  },

  app: {
    head: {
      title: 'Mads Nørgaard: Developer + DevOps',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Mads Nørgaard is a Danish senior developer and DevOps engineer working with Drupal, Nuxt, Docker and Linux. Technical lead at South African History Online. Documentary photographer.',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'alternate', type: 'application/rss+xml', title: 'Mads Nørgaard: Writing', href: '/feed.xml' },
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com',
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: '',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=IBM+Plex+Sans:wght@400;500&family=IBM+Plex+Mono:wght@400;500&display=swap',
        },
      ],
      script: [
        {
          defer: true,
          'data-domain': 'madsnorgaard.net',
          src: 'https://analytics.theazanianprepper.online/js/script.file-downloads.hash.outbound-links.js',
        },
        {
          innerHTML: "window.plausible = window.plausible || function() { (window.plausible.q = window.plausible.q || []).push(arguments) }",
        },
        // HTML easter egg, visible in View Source
        {
          type: 'text/plain',
          innerHTML: `
/*
 You found it.

 Built with Nuxt 3 + Drupal 11 (headless) + GitHub API + Docker
 Source: github.com/madsnorgaard/madsnorgaard.net

 The photography lives at photo.madsnorgaard.net
 The Drupal lab lives at drupal.madsnorgaard.net

 Say hello: mads@madsnorgaard.net
*/
          `.trim(),
        },
      ],
    },
    pageTransition: false,
  },

  // Route changes run inside document.startViewTransition, so an article's
  // cover can carry from the list into the page. Nuxt skips it for
  // prefers-reduced-motion and in browsers without the API.
  experimental: {
    viewTransition: true,
  },

  css: ['~/assets/css/main.css'],

  // HTTP security headers + page caching
  routeRules: {
    // Since the 2026-08 headless cutover, photo.madsnorgaard.net 301s all its
    // HTML here — this site is now the canonical home for posts/categories/tags,
    // so the old outbound redirects are gone (they formed loops with the photo
    // site's new redirects). Only paths with no apex page still redirect,
    // internally.
    '/proj-cat/**': { redirect: { to: '/photography', statusCode: 301 } },
    // The Nobel experiment shipped as /lab/nobel-brain-drain; the framing changed, so did the URL.
    '/lab/nobel-brain-drain': { redirect: { to: '/lab/born-here-won-there', statusCode: 301 } },

    // Drupal article bodies reference inline images by their site-relative
    // path (/sites/default/files/...), which only exists on the Drupal host —
    // proxy them through so they load same-origin on the apex.
    '/sites/default/files/**': {
      proxy: 'https://drupal.madsnorgaard.net/sites/default/files/**',
      swr: 86400,
    },
    // /subject and /series have no photo-site equivalent (they 404 there): keep the
    // pages working but noindex them so they stop showing as thin, un-indexed duplicates.
    '/subject/**': { robots: false },
    '/stories': { robots: false },
    '/stories/**': { robots: false },
    '/series/**': { robots: false },

    // Event wall (Cold Turkey): short SWR on reads, NEVER cache the writes.
    '/api/event/photos/**': { swr: 120 },
    '/api/event/sets': { swr: 600 },
    '/api/event/photo/**': { swr: 60 },
    '/api/event/top': { swr: 300 },
    '/api/event/like': { swr: false, cache: false },
    '/api/event/there': { swr: false, cache: false },
    // No caching: the same path serves GET (notes list) and POST (submit);
    // caching the path wraps the POST and eats its body before readBody runs.
    '/api/event/notes': { swr: false, cache: false },
    '/api/event/favourites-zip': { swr: false, cache: false },

    // OG cards set their own Cache-Control; the /** swr rule must not cache
    // them — a transient WP failure would freeze the fallback redirect for
    // every share of that photo until the cache expired.
    '/og/**': { swr: false, cache: false },
    // Same for the default card: the catch-all page cache below serialises a
    // binary body to JSON, which is what production served at /og-image.png.
    '/og-image.png': { swr: false, cache: false },
    '/_ipx/**': { swr: false, cache: false },

    // WP-backed routes cache upstream in wpFetch, which never stores a failed
    // response. A page-level cache here would keep an empty answer from a WP
    // blip for five minutes, so these recompute from the upstream cache.
    '/api/wp/**': { swr: false, cache: false },
    '/api/photo/**': { swr: 300 },

    '/**': {
      swr: 300, // cache rendered pages for 5 minutes, revalidate in background
      headers: {
        'X-Frame-Options': 'SAMEORIGIN',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        // CSP: allow Nuxt SSR inline scripts, Google Fonts, self for everything else
        'Content-Security-Policy': [
          "default-src 'self'",
          // w.soundcloud.com: the SoundCloud Widget API (player/api.js) that
          // drives the Cold Turkey mix player's play/pause.
          "script-src 'self' 'unsafe-inline' https://analytics.theazanianprepper.online https://w.soundcloud.com",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com",
          // https: covers YouTube poster thumbnails from i.ytimg.com
          "img-src 'self' data: https:",
          // fonts.googleapis.com: the browser preloads the fonts stylesheet
          // as a fetch, which connect-src governs (style-src alone still
          // logged a violation on every page).
          "connect-src 'self' https://analytics.theazanianprepper.online https://fonts.googleapis.com",
          // SoundCloud widget (Cold Turkey mix player); youtube-nocookie for the
          // click-to-load VideoEmbed player on article pages
          "frame-src https://w.soundcloud.com https://www.youtube-nocookie.com",
          "frame-ancestors 'none'",
          "base-uri 'self'",
          "form-action 'self'",
          "upgrade-insecure-requests",
        ].join('; '),
      },
    },
  },

  nitro: {
    // Ensure server routes can reach internal Docker services
    routeRules: {
      '/api/**': { cors: false },
    },
    // @resvg/resvg-js uses native Node bindings — must not be bundled
    externals: {
      external: ['@resvg/resvg-js'],
    },
  },
})
