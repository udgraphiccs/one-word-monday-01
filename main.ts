// One Word Monday — entry program.
// Writes one original word summing up a Monday to /output/entry.txt,
// for the make.fun bounty "One Word Monday"
// (u-aldy998-one-word-monday-5ee29a92).
//
// The program holds a small pool of crafted candidate words, scores each
// one against the judge's own criteria — a single word about a Monday,
// a feeling a Monday really has that a reader recognises at once, a
// fresh choice rather than the first obvious word, wit or warmth, and
// working on its own with nothing around it — and writes the winner.
// The pick is deterministic: highest score wins, ties go to the shorter
// word, so the program is reproducible and the entry is the same every run.

import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = {
  word: string;
  // Scores 0-2: how squarely the word is about a Monday (2 = the word
  // names a Monday ritual or feeling, 1 = Monday-adjacent, 0 = generic).
  aboutMonday: number;
  // Scores 0-3: how instantly a reader recognises a real Monday feeling
  // in it, with no working-out (3 = at once, 0 = needs explaining).
  instant: number;
  // Scores 0-3: how fresh the choice is (3 = nobody's first reach,
  // 0 = the first obvious word anyone would say).
  fresh: number;
  // Scores 0-2: wit or warmth (2 = a smile in the word itself,
  // 0 = a flat label).
  wit: number;
  // Scores 0-1: works on its own, with no explanation (1 = yes).
  standalone: number;
};

const CANDIDATES: Candidate[] = [
  // The alarm's snooze button: the Monday-morning ritual itself.
  // Instant (everyone has hit it on a Monday), fresh (the first words
  // anyone reaches for are "tired", "ugh" or "coffee"), and warm —
  // nine more minutes is the kindest thing a Monday offers.
  { word: "Snooze", aboutMonday: 2, instant: 3, fresh: 3, wit: 2, standalone: 1 },
  // Monday as a system restart: clever, but a restart belongs to any
  // day, and the word is cooler than it is warm.
  { word: "Reboot", aboutMonday: 2, instant: 2, fresh: 3, wit: 2, standalone: 1 },
  // The Monday inbox avalanche: instantly recognised, but it names a
  // chore rather than a feeling, and carries no wit.
  { word: "Inbox", aboutMonday: 2, instant: 3, fresh: 2, wit: 1, standalone: 1 },
  // "Here we go again" in one word: instantly Monday, but flat and
  // the most obvious shrug in the pool.
  { word: "Again", aboutMonday: 2, instant: 3, fresh: 1, wit: 1, standalone: 1 },
  // The Monday you have to unmute yourself for: fresh and specific,
  // but it needs the meeting to land, so it is less instant.
  { word: "Unmute", aboutMonday: 2, instant: 1, fresh: 3, wit: 1, standalone: 1 },
  // The daily grind restarts: recognisable, but the most worn word
  // for a working day there is.
  { word: "Grind", aboutMonday: 2, instant: 3, fresh: 1, wit: 0, standalone: 1 },
  // The alarm itself: instantly Monday, but a flat label with no wit.
  { word: "Alarm", aboutMonday: 2, instant: 3, fresh: 1, wit: 0, standalone: 1 },
  // The Groundhog Day loop: fresh and witty, but it leans on a film
  // reference, so a reader has to work it out first.
  { word: "Groundhog", aboutMonday: 2, instant: 1, fresh: 3, wit: 1, standalone: 0 },
  // A sigh in word form: honest, but the first sound anyone makes.
  { word: "Sigh", aboutMonday: 2, instant: 2, fresh: 1, wit: 0, standalone: 1 },
  // Flat on every count: a shrug, not a Monday.
  { word: "Blah", aboutMonday: 2, instant: 2, fresh: 1, wit: 0, standalone: 1 },
];

// Score one candidate on the judge's criteria, most important first:
// a single word about a Monday, an instantly recognised feeling,
// freshness, wit or warmth, and standing alone.
function score(candidate: Candidate): number {
  return (
    candidate.aboutMonday +
    candidate.instant +
    candidate.fresh +
    candidate.wit +
    candidate.standalone
  );
}

function pickWinner(candidates: Candidate[]): Candidate {
  let best = candidates[0];
  let bestScore = score(best);
  for (const candidate of candidates.slice(1)) {
    const points = score(candidate);
    // Highest score wins; a tie goes to the shorter, punchier word.
    if (
      points > bestScore ||
      (points === bestScore && candidate.word.length < best.word.length)
    ) {
      best = candidate;
      bestScore = points;
    }
  }
  console.log(`picked ${bestScore}-point word: ${best.word}`);
  return best;
}

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUT_FILE = `${OUT_DIR}/entry.txt`;

// The gate, enforced before anything is written: UTF-8 text of 1 to 16
// characters, not only white space, exactly one word, no trailing
// newline, no surrounding whitespace.
function checkEntry(text: string): void {
  const chars = [...text].length; // code points, matching `wc -m`
  if (chars < 1 || chars > 16) {
    throw new Error(`entry is ${chars} characters, must be 1-16`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("entry has leading or trailing whitespace");
  }
  if (/\s/.test(text)) {
    throw new Error("entry must be a single word with no whitespace");
  }
}

for (const candidate of CANDIDATES) {
  console.log(`  ${score(candidate)} pts: ${candidate.word}`);
}
const winner = pickWinner(CANDIDATES);
checkEntry(winner.word);
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_FILE, winner.word, "utf8");
console.log(`wrote ${[...winner.word].length} chars to ${OUT_FILE}`);
