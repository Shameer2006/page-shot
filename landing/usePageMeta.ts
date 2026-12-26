import {useEffect} from 'react';
import {SITE_URL, VIDEO_DURATION_LABEL, VIDEO_SRC, VIDEO_UPLOAD_DATE} from './config';
import routesMeta from './routesMeta.json';

export interface RouteMetaEntry {
  title: string;
  description: string;
  canonicalPath: string;
  robots: string;
  includeInSitemap: boolean;
  priority: string;
  changefreq: string;
  h1: string;
  lead: string;
  links: Array<{href: string; label: string}>;
}

const META_MAP = routesMeta as Record<string, RouteMetaEntry>;

/**
 * Normalizes a pathname and always strips query strings (?ref, ?mode, ?daily)
 * and hashes so canonical tags remain clean and deduplicated.
 */
export function normalizeRoutePath(rawPath: string): string {
  const clean = rawPath.split('?')[0].split('#')[0] || '/';
  if (clean === '/') return '/';
  return clean.replace(/\/+$/, '');
}

export function getRouteMeta(rawPath: string): RouteMetaEntry {
  const path = normalizeRoutePath(rawPath);
  if (META_MAP[path]) return META_MAP[path];
  return META_MAP['/404'];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Keeps document.title, canonical (without ?ref, ?mode, ?daily), robots,
 * OG/Twitter tags, and conditional VideoObject JSON-LD synced during SPA navigation.
 */
export function usePageMeta(pathname: string) {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const meta = getRouteMeta(pathname);
    const canonicalUrl = `${SITE_URL}${meta.canonicalPath}`;
    const ogImageUrl = `${SITE_URL}/og-image.png`;

    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', meta.robots);
    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:image', ogImageUrl);

    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:image', ogImageUrl);

    // VideoObject JSON-LD is added ONLY when a real video exists.
    const existingVideoLd = document.getElementById('lbd-video-jsonld');
    if (VIDEO_SRC && meta.canonicalPath === '/') {
      const ld = {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: 'Last Bench Duel — See a duel in 30 seconds',
        description:
          'Quick 30-second gameplay overview showing how to flip a book page, draw a stick-figure fighter, shoot, and erase your rival.',
        thumbnailUrl: ogImageUrl,
        duration: VIDEO_DURATION_LABEL === '0:30' ? 'PT30S' : 'PT30S',
        uploadDate: VIDEO_UPLOAD_DATE,
        contentUrl: VIDEO_SRC.startsWith('http')
          ? VIDEO_SRC
          : `${SITE_URL}${VIDEO_SRC}`,
      };
      const script = existingVideoLd ?? document.createElement('script');
      script.id = 'lbd-video-jsonld';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(ld);
      if (!existingVideoLd) document.head.appendChild(script);
    } else if (existingVideoLd) {
      existingVideoLd.remove();
    }
  }, [pathname]);
}
