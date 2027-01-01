/**
 * Sends the oldest unsent post in posts/ to WordPress, one per run, so a backlog never goes out in one burst.
 * --preview builds every post into out/ and sends nothing.
 */
import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import { loadPosts, loadPublished, problems, toHtml } from './posts.js';
import { renderImage } from './image.js';
import { openPublic } from './public.js';
import { findBySlug, requireConfig, termId, wp } from './wordpress.js';

const image = p => renderImage({ headline: p.image_headline, subline: p.image_subline, category: p.category });

async function main() {
  const all = await loadPosts();
  if (process.argv.includes('--preview')) {
    await mkdir('out', { recursive: true });
    for (const p of all) {
      await writeFile(`out/${p.slug}.png`, await image(p));
      await writeFile(`out/${p.slug}.html`, `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>${p.title}</title><style>body{font:18px/1.6 Georgia,serif;max-width:720px;margin:40px auto;padding:0 16px;background:#F7F1E5;color:#1F1B16}img{width:100%}figure{margin:0;overflow-x:auto}table{border-collapse:collapse}td,th{border:1px solid #bbb;padding:6px 10px;text-align:left}a{color:#B4421C}</style><img src="${p.slug}.png"><h1>${p.title}</h1>${toHtml(p.body)}`);
    }
    return console.log(`Previewed ${all.length} post(s) in out/`);
  }

  const done = await loadPublished();
  const waiting = all.filter(p => !done.some(d => d.slug === p.slug));
  if (!waiting.length) return console.log('Nothing to send.');
  requireConfig();
  const status = process.env.POST_STATUS?.trim() || 'draft';
  if (!['draft', 'publish'].includes(status)) throw new Error(`POST_STATUS must be draft or publish, got "${status}"`);

  const p = waiting[0];
  const issues = await problems(p, all);
  if (issues.length) throw new Error(`${p.file}: ${issues.join('; ')}`);

  let post = await findBySlug(p.slug);
  if (post) console.log('Already in WordPress; recording it.');
  else {
    const categories = [await termId('categories', p.category)];
    const tags = [];
    for (const t of p.tags) tags.push(await termId('tags', t));
    const media = await wp('/media', {
      method: 'POST', body: await image(p),
      headers: { 'Content-Type': 'image/png', 'Content-Disposition': `attachment; filename="${p.slug}.png"` },
    });
    await wp(`/media/${media.id}`, { json: { alt_text: p.image_headline } });
    post = await wp('/posts', { json: {
      title: p.title, slug: p.slug, content: toHtml(p.body), excerpt: p.description, status, categories, tags, featured_media: media.id,
      // Used only when wordpress/wtz-autoblog-seo.php is installed; WordPress ignores unknown keys
      meta: { _yoast_wpseo_metadesc: p.description, _yoast_wpseo_focuskw: p.focus_keyword, rank_math_description: p.description, rank_math_focus_keyword: p.focus_keyword },
    } });
  }
  done.push({ slug: p.slug, id: post.id, url: post.link, status: post.status, sent: new Date().toISOString().slice(0, 10) });
  await writeFile('data/published.json', JSON.stringify(done, null, 2) + '\n');
  if (post.status === 'publish') await openPublic(post.link);
  const line = `${post.status}: ${p.title} ${post.link} (${waiting.length - 1} still waiting)`;
  console.log(line);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, line + '\n');
}
main().catch(e => { console.log(`::error::${e.message}`); process.exit(1); });
