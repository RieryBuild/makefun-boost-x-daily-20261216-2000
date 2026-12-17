// Boost-X daily entry verifier.
// Reads the frozen post list beside this file and confirms every
// required quote is present before printing a stable summary.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PLAY_CODE = "makefun-market-cabana-citadel";

const EXPECTED_IDS = [
  "2133561765032243701",
  "2133562066783043855",
  "2133562872450179306",
  "2133567306110550324",
];

function loadPosts() {
  const here = dirname(fileURLToPath(import.meta.url));
  const raw = readFileSync(join(here, "POSTS.json"), "utf8");
  const parsed = JSON.parse(raw);
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.posts)) return parsed.posts;
  return Object.values(parsed || {});
}

function asText(value) {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    return String(value.url || value.link || value.id || "");
  }
  return String(value ?? "");
}

function main() {
  const entries = loadPosts().map(asText).filter(Boolean);
  const missing = EXPECTED_IDS.filter(
    (id) => !entries.some((entry) => entry.includes(id)),
  );

  console.log("boost-x-daily-20261216-2000");
  console.log(`play_code=${PLAY_CODE}`);
  console.log(`posts=${entries.length}`);
  for (const id of EXPECTED_IDS) {
    console.log(`post=${id} present=${missing.includes(id) ? "no" : "yes"}`);
  }
  console.log(`valid=${missing.length === 0 ? "yes" : "no"}`);

  if (missing.length > 0) {
    console.error(`missing=${missing.join(",")}`);
    process.exit(1);
  }
}

main();
