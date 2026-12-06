// A1 grammar path content (all hand-written; see a1ContentA/B). Types and helpers live in a1Types.
import { UNITS_A } from "./a1ContentA";
import { UNITS_B } from "./a1ContentB";
import type { A1Unit } from "./a1Types";

export * from "./a1Types";
export const A1_UNITS: A1Unit[] = [...UNITS_A, ...UNITS_B];
