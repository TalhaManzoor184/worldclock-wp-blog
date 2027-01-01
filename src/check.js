/** Connection test. Publishes nothing. */
import { base, requireConfig, wp } from './wordpress.js';
try {
  requireConfig();
  const me = await wp('/users/me?context=edit');
  console.log(`Logged in to ${base} as "${me.name}"`);
  const lacking = ['publish_posts', 'upload_files', 'manage_categories'].filter(c => !me.capabilities?.[c]);
  if (lacking.length) throw new Error(`This user lacks: ${lacking.join(', ')}. Use an Editor or Administrator.`);
  console.log('All good.');
} catch (e) { console.log(`::error::${e.message}`); process.exit(1); }
