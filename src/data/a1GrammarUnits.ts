// A1 grammar path content (all hand-written; see a1ContentA/B). Types and helpers live in a1Types.
import { UNITS_A } from "./a1ContentA";
import { UNITS_B } from "./a1ContentB";
export * from "./a1Types";
import { SPIRALS } from "./spirals";
import type { A1Unit } from "./a1Types";

// Units with a plan in spirals.ts use the universal spiral engine; the rest still use the 3-node flow.
export const A1_UNITS: A1Unit[] = [...UNITS_A, ...UNITS_B].map((u) => (SPIRALS[u.id] ? { ...u, spiral: SPIRALS[u.id] } : u));
