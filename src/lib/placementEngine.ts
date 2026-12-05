import { LEVELS, type Level } from "@/data/levels";
import {
  PLACEMENT_QUESTIONS,
  type PlacementCategory,
  type PlacementQuestion,
} from "@/data/placementQuestions";

export const MIN_QUESTIONS = 20;
export const MAX_QUESTIONS = 25;
/** Correct answers in a row that move the test one level up. */
export const CLIMB_STREAK = 2;
/** Accuracy needed on the target level. */
export const PASS_RATE = 0.7;
/** Lower levels may slip a little, but must stay consistent. */
const LOWER_RATE = 0.6;
const MIN_TARGET_ASKED = 3;
const MIN_LOWER_ASKED = 2;

export const CATEGORY_ORDER: PlacementCategory[] = ["grammar", "vocabulary", "adj_adv"];

export type Answered = {
  id: string;
  level: Level;
  category: PlacementCategory;
  /** -1 means "skipped". */
  choice: number;
  correct: boolean;
};

/** Level the ladder is on after replaying the answers: 2 right = up, 1 wrong = down. */
export function ladder(history: Answered[]): { level: Level; streak: number } {
  let at = 0;
  let streak = 0;
  for (const a of history) {
    if (a.correct) {
      streak++;
      if (streak >= CLIMB_STREAK && at < LEVELS.length - 1) {
        at++;
        streak = 0;
      }
    } else {
      at = Math.max(0, at - 1);
      streak = 0;
    }
  }
  return { level: LEVELS[at], streak };
}

type Rng = () => number;

function pick<T>(list: T[], rng: Rng): T | undefined {
  return list[Math.floor(rng() * list.length)];
}

/**
 * Next question: current ladder level, categories rotated grammar → vocabulary →
 * adj/adv, never repeating a question. Falls back to the other categories, then to
 * the nearest levels, if a slot is empty.
 */
export function nextQuestion(
  history: Answered[],
  rng: Rng = Math.random,
  pool: PlacementQuestion[] = PLACEMENT_QUESTIONS,
): PlacementQuestion | null {
  const used = new Set(history.map((h) => h.id));
  const free = pool.filter((q) => !used.has(q.id));
  const { level } = ladder(history);
  const wanted = CATEGORY_ORDER[history.length % CATEGORY_ORDER.length];
  const at = LEVELS.indexOf(level);
  const order = [at, ...LEVELS.flatMap((_, d) => (d ? [at - d, at + d] : []))].filter(
    (i) => i >= 0 && i < LEVELS.length,
  );
  for (const i of order) {
    const here = free.filter((q) => q.level === LEVELS[i]);
    const exact = here.filter((q) => q.category === wanted);
    const chosen = pick(exact.length ? exact : here, rng);
    if (chosen) return chosen;
  }
  return null;
}

export type BandStats = {
  level: Level;
  asked: number;
  correct: number;
  rate: number;
  /** Categories with at least one correct answer on this band. */
  categoriesCorrect: number;
  categoriesAsked: number;
};

export function bandStats(history: Answered[]): BandStats[] {
  return LEVELS.map((level) => {
    const rows = history.filter((h) => h.level === level);
    const correct = rows.filter((h) => h.correct).length;
    return {
      level,
      asked: rows.length,
      correct,
      rate: rows.length ? correct / rows.length : 0,
      categoriesCorrect: new Set(rows.filter((h) => h.correct).map((h) => h.category)).size,
      categoriesAsked: new Set(rows.map((h) => h.category)).size,
    };
  });
}

/**
 * Walks up from A1. A band becomes the result only with enough answers, ≥70%
 * accuracy and correct answers spread over at least two categories, so one lucky
 * hard question cannot inflate the level. Bands below must stay consistent (≥60%).
 */
export function placementLevel(history: Answered[]): Level {
  let result: Level = "A1";
  for (const b of bandStats(history)) {
    const spread = b.categoriesCorrect >= Math.min(2, b.categoriesAsked);
    if (b.asked >= MIN_TARGET_ASKED && b.rate >= PASS_RATE && spread) {
      result = b.level;
    } else if (b.asked >= MIN_LOWER_ASKED && b.rate >= LOWER_RATE) {
      continue;
    } else {
      break;
    }
  }
  return result;
}

/** True when the result still sits on a boundary and deserves confirmation questions. */
export function isBorderline(history: Answered[]): boolean {
  const result = placementLevel(history);
  const stats = bandStats(history);
  const at = LEVELS.indexOf(result);
  const here = stats[at];
  const above = stats[at + 1];
  if (here.asked < 4) return true;
  if (here.rate < 0.75) return true;
  return !!above && above.asked >= 2 && above.rate >= 0.5;
}

/** 20 questions minimum, up to 25 when the level is still unclear. */
export function isFinished(history: Answered[]): boolean {
  if (history.length >= MAX_QUESTIONS) return true;
  if (history.length < MIN_QUESTIONS) return false;
  return !isBorderline(history);
}

export type CategoryScore = {
  category: PlacementCategory;
  asked: number;
  correct: number;
  /** Rounded percentage, or null when nothing was asked. */
  percent: number | null;
};

export function categoryScores(history: Answered[]): CategoryScore[] {
  return CATEGORY_ORDER.map((category) => {
    const rows = history.filter((h) => h.category === category);
    const correct = rows.filter((h) => h.correct).length;
    return {
      category,
      asked: rows.length,
      correct,
      percent: rows.length ? Math.round((correct / rows.length) * 100) : null,
    };
  });
}

/** The level below, or null for A1. */
export function levelBelow(level: Level): Level | null {
  const i = LEVELS.indexOf(level);
  return i > 0 ? LEVELS[i - 1] : null;
}
