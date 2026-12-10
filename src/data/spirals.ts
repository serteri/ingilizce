// Spiral lesson plans by unit slug. Seeded into GrammarUnit.spiralJson (the live source) and
// used as the offline safety net. A unit with an entry here runs on the universal spiral engine.
import { BE_SPIRAL } from "./a1BeSpiral";
import { WORD_ORDER_SPIRAL } from "./a1WordOrderSpiral";
import type { SpiralNode } from "./a1Types";

export const SPIRALS: Record<string, SpiralNode[]> = {
  "a1-word-order": WORD_ORDER_SPIRAL,
  "a1-be": BE_SPIRAL,
};
