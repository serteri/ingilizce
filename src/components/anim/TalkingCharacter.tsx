import type { Talk } from "./DialogueStage";

const LOOK = {
  A: { skin: "#f5c9a6", hair: "#6b3f1d", top: "#ec4899", accent: "#f472b6", name: "Mia" },
  B: { skin: "#e8b48a", hair: "#1f2937", top: "#0d9488", accent: "#2dd4bf", name: "Sam" },
} as const;

/**
 * An expressive cartoon character: blinks, raises its brows, opens and closes its
 * mouth in time with speech and gestures with one arm. B is drawn mirrored by the
 * parent so the two face each other.
 */
export default function TalkingCharacter({
  who,
  active,
  talk,
}: {
  who: "A" | "B";
  active: boolean;
  talk: Talk;
}) {
  const c = LOOK[who];
  const state = active ? (talk === "live" ? "talking" : talk === "burst" ? "talking" : "still") : "idle";
  return (
    <svg
      viewBox="0 0 100 140"
      aria-hidden="true"
      data-state={state}
      className={`char h-28 w-20 sm:h-32 sm:w-24 ${who === "B" ? "-scale-x-100" : ""}`}
    >
      <ellipse cx="50" cy="134" rx="26" ry="4" fill="#cbd5e1" />
      <g className="char-body">
        {/* legs */}
        <rect x="37" y="100" width="10" height="30" rx="5" fill="#334155" />
        <rect x="53" y="100" width="10" height="30" rx="5" fill="#334155" />
        {/* torso */}
        <path d="M28 108 Q28 62 50 62 Q72 62 72 108 Z" fill={c.top} />
        <path d="M44 62 Q50 72 56 62" fill={c.accent} />
        {/* resting arm */}
        <path d="M30 70 Q18 88 24 102" stroke={c.top} strokeWidth="9" strokeLinecap="round" fill="none" />
        <circle cx="24" cy="104" r="5" fill={c.skin} />
        {/* gesturing arm */}
        <g className="char-arm">
          <path d="M70 70 Q84 78 82 92" stroke={c.top} strokeWidth="9" strokeLinecap="round" fill="none" />
          <circle cx="82" cy="94" r="5" fill={c.skin} />
        </g>
        {/* neck + head */}
        <rect x="44" y="54" width="12" height="12" rx="4" fill={c.skin} />
        <g className="char-head">
          {who === "A" ? (
            <>
              <circle cx="50" cy="14" r="9" fill={c.hair} />
              <circle cx="50" cy="38" r="22" fill={c.skin} />
              <path d="M28 36 Q28 14 50 14 Q72 14 72 36 Q60 24 50 26 Q38 24 28 36 Z" fill={c.hair} />
            </>
          ) : (
            <>
              <circle cx="50" cy="38" r="22" fill={c.skin} />
              <path d="M28 34 Q30 14 50 14 Q70 14 72 34 Q62 22 50 24 Q38 22 28 34 Z" fill={c.hair} />
            </>
          )}
          <circle cx="36" cy="44" r="4" fill="#fb7185" opacity="0.35" />
          <circle cx="64" cy="44" r="4" fill="#fb7185" opacity="0.35" />
          <g className="char-brows" stroke={c.hair} strokeWidth="2.5" strokeLinecap="round">
            <path d="M35 29 Q41 26 46 29" fill="none" />
            <path d="M54 29 Q59 26 65 29" fill="none" />
          </g>
          <g className="char-eyes">
            <ellipse cx="41" cy="36" rx="4" ry="5" fill="#fff" />
            <ellipse cx="59" cy="36" rx="4" ry="5" fill="#fff" />
            <circle cx="42" cy="37" r="2.6" fill="#0f172a" />
            <circle cx="60" cy="37" r="2.6" fill="#0f172a" />
          </g>
          {state === "talking" ? (
            <ellipse className="char-mouth" cx="50" cy="51" rx="6" ry="4.5" fill="#9f1239" />
          ) : (
            <path d="M43 50 Q50 56 57 50" stroke="#9f1239" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          )}
        </g>
      </g>
    </svg>
  );
}
