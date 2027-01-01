import { loadPosts, problems, words } from './posts.js';
const all = await loadPosts();
let bad = 0;
for (const p of all) {
  const issues = await problems(p, all);
  bad += issues.length;
  console.log(`${issues.length ? 'FAIL' : 'ok  '} ${p.file} (${words(p.body)} words)`);
  issues.forEach(i => console.log(`     - ${i}`));
}
process.exit(bad ? 1 : 0);
