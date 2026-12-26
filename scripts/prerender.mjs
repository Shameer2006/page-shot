/**
 * Build-time prerenderer for Last Bench Duel.
 * Runs right after `vite build`:
 * - Generates route-specific HTML files under dist/<route>/index.html
 * - Generates dist/404.html (noindex, nofollow)
 * - Generates dist/admin/wall/index.html (noindex, nofollow)
 * - Emits VideoObject JSON-LD ONLY when VIDEO_SRC in landing/config.ts is non-empty
 * - Writes dist/sitemap.xml listing only indexable routes that exist now, with lastmod (IST)
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const SITE_URL = 'https://[YOUR-DOMAIN]';
const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;

const routesMeta = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'landing/routesMeta.json'), 'utf8'),
);

// Read VIDEO_SRC from landing/config.ts so VideoObject is emitted ONLY when a real video exists.
const configSrc = fs.readFileSync(path.join(ROOT, 'landing/config.ts'), 'utf8');
const videoMatch = configSrc.match(/export\s+const\s+VIDEO_SRC\s*=\s*['"`]([^'"`]*)['"`]/);
const VIDEO_SRC = videoMatch ? videoMatch[1].trim() : '';
const uploadMatch = configSrc.match(/export\s+const\s+VIDEO_UPLOAD_DATE\s*=\s*['"`]([^'"`]*)['"`]/);
const VIDEO_UPLOAD_DATE = uploadMatch ? uploadMatch[1].trim() : '2026-12-26';

function getIstDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

const LASTMOD = getIstDate();
const baseHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildNoscriptFallback(meta) {
  const linksHtml = (meta.links || [])
    .map(
      (l) =>
        `<li style="margin:6px 0;"><a href="${escapeHtml(l.href)}" style="color:#1D4ED8;font-weight:bold;">${escapeHtml(l.label)}</a></li>`,
    )
    .join('\n');

  return `<noscript><main style="max-width:720px;margin:24px auto;padding:20px;background:#FDF8EC;color:#2B2B2B;border:2px solid #2B2B2B;border-radius:12px;font-family:sans-serif;line-height:1.5;"><h1>${escapeHtml(meta.h1)}</h1><p>${escapeHtml(meta.lead)}</p>${linksHtml ? `<ul>${linksHtml}</ul>` : ''}</main></noscript>`;
}

function renderRouteHtml(routeKey, meta) {
  const canonicalUrl = `${SITE_URL}${meta.canonicalPath}`;
  let html = baseHtml;

  // Replace <title>
  html = html.replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>${escapeHtml(meta.title)}</title>`,
  );

  // Replace meta description
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
  );

  // Replace robots
  html = html.replace(
    /<meta\s+name="robots"[\s\S]*?\/>/,
    `<meta name="robots" content="${escapeHtml(meta.robots)}" />`,
  );

  // Replace canonical (always clean path with no ?ref, ?mode, ?daily)
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
  );

  // Replace Open Graph tags
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:image"[\s\S]*?\/>/,
    `<meta property="og:image" content="${escapeHtml(OG_IMAGE_URL)}" />`,
  );

  // Replace Twitter tags
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/>/,
    `<meta name="twitter:image" content="${escapeHtml(OG_IMAGE_URL)}" />`,
  );

  // Inject VideoObject JSON-LD ONLY on home page when a real VIDEO_SRC exists.
  if (routeKey === '/' && VIDEO_SRC) {
    const videoLd = {
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: 'Last Bench Duel — See a duel in 30 seconds',
      description:
        'Quick 30-second gameplay overview showing how to flip a book page, draw a stick-figure fighter, shoot, and erase your rival.',
      thumbnailUrl: OG_IMAGE_URL,
      duration: 'PT30S',
      uploadDate: VIDEO_UPLOAD_DATE,
      contentUrl: VIDEO_SRC.startsWith('http')
        ? VIDEO_SRC
        : `${SITE_URL}${VIDEO_SRC}`,
    };
    html = html.replace(
      '</head>',
      `  <script id="lbd-video-jsonld" type="application/ld+json">${JSON.stringify(videoLd)}</script>\n  </head>`,
    );
  }

  // Replace the generic <noscript> block with route-specific crawlable HTML
  // while keeping <div id="root"></div> clean for React mount.
  if (/<noscript>[\s\S]*?<\/noscript>/.test(html)) {
    html = html.replace(/<noscript>[\s\S]*?<\/noscript>/, buildNoscriptFallback(meta));
  } else {
    html = html.replace('</body>', `${buildNoscriptFallback(meta)}\n  </body>`);
  }

  return html;
}

// 1. Write prerendered HTML files for every route
let count = 0;
for (const [routeKey, meta] of Object.entries(routesMeta)) {
  const html = renderRouteHtml(routeKey, meta);
  let targetFile;
  if (routeKey === '/') {
    targetFile = path.join(DIST, 'index.html');
  } else if (routeKey === '/404') {
    targetFile = path.join(DIST, '404.html');
  } else {
    const dir = path.join(DIST, routeKey.replace(/^\/+/, ''));
    fs.mkdirSync(dir, {recursive: true});
    targetFile = path.join(dir, 'index.html');
  }
  fs.writeFileSync(targetFile, html, 'utf8');
  count++;
}

// 2. Write dist/sitemap.xml listing ONLY indexable routes that exist now, with lastmod
const sitemapEntries = Object.entries(routesMeta)
  .filter(([, meta]) => meta.includeInSitemap && !meta.robots.includes('noindex'))
  .map(([routeKey, meta]) => {
    const loc = `${SITE_URL}${routeKey === '/' ? '/' : meta.canonicalPath}`;
    return `  <url>
    <loc>${escapeHtml(loc)}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${escapeHtml(meta.changefreq)}</changefreq>
    <priority>${escapeHtml(meta.priority)}</priority>
  </url>`;
  })
  .join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries}
</urlset>
`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(
  `[prerender] Generated ${count} HTML pages + sitemap.xml (lastmod=${LASTMOD}, VideoObject=${VIDEO_SRC ? 'on' : 'off'})`,
);
