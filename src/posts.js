import { readFile, readdir } from 'node:fs/promises';
import matter from 'gray-matter';
import { marked } from 'marked';

export const SITE = 'https://word-timezone.com';
const json = async (f, fallback) => { try { return JSON.parse(await readFile(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return fallback; throw e; } };
export const loadPublished = () => json('data/published.json', []);

/** All posts, oldest first. File name: posts/YYYY-MM-DD-<slug>.md */
export async function loadPosts() {
  const files = (await readdir('posts')).filter(f => f.endsWith('.md')).sort();
  return Promise.all(files.map(async file => {
    const { data, content } = matter(await readFile(`posts/${file}`, 'utf8'));
    const m = file.match(/^(\d{4}-\d{2}-\d{2})-([a-z0-9-]+)\.md$/);
    return { file, date: m?.[1], slug: m?.[2], ...data, body: content.trim() };
  }));
}

const block = (name, html, attrs) => `<!-- wp:${name}${attrs ? ' ' + JSON.stringify(attrs) : ''} -->\n${html}\n<!-- /wp:${name} -->`;
const inline = tokens => marked.Parser.parseInline(tokens);

/** Markdown to Gutenberg blocks, so the post opens as normal editable blocks in WordPress. */
export const toHtml = md => marked.lexer(md, { gfm: true }).filter(t => t.type !== 'space').map(t => {
  if (t.type === 'heading') return block('heading', `<h${t.depth} class="wp-block-heading">${inline(t.tokens)}</h${t.depth}>`, t.depth === 2 ? undefined : { level: t.depth });
  if (t.type === 'paragraph') return block('paragraph', `<p>${inline(t.tokens)}</p>`);
  if (t.type === 'list') {
    const tag = t.ordered ? 'ol' : 'ul';
    const items = t.items.map(i => {
      if (i.tokens.some(x => x.type === 'list')) throw new Error('nested lists are not supported');
      return block('list-item', `<li>${i.tokens.map(x => inline(x.tokens ?? [])).join(' ')}</li>`);
    });
    return block('list', `<${tag} class="wp-block-list">${items.join('\n')}</${tag}>`, t.ordered ? { ordered: true } : undefined);
  }
  if (t.type === 'table') {
    const row = (cells, tag) => `<tr>${cells.map(c => `<${tag}>${inline(c.tokens)}</${tag}>`).join('')}</tr>`;
    return block('table', `<figure class="wp-block-table"><table class="has-fixed-layout"><thead>${row(t.header, 'th')}</thead><tbody>${t.rows.map(r => row(r, 'td')).join('')}</tbody></table></figure>`, { hasFixedLayout: true });
  }
  throw new Error(`unsupported Markdown: ${t.type}`);
}).join('\n\n');

export const words = md => md.replace(/\]\([^)]*\)/g, ']').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;

export async function problems(post, all) {
  const out = [];
  const need = (ok, msg) => { if (!ok) out.push(msg); };
  const len = (k, a, b) => need(typeof post[k] === 'string' && post[k].length >= a && post[k].length <= b, `${k}: ${a}-${b} characters needed, got ${post[k]?.length ?? 'nothing'}`);
  const kw = String(post.focus_keyword ?? '').toLowerCase(), has = s => String(s ?? '').toLowerCase().includes(kw);
  need(has(post.title) && has(post.description) && has(post.body.slice(0, 600)), 'focus_keyword must be in the title, description and introduction');
  need([...post.body.matchAll(/^## (.+)$/gm)].some(m => has(m[1])), 'focus_keyword must be in one H2');
  need(post.secondary_keywords?.length >= 4 && post.secondary_keywords.length <= 8, 'secondary_keywords: 4-8 needed');
  const faq = post.body.split(/^## Frequently asked questions$/m)[1]?.split(/^## /m)[0].match(/^### /gm)?.length ?? 0;
  need(faq >= 5 && faq <= 7, `FAQ: 5-7 questions needed, got ${faq}`);
  need(post.slug, 'file name must be YYYY-MM-DD-slug.md');
  len('title', 40, 60); len('description', 140, 160); len('search_intent', 10, 200); len('image_prompt', 40, 600); len('category', 3, 40); len('focus_keyword', 3, 60);
  len('image_headline', 5, 48); len('image_subline', 5, 80);
  need(Array.isArray(post.tags) && post.tags.length >= 2 && post.tags.length <= 6, 'tags: 2-6 needed');
  need(all.filter(p => p.slug === post.slug).length === 1, 'slug is used by another post');
  need(words(post.body) >= 1100, `body too short: ${words(post.body)} words`);
  need(!/^# /m.test(post.body), 'no H1 in the body (WordPress prints the title)');
  need(/^## Sources/m.test(post.body), 'missing "## Sources"');
  try { toHtml(post.body); } catch (e) { out.push(e.message); }
  need(!/<script|<iframe/i.test(post.body), 'no scripts or iframes');
  const links = await json('data/site-links.json');
  const ok = new Set([...links.paths, ...links.countries.flatMap(c => [`/timezone/${c}`, `/holidays/${c}`])]);
  const mine = new Set((await loadPublished()).map(p => p.url));
  let internal = 0;
  for (const [, url] of post.body.matchAll(/\]\((\S+?)\)/g)) {
    need(url.startsWith('https://'), `link must be a full https URL: ${url}`);
    if (!url.startsWith(SITE)) continue;
    internal++;
    need(mine.has(url) || ok.has(url.slice(SITE.length) || '/'), `not a known site page: ${url}`);
  }
  need(internal >= 2, 'needs at least 2 links to site tools');
  return out;
}
