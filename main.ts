/**
 * Funniest Excuse for Sleeping Through Your Alarm.
 *
 * The entry is one line of text. The program keeps a small pool of candidate
 * excuses and picks one deterministically: it scores each line on the things
 * the judge rewards (a setup and a payoff inside one breath, a fresh angle
 * rather than a dead phone, a believable half-asleep detail, and no wasted
 * words at 140 characters), then writes the winner to /output/entry.txt.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  text: string;
  /** Freshness: the excuse must not lean on a dead battery or a broken alarm. */
  stock: boolean;
  /** A detail a person could only blurt out while still half in the dream. */
  detail: number;
};

const CANDIDATES: Candidate[] = [
  {
    text: "I did hear it, but I was dreaming I'd already gotten up and it felt rude to interrupt him.",
    stock: false,
    detail: 3,
  },
  {
    text: "Alarm went off in the middle of a dream where I was already at work, so I let that guy take the meeting.",
    stock: false,
    detail: 2,
  },
  {
    text: "I snoozed it and went straight back to a dream about getting ready, and honestly that version of me was dressed first.",
    stock: false,
    detail: 2,
  },
  {
    text: "My phone was on the desk and I was under a cat, so physics was against me.",
    stock: true,
    detail: 1,
  },
];

const LIMIT = 140;

/** Longer odd words are wasted breath in one line; shorter lands harder. */
function tightness(text: string): number {
  const words = text.trim().split(/\s+/);
  const long = words.filter((w) => w.length > 11).length;
  return 4 - Math.min(4, long);
}

function score(c: Candidate): number {
  const text = c.text.trim();
  if (text.length === 0 || text.length > LIMIT) return -1;
  let s = c.detail * 3 + tightness(text);
  if (c.stock) s -= 6; // the brief punishes the stock excuse hardest
  // A comma-delimited setup that turns on "but" reads as a setup and a payoff.
  if (/,\s*but\s/i.test(text)) s += 2;
  return s;
}

function pick(pool: Candidate[]): string {
  let best = pool[0];
  let bestScore = score(best);
  for (const c of pool.slice(1)) {
    const s = score(c);
    const shorter = c.text.trim().length < best.text.trim().length;
    if (s > bestScore || (s === bestScore && shorter)) {
      best = c;
      bestScore = s;
    }
  }
  return best.text.trim();
}

const line = pick(CANDIDATES);

if (line.length < 1 || line.length > LIMIT) {
  throw new Error(`excuse out of bounds: ${line.length} chars`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), line + "\n", "utf8");
