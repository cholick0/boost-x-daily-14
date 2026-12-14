// Boost X daily entry (14 Dec 2026 edition) for the make.fun bounty
// boost-x-daily-20261214-2000.
//
// The entry itself is just POSTS.json: up to four X post addresses, each
// a quote or reply aimed at the @makefunai post pool for this edition.
// This program is the deterministic checker around that file. It reads
// POSTS.json from MAKEFUN_BOT_DIR (default: the folder holding this
// file), validates and normalizes every address, and writes the result
// as POSTS.json inside MAKEFUN_OUTPUT_DIR (default: ./out next to this
// file). Output bytes depend only on the input list, so repeated runs
// over the same input produce identical files. Node standard library
// only; no network, no clock, no reads outside the input file.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_POSTS = 4;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// A handle is 1-15 word characters; anything else in the first path
// segment (dots, dashes, percent escapes) is not a real X handle.
const HANDLE_RE = /^[A-Za-z0-9_]{1,15}$/;
// Reserved first segments that are site sections, not accounts. A status
// link never starts with one of these except the /i/web/ form below.
const RESERVED = new Set(["home", "explore", "notifications", "messages", "search", "settings", "login", "signup"]);

function normalizePost(raw: unknown, index: number): string {
  if (typeof raw !== "string" || raw.trim().length === 0) {
    fail(`posts[${index}] must be a non-empty string`);
  }
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    fail(`posts[${index}] is not a valid URL: ${raw}`);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    fail(`posts[${index}] must use http or https`);
  }
  if (url.username !== "" || url.password !== "" || url.port !== "") {
    fail(`posts[${index}] must not carry credentials or a port`);
  }
  const host = url.hostname.toLowerCase();
  if (host !== "x.com" && host !== "twitter.com" && host !== "www.x.com" && host !== "www.twitter.com") {
    fail(`posts[${index}] host must be x.com or twitter.com, got ${host}`);
  }
  // Query strings and fragments (share trackers etc.) are tolerated on
  // input and simply dropped from the normalized form.
  const parts = url.pathname.split("/").filter((p) => p.length > 0);
  // Shape A: /<handle>/status/<digits>
  // Shape B: /i/web/status/<digits>
  if (parts.length === 3 && parts[1] === "status" && /^\d+$/.test(parts[2])) {
    if (!HANDLE_RE.test(parts[0]) || RESERVED.has(parts[0].toLowerCase())) {
      fail(`posts[${index}] has an invalid handle: ${parts[0]}`);
    }
    return `https://x.com/${parts[0]}/status/${parts[2]}`;
  }
  if (parts.length === 4 && parts[0] === "i" && parts[1] === "web" && parts[2] === "status" && /^\d+$/.test(parts[3])) {
    return `https://x.com/i/web/status/${parts[3]}`;
  }
  fail(`posts[${index}] path must look like /<handle>/status/<id>, got ${url.pathname}`);
}

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const botDir = process.env.MAKEFUN_BOT_DIR ? resolve(process.env.MAKEFUN_BOT_DIR) : here;
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ? resolve(process.env.MAKEFUN_OUTPUT_DIR) : join(here, "out");

  const inputPath = join(botDir, "POSTS.json");
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(inputPath, "utf8"));
  } catch (err) {
    fail(`cannot read or parse ${inputPath}: ${(err as Error).message}`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    fail("POSTS.json must contain an object like {\"posts\":[...]}");
  }
  const record = parsed as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (key !== "posts") {
      fail(`POSTS.json has an unexpected field "${key}"; only "posts" is allowed`);
    }
  }
  const posts = record.posts;
  if (!Array.isArray(posts)) {
    fail("POSTS.json field \"posts\" must be an array");
  }
  if (posts.length > MAX_POSTS) {
    fail(`at most ${MAX_POSTS} posts are allowed, got ${posts.length}`);
  }

  const normalized = posts.map((p, i) => normalizePost(p, i));

  // The same post listed twice would waste one of the four slots and
  // likely signals a copy-paste slip, so reject it loudly.
  const seen = new Set<string>();
  for (const entry of normalized) {
    if (seen.has(entry)) {
      fail(`duplicate post after normalization: ${entry}`);
    }
    seen.add(entry);
  }

  // Create the output folder only when it is missing. An existing folder
  // (and whatever the runner keeps in it) is left exactly as found.
  if (!existsSync(outDir)) {
    mkdirSync(outDir, { recursive: true });
  }
  const body = JSON.stringify({ posts: normalized }, null, 2) + "\n";
  writeFileSync(join(outDir, "POSTS.json"), body, "utf8");
  console.log(`wrote ${normalized.length} post(s) to ${join(outDir, "POSTS.json")}`);
}

main();
