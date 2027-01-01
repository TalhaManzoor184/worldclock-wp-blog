import { base } from './wordpress.js';
/** Opens a page the way a visitor would and warns if it does not load. */
export async function openPublic(url) {
  for (const u of [url, `${base}/`]) {
    try {
      const res = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) WordTimezoneBlogCheck/1.0', Accept: 'text/html' }, signal: AbortSignal.timeout(20000) });
      const html = await res.text();
      const noindex = /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html);
      console.log(`visitor view: ${u} -> ${res.status}, title: ${html.match(/<title>([^<]*)/)?.[1] ?? 'none'}${noindex ? ', NOINDEX' : ''}, canonical: ${html.match(/rel=["']canonical["'] href=["']([^"']+)/)?.[1] ?? 'none'}`);
      if (!res.ok) console.log(`::warning::Visitors get ${res.status} at ${u}`);
      if (noindex) console.log(`::warning::${u} tells Google not to index it`);
    } catch (e) { console.log(`::warning::${u}: ${e.cause?.code ?? e.message}`); }
  }
}
