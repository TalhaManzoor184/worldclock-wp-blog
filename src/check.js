/** Connection test: first the address, then the login. Publishes nothing. */
import { base, requireConfig, wp } from './wordpress.js';

async function probe(url) {
  try {
    const res = await fetch(`${url}/wp-json/`, { headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (compatible; WordTimezoneBlog/1.0; +https://word-timezone.com)' }, signal: AbortSignal.timeout(20000) });
    const text = await res.text();
    let site; try { site = JSON.parse(text); } catch { /* not JSON */ }
    const isWp = Array.isArray(site?.namespaces);
    console.log(`${url}/wp-json/ -> ${res.status}, ${isWp ? `WordPress "${site.name}", home ${site.home}` : 'not a WordPress API'}`);
    return isWp && site;
  } catch (e) { console.log(`${url}/wp-json/ -> ${e.cause?.code ?? e.message}`); return false; }
}

try {
  if (!base) requireConfig();
  const site = await probe(base);
  if (!site) {
    // Say what is at this address and at the likeliest correct ones
    await probe(`${base}e`);
    for (const url of [`${base}/`, `${base}/?rest_route=/`, `${base}/wp-login.php`, `${base}e/`, `${base}e/wp-login.php`]) {
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
        const html = await res.text();
        console.log(`${url} -> ${res.status}${res.redirected ? ` (moved to ${res.url})` : ''}, WordPress signs: ${/wp-content|wp-includes|"namespaces"/.test(html)}, API link: ${html.match(/rel=["']https:\/\/api\.w\.org\/["'] href=["']([^"']+)/)?.[1] ?? 'none'}`);
      } catch (e) { console.log(`${url} -> ${e.cause?.code ?? e.message}`); }
    }
  }
  if (!site) throw new Error(`WP_URL (${base}) does not open a WordPress API. Use the address before /wp-admin.`);
  if (!site.authentication?.['application-passwords']) console.log('::warning::WordPress does not list Application Passwords; a security plugin may have turned them off.');
  requireConfig();
  const me = await wp('/users/me?context=edit');
  console.log(`Logged in to ${base} as "${me.name}"`);
  const lacking = ['publish_posts', 'upload_files', 'manage_categories'].filter(c => !me.capabilities?.[c]);
  if (lacking.length) throw new Error(`This user lacks: ${lacking.join(', ')}. Use an Editor or Administrator.`);
  console.log('All good.');
} catch (e) { console.log(`::error::${e.message}`); process.exit(1); }
