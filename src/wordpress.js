/** Small WordPress REST client. Logs in with an Application Password. */
const env = n => process.env[n]?.trim() ?? '';
export const base = env('WP_URL').replace(/\/+$/, '');

export function requireConfig() {
  const missing = ['WP_URL', 'WP_USER', 'WP_APP_PASSWORD'].filter(n => !env(n));
  if (missing.length) throw new Error(`Not set in GitHub > Settings > Secrets and variables > Actions: ${missing.join(', ')}`);
  if (!base.startsWith('https://')) throw new Error('WP_URL must start with https://');
}

export async function wp(path, { json, headers, ...init } = {}, attempt = 1) {
  const res = await fetch(`${base}/wp-json/wp/v2${path}`, {
    ...init,
    ...(json && { method: 'POST', body: JSON.stringify(json) }),
    headers: {
      Authorization: 'Basic ' + Buffer.from(`${env('WP_USER')}:${env('WP_APP_PASSWORD').replace(/\s+/g, '')}`).toString('base64'),
      'User-Agent': 'Mozilla/5.0 (compatible; WordTimezoneBlog/1.0; +https://word-timezone.com)',
      Accept: 'application/json', ...(json && { 'Content-Type': 'application/json' }), ...headers,
    },
  });
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { /* HTML error page */ }
  if (res.ok && data !== undefined) return data;
  // Only reads are retried: repeating a write could create the same post twice
  const isRead = !json && (init.method ?? 'GET') === 'GET';
  if (isRead && attempt < 3 && (res.status >= 500 || res.status === 429)) {
    await new Promise(r => setTimeout(r, 4000 * attempt));
    return wp(path, { headers, ...init }, attempt + 1);
  }
  const hint = res.status === 401 ? ' (check WP_USER and WP_APP_PASSWORD, and the .htaccess line in the README)'
    : data === undefined ? ' (not JSON: wrong WP_URL, or a firewall page)' : '';
  throw new Error(`WordPress ${path.split('?')[0]} returned ${res.status}: ${data?.message ?? ''}${hint}`);
}

export async function termId(tax, name) {
  const same = t => t.name.replace(/&amp;/g, '&').toLowerCase() === name.toLowerCase();
  const hit = (await wp(`/${tax}?search=${encodeURIComponent(name)}&per_page=100&_fields=id,name`)).find(same);
  return hit?.id ?? (await wp(`/${tax}`, { json: { name } })).id;
}

export const findBySlug = async slug =>
  (await wp(`/posts?slug=${encodeURIComponent(slug)}&status=publish,future,draft,pending,private&context=edit&_fields=id,link,status`))[0];
