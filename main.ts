// Boost-X daily 20261211 entry program.
//
// The whole job of this program is deliberately small: read POSTS.json from
// the bot directory, check that it holds a sane list of X post addresses,
// then place an identical copy of those exact bytes into the output
// directory. Nothing is reformatted, sorted, or rewritten along the way, so
// running it twice over the same input always yields the same output file.
//
// Environment:
//   MAKEFUN_BOT_DIR     directory that contains POSTS.json (default ".")
//   MAKEFUN_OUTPUT_DIR  directory the copy is written to (default "/output")
//
// Exit code 0 means the copy landed; anything malformed exits non-zero with
// a short explanation on stderr.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// A post address looks like https://x.com/<handle>/status/<numeric id>.
// twitter.com is accepted as the same address under its older name, and a
// trailing slash is tolerated. Query strings are not: the plain address is
// what the house reads, so anything fancier is treated as a mistake.
const STATUS_URL = /^https:\/\/(?:x\.com|twitter\.com)\/[A-Za-z0-9_]{1,15}\/status\/[0-9]+\/?$/;

// Upper bound from the bounty rules: at most four posts, one per pool post.
const MAX_POSTS = 4;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// Pull the two directories out of the environment, falling back to the
// defaults the harness uses when the variables are absent or empty.
function directories(): { botDir: string; outputDir: string } {
  const botDir = process.env.MAKEFUN_BOT_DIR || ".";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  return { botDir, outputDir };
}

// Validate the parsed JSON shape. The file must be an object whose "posts"
// field is an array of unique, non-empty status URLs, no more than four.
// An empty array is allowed here: it is the state of the repo before the
// four quote posts are published and their addresses filled in.
function checkPosts(value: unknown): string[] {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    fail("POSTS.json must contain a JSON object");
  }
  const posts = (value as Record<string, unknown>).posts;
  if (!Array.isArray(posts)) {
    fail('POSTS.json must have a "posts" array');
  }
  if (posts.length > MAX_POSTS) {
    fail(`"posts" holds ${posts.length} entries, more than the ${MAX_POSTS} allowed`);
  }
  const seen = new Set<string>();
  for (const entry of posts) {
    if (typeof entry !== "string" || entry.trim() === "") {
      fail("every entry in \"posts\" must be a non-empty string");
    }
    if (!STATUS_URL.test(entry)) {
      fail(`"${entry}" is not an X status URL`);
    }
    // Compare without a trailing slash, so the same post written two ways
    // still counts as the duplicate it is.
    const key = entry.replace(/\/$/, "");
    if (seen.has(key)) {
      fail(`"${entry}" appears more than once in "posts"`);
    }
    seen.add(key);
  }
  return posts as string[];
}

function main(): void {
  const { botDir, outputDir } = directories();
  const sourcePath = join(botDir, "POSTS.json");

  // Read the raw bytes first and keep them untouched: the output has to be
  // byte-for-byte the same file, so validation works on a decoded view of
  // the buffer while the buffer itself is what gets written back out.
  let raw: Buffer;
  try {
    raw = readFileSync(sourcePath);
  } catch {
    fail(`cannot read ${sourcePath}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.toString("utf8"));
  } catch {
    fail("POSTS.json is not valid JSON");
  }

  const posts = checkPosts(parsed);

  // Make sure the output directory exists, then drop the exact bytes in.
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "POSTS.json"), raw);

  console.log(`copied POSTS.json (${posts.length} post${posts.length === 1 ? "" : "s"}) to ${outputDir}`);
}

main();
