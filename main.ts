// make.fun Boost X entry: hands the four quote posts to the judge.
// Node stdlib only, no network. Reads POSTS.json, validates it, and
// copies it into the output directory with a count file.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join, resolve } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR || ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "out";

const postsPath = resolve(botDir, "POSTS.json");
const raw = readFileSync(postsPath, "utf8");
const data = JSON.parse(raw);

if (!data || typeof data !== "object" || !Array.isArray(data.posts)) {
  console.error("POSTS.json must be an object with a posts array");
  process.exit(1);
}

const posts = data.posts;
if (posts.length < 1 || posts.length > 4) {
  console.error(`Expected 1-4 posts, got ${posts.length}`);
  process.exit(1);
}

const pattern = /^https:\/\/(x\.com|twitter\.com)\/[^\/]+\/status\/\d+$/;
const ids = new Set();
for (const url of posts) {
  if (typeof url !== "string" || !pattern.test(url)) {
    console.error(`Invalid post URL: ${url}`);
    process.exit(1);
  }
  const id = url.split("/status/")[1];
  if (ids.has(id)) {
    console.error(`Duplicate post ID: ${id}`);
    process.exit(1);
  }
  ids.add(id);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(postsPath, join(outDir, "POSTS.json"));
writeFileSync(join(outDir, "posts.count.txt"), String(posts.length));
console.log(`Entry ready: ${posts.length} posts handed in.`);
