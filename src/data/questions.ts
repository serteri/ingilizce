export type Question = {
  prompt: string;
  answer: string;
  /** Other accepted answers. */
  alts?: string[];
  /** Free-form production task: no automatic check, only a model answer. */
  open?: boolean;
  /** "fill" (default) types an answer; "choice" picks from options; "fix" corrects a wrong sentence. */
  kind?: "fill" | "choice" | "fix";
  options?: string[];
  /** Short Turkish grammar explanation shown after checking. */
  why?: string;
  /** Stable id for questions generated at runtime. */
  id?: string;
};

export const fill = (prompt: string, answer: string, why?: string, alts?: string[]): Question => ({
  prompt,
  answer,
  why,
  alts,
});
export const pick = (prompt: string, options: string[], answer: string, why: string): Question => ({
  kind: "choice",
  prompt,
  options,
  answer,
  why,
});
export const fix = (wrong: string, answer: string, why: string, alts?: string[]): Question => ({
  kind: "fix",
  prompt: `Hatayı bul ve doğru cümleyi yaz: “${wrong}”`,
  answer,
  why,
  alts,
});
