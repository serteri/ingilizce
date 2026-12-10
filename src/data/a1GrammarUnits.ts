// A1 grammar path content (all hand-written; see a1ContentA/B). Types and helpers live in a1Types.
import { UNITS_A } from "./a1ContentA";
import { UNITS_B } from "./a1ContentB";
export * from "./a1Types";
import { BE_SPIRAL } from "./a1BeSpiral";
import type { A1Unit } from "./a1Types";

// A1 Unit 2 is the golden reference of the spiral method; other units still use the 3-node flow.
export const A1_UNITS: A1Unit[] = [...UNITS_A, ...UNITS_B].map((u) => (u.id === "a1-be" ? { ...u, spiral: BE_SPIRAL } : u));
