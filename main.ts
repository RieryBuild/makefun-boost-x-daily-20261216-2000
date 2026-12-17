// Boost X daily entry (Node 22, standard library only).
// POSTS.json names the scored X posts; this validates the list and
// copies it to the output directory for the grader to read.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const source = join(botDir, 'POSTS.json');
const parsed: unknown = JSON.parse(readFileSync(source, 'utf8'));
if (typeof parsed !== 'object' || parsed === null || !('posts' in parsed)) {
  console.error('POSTS.json must be an object with a posts list');
  process.exit(1);
}
const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error('posts must hold 1 to 4 addresses');
  process.exit(1);
}
const pattern = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/([0-9]{1,25})$/;
const seen = new Set<string>();
let handle = '';
for (const post of posts) {
  const match = typeof post === 'string' ? pattern.exec(post) : null;
  if (!match) { console.error(`bad post address: ${String(post)}`); process.exit(1); }
  const [, , ownerRaw, id] = match;
  if (seen.has(id)) { console.error(`duplicate post id: ${id}`); process.exit(1); }
  seen.add(id);
  const owner = ownerRaw.toLowerCase();
  if (handle === '') handle = owner;
  if (owner !== handle) { console.error('all posts must come from one account'); process.exit(1); }
}
mkdirSync(outputDir, { recursive: true });
copyFileSync(source, join(outputDir, 'POSTS.json'));
console.log(`validated ${posts.length} posts from @${handle}`);
