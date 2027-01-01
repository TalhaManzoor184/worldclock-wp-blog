/** Publishes the posts this repo sent as drafts, and brings data/published.json up to date with WordPress. */
import { writeFile } from 'node:fs/promises';
import { loadPublished } from './posts.js';
import { requireConfig, wp } from './wordpress.js';
import { openPublic } from './public.js';
try {
  requireConfig();
  const done = await loadPublished();
  for (const d of done.filter(d => d.status !== 'publish')) {
    let post = await wp(`/posts/${d.id}?context=edit&_fields=id,link,status`);
    if (post.status === 'draft') post = await wp(`/posts/${d.id}`, { json: { status: 'publish' } });
    Object.assign(d, { status: post.status, url: post.link });
    console.log(`${post.status}: ${post.link}`);
  }
  await writeFile('data/published.json', JSON.stringify(done, null, 2) + '\n');
  for (const d of done.filter(d => d.status === 'publish')) await openPublic(d.url);
} catch (e) { console.log(`::error::${e.message}`); process.exit(1); }
