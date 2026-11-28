/** Example sentences and short conversations built around vocabulary cards. */
import type { Snippet } from "./grammar";
import type { Word } from "./lessons";

export type CardWord = Word & {
  kind?: "n" | "v" | "a";
  frame?: string;
  /** Ready sentences, for generated words. */
  examples?: string[];
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function patterns(w: CardWord): string[] {
  const f = w.frame ?? "";
  if (w.kind === "n") {
    return [
      `We talked about ${f} yesterday.`,
      `Can you tell me about ${f}?`,
      `I have been thinking about ${f}.`,
      `She asked me a question about ${f}.`,
      `Let us talk about ${f} again later.`,
    ];
  }
  if (w.kind === "v") {
    return [
      `I want to ${f}.`,
      `We need to ${f} today.`,
      `She decided to ${f}.`,
      `Is it possible to ${f}?`,
      `I am going to ${f} soon.`,
    ];
  }
  if (w.kind === "a") {
    return [
      `${cap(f)} is ${w.word}.`,
      `Is ${f} ${w.word}?`,
      `${cap(f)} seems ${w.word}.`,
      `I hope ${f} will be ${w.word}.`,
      `Do you think ${f} is ${w.word}?`,
    ];
  }
  // Words without grammar information get safe study sentences.
  return [
    `Today I am learning “${w.word}”.`,
    `How do you pronounce “${w.word}”?`,
    `Can you use “${w.word}” in a sentence?`,
    `I wrote “${w.word}” in my notebook.`,
    `Please say “${w.word}” one more time.`,
  ];
}

/** At least five distinct sentences, the hand-written one first. */
export function sentencesFor(w: CardWord): string[] {
  const own = [...(w.examples ?? []), w.example].filter(Boolean);
  return [...new Set([...own, ...patterns(w)])].slice(0, Math.max(5, own.length));
}

const TALKS = [
  {
    title: "☕ Kafede",
    open: "A|What's new with you?|Sende ne var ne yok?",
    nudge: ["Really? Tell me more.|Sahi mi? Anlatsana.", "That's interesting. And?|İlginç. Sonra?", "I see. What else?|Anlıyorum. Başka?"],
  },
  {
    title: "💼 İş arasında",
    open: "A|Have you got a minute to chat?|Biraz sohbet edecek vaktin var mı?",
    nudge: ["Go on, I'm listening.|Devam et, dinliyorum.", "Good point. Anything else?|Haklısın. Başka?", "Oh, I didn't know that.|Bunu bilmiyordum."],
  },
  {
    title: "📞 Telefonda",
    open: "A|Hi! How has your week been?|Selam! Haftan nasıl geçti?",
    nudge: ["Sounds busy. What next?|Yoğunmuş. Sırada ne var?", "Right. And after that?|Peki. Ondan sonra?", "Wow. Keep going.|Vay. Devam et."],
  },
];

/** Three conversations that each use every one of the given words. */
export function wordDialogues(words: CardWord[]): Snippet[] {
  return TALKS.map((talk, k) => {
    const [who, text, tr] = talk.open.split("|");
    const lines: Snippet["lines"] = [{ who, text, tr }];
    words.forEach((w, i) => {
      if (i > 0) {
        const [en, nudgeTr] = talk.nudge[(i - 1) % talk.nudge.length].split("|");
        lines.push({ who: "A", text: en, tr: nudgeTr });
      }
      // Each conversation picks a different sentence of the same word.
      const options = sentencesFor(w);
      lines.push({ who: "B", text: options[k % options.length], tr: `Yeni kelime: ${w.word} = ${w.tr}` });
    });
    return {
      title: `${talk.title} · ${words.map((w) => w.word).join(", ")}`,
      explanation: `Bu konuşmadaki yeni kelimeler: ${words.map((w) => `${w.word} (${w.tr})`).join(", ")}.`,
      lines,
    };
  });
}
