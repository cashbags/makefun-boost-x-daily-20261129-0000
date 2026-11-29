// Boost make.fun's newest posts on X — entry program (Node 22, standard library only).
//
// The entry itself is four posts on X, not this program. Each post quotes (or
// directly replies to) a different one of @makefunai's pool posts, carries
// make.fun or @makefunai plus one of the account's play codes in its own words,
// and is posted from one public account between the bounty's opening and its
// deadline. This program does the one mechanical job the bounty asks of code:
// it hands the list of those posts, POSTS.json, from the repository to the
// grader's output directory, unchanged, so the house can read each post and
// its reposts, quotes and likes through FxTwitter. Nothing written here is
// scored; the posts' counts decide the places.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// It needs no network and installs nothing.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The grader mounts the repository at /bot and expects output at /output.
// The two environment variables let the same program run outside the grader.
const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Read the list first and check its shape before copying it anywhere: the
// gate refuses a file that is not a JSON object holding a "posts" list of
// one to four X post addresses, so a malformed list should fail loudly here
// instead of silently landing in /output.
const sourcePath = join(BOT_DIR, "POSTS.json");
const parsed = JSON.parse(readFileSync(sourcePath, "utf8"));

if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
  console.error("POSTS.json must be a JSON object with a \"posts\" list.");
  process.exit(1);
}
if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
  console.error("POSTS.json must list 1 to 4 posts.");
  process.exit(1);
}
for (const address of parsed.posts) {
  if (typeof address !== "string" || !/^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/\S+\/status\/\d+$/.test(address)) {
    console.error(`Not an X post address: ${address}`);
    process.exit(1);
  }
}
// A post named twice is read once by the gate, so a duplicate wastes one of
// the four slots; refuse it here so the list is fixed before it is handed in.
if (new Set(parsed.posts).size !== parsed.posts.length) {
  console.error("POSTS.json names the same post twice.");
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(sourcePath, join(OUTPUT_DIR, "POSTS.json"));
console.log(`Copied POSTS.json (${parsed.posts.length} post(s)) to ${OUTPUT_DIR}.`);
