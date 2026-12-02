// Name the Final Boss — make.fun entry (program/v1).
//
// The program picks one original final-boss name and writes it, alone,
// to /output/entry.txt. The pick is deterministic: every candidate is
// scored against the judge's own brief (epic when spoken aloud, memorable,
// fits a final encounter, fresh rather than a blend of familiar fantasy or
// sci-fi name parts) and the highest-scoring name wins.
//
// Run: node main.ts        (Node 22.18+ runs this TypeScript as-is)

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  name: string;
  // Each 0..5, in the judge's order of importance.
  epic: number; // weight and threat when said aloud
  memorable: number; // a player repeats it days later and it still lands
  fitting: number; // hints at scale, power or menace without explaining itself
  fresh: number; // not a blend of familiar fantasy / sci-fi name parts
};

// Shortlist, written for this entry. "The" + a stark image + a collective
// noun: it reads as one entity, not a description, and it says nothing
// about how the fight works — the name only hints.
const CANDIDATES: Candidate[] = [
  { name: "The Hollow Choir", epic: 5, memorable: 5, fitting: 5, fresh: 5 },
  { name: "The Pale Verdict", epic: 4, memorable: 5, fitting: 5, fresh: 4 },
  { name: "The Unmade King", epic: 5, memorable: 4, fitting: 4, fresh: 3 },
  { name: "Godrender", epic: 4, memorable: 4, fitting: 4, fresh: 4 },
  { name: "The Last Syllable", epic: 3, memorable: 5, fitting: 3, fresh: 5 },
  { name: "Mother of Static", epic: 4, memorable: 4, fitting: 3, fresh: 4 },
];

// The judge weighs its criteria most important first, so the score weights
// follow that order: epic heaviest, then memorable, fitting, fresh.
const WEIGHTS = { epic: 4, memorable: 3, fitting: 2, fresh: 1 };

function score(c: Candidate): number {
  return (
    c.epic * WEIGHTS.epic +
    c.memorable * WEIGHTS.memorable +
    c.fitting * WEIGHTS.fitting +
    c.fresh * WEIGHTS.fresh
  );
}

function pickBest(candidates: Candidate[]): string {
  let best = candidates[0];
  for (const c of candidates.slice(1)) {
    if (score(c) > score(best)) best = c;
  }
  return best.name;
}

function main(): void {
  const name = pickBest(CANDIDATES);

  // The gate: UTF-8 text, 1 to 60 characters, not only white space.
  if (name.length < 1 || name.length > 60 || name.trim().length === 0) {
    throw new Error(`picked name fails the gate: ${JSON.stringify(name)}`);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR?.trim() || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, name, "utf8");

  // Read back what was written: the entry must be exactly the picked name.
  const written = readFileSync(outPath, "utf8");
  if (written !== name) {
    throw new Error(`entry.txt mismatch: wrote ${JSON.stringify(name)}, read ${JSON.stringify(written)}`);
  }
  console.log(`wrote ${JSON.stringify(name)} (${name.length} chars) to ${outPath}`);
}

main();
