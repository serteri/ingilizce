export const LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;
export type Level = (typeof LEVELS)[number];

export function isLevel(v: unknown): v is Level {
  return LEVELS.includes(v as Level);
}

export const LEVEL_INFO: Record<Level, { name: string; tr: string }> = {
  A1: { name: "Beginner", tr: "Temel kalıplar ve günlük basit cümleler" },
  A2: { name: "Elementary", tr: "Geçmiş, gelecek ve basit sohbet" },
  B1: { name: "Intermediate", tr: "Deneyim, plan ve görüş anlatma" },
  B2: { name: "Upper-Intermediate", tr: "Koşullar, aktarım ve akıcı tartışma" },
  C1: { name: "Advanced", tr: "Vurgu, incelik ve profesyonel dil" },
};

export type PlacementQuestion = {
  level: Level;
  prompt: string;
  options: string[];
  answer: string;
};

const q = (level: Level, prompt: string, answer: string, ...others: string[]) => ({
  level,
  prompt,
  answer,
  // Rotate the correct option so it is not always first.
  options: [...others.slice(0, prompt.length % 3), answer, ...others.slice(prompt.length % 3)],
});

export const PLACEMENT: PlacementQuestion[] = [
  q("A1", "She ___ a teacher.", "is", "are", "am"),
  q("A1", "I ___ coffee every morning.", "drink", "drinks", "drinking"),
  q("A2", "We ___ to Izmir last summer.", "went", "go", "have go"),
  q("A2", "This bag is ___ than that one.", "cheaper", "more cheap", "cheapest"),
  q("B1", "I ___ here since 2020.", "have lived", "live", "am living"),
  q("B1", "The bridge ___ in 1973.", "was built", "built", "has build"),
  q("B2", "If I ___ more time, I would travel.", "had", "have", "would have"),
  q("B2", "She said she ___ call me later.", "would", "will to", "is"),
  q("C1", "Never ___ such a beautiful view.", "have I seen", "I have seen", "I saw"),
  q("C1", "If you had told me, I ___ here now.", "wouldn't be", "won't be", "hadn't been"),
];

/** Climbs the levels while the learner answers at least one of each pair. */
export function placementLevel(answers: (string | undefined)[]): Level {
  const score = PLACEMENT.filter((x, i) => answers[i] === x.answer).length;
  return LEVELS[Math.max(0, Math.min(4, Math.ceil(score / 2) - 1))];
}
