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
