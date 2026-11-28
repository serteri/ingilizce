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

// The position of the correct option varies so it cannot be guessed.
const POSITIONS = [1, 0, 2, 2, 1, 0, 1, 2, 0, 1];

// Rows: prompt, correct answer, two distractors.
function band(level: Level, rows: [string, string, string, string][]) {
  const offset = LEVELS.indexOf(level) * 4;
  return rows.map(([prompt, answer, ...others], i): PlacementQuestion => {
    const options: string[] = [...others];
    options.splice(POSITIONS[(offset + i) % POSITIONS.length], 0, answer);
    return { level, prompt, answer, options };
  });
}

/** Four questions per level, ordered easy to hard. */
export const PLACEMENT: PlacementQuestion[] = [
  ...band("A1", [
    ["She ___ a teacher.", "is", "are", "am"],
    ["I ___ coffee every morning.", "drink", "drinks", "drinking"],
    ["___ you like music?", "Do", "Are", "Does"],
    ["There ___ two chairs in the room.", "are", "is", "be"],
  ]),
  ...band("A2", [
    ["We ___ to Izmir last summer.", "went", "go", "have go"],
    ["This bag is ___ than that one.", "cheaper", "more cheap", "cheapest"],
    ["Look at those clouds. It ___ rain.", "is going to", "will to", "goes to"],
    ["I ___ TV when you called.", "was watching", "watched to", "am watching"],
  ]),
  ...band("B1", [
    ["I ___ here since 2020.", "have lived", "live", "am living"],
    ["The bridge ___ in 1973.", "was built", "built", "has build"],
    ["If it rains, we ___ at home.", "will stay", "would stayed", "stayed"],
    ["You ___ wear a uniform; it's optional.", "don't have to", "mustn't", "can't"],
  ]),
  ...band("B2", [
    ["If I ___ more time, I would travel.", "had", "have", "would have"],
    ["She said she ___ call me the next day.", "would", "will to", "is"],
    ["If we had left earlier, we ___ the train.", "would have caught", "would catch", "had caught"],
    ["I wish I ___ speak Spanish.", "could", "can", "will"],
  ]),
  ...band("C1", [
    ["Never ___ such a beautiful view.", "have I seen", "I have seen", "I saw"],
    ["If you had told me, I ___ so worried now.", "wouldn't be", "won't be", "hadn't been"],
    ["___ I need is a long holiday.", "What", "That", "Which"],
    ["No sooner had we sat down ___ the phone rang.", "than", "when", "that"],
  ]),
];

/** A band is passed with this many correct answers out of four. */
export const PASS = 3;

/** Correct and asked counts per level band. */
export function placementScores(answers: (string | undefined)[]) {
  return LEVELS.map((level) => {
    const asked = PLACEMENT.map((q, i) => ({ q, i })).filter((x) => x.q.level === level);
    return {
      level,
      total: asked.length,
      correct: asked.filter((x) => answers[x.i] === x.q.answer).length,
    };
  });
}

/** The highest level reached without failing a band below it. */
export function placementLevel(answers: (string | undefined)[]): Level {
  let result: Level = "A1";
  for (const b of placementScores(answers)) {
    if (b.correct < PASS) break;
    result = b.level;
  }
  return result;
}
