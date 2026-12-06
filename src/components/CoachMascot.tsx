"use client";

export type MascotState = "idle" | "teaching" | "listening" | "speaking" | "happy" | "oops" | "celebrating";

/** Coach Leo: a round green owl with seven animated states (see globals.css). */
export default function CoachMascot({ state, size = 96 }: { state: MascotState; size?: number }) {
  const happy = state === "happy" || state === "celebrating";
  const oops = state === "oops";
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label={`Coach Leo is ${state}`}
      data-state={state}
      className="mascot shrink-0 overflow-visible"
    >
      <ellipse cx="60" cy="110" rx="28" ry="5" fill="#0f172a" opacity="0.12" />
      <g className="mascot-body">
        {/* ears */}
        <path d="M30 34 L38 12 L52 28 Z" fill="#46a302" />
        <path d="M90 34 L82 12 L68 28 Z" fill="#46a302" />
        {/* feet */}
        <ellipse cx="46" cy="104" rx="10" ry="5" fill="#ff9600" />
        <ellipse cx="74" cy="104" rx="10" ry="5" fill="#ff9600" />
        {/* body */}
        <ellipse cx="60" cy="66" rx="40" ry="40" fill="#58cc02" />
        <ellipse cx="60" cy="80" rx="25" ry="24" fill="#b8f28b" />
        {/* left wing */}
        <ellipse cx="20" cy="72" rx="9" ry="18" fill="#46a302" transform="rotate(12 20 72)" />
        {/* right wing waves while teaching */}
        <g className="mascot-wing">
          <ellipse cx="100" cy="72" rx="9" ry="18" fill="#46a302" transform="rotate(-12 100 72)" />
        </g>
        {/* eyes */}
        <g className="mascot-eyes">
          <circle cx="44" cy="52" r="13" fill="#fff" />
          <circle cx="76" cy="52" r="13" fill="#fff" />
          {happy ? (
            <>
              <path d="M36 54 Q44 44 52 54" stroke="#1e293b" strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d="M68 54 Q76 44 84 54" stroke="#1e293b" strokeWidth="4" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx={oops ? 44 : 46} cy={oops ? 55 : 53} r={oops ? 7 : 6} fill="#1e293b" />
              <circle cx={oops ? 76 : 74} cy={oops ? 55 : 53} r={oops ? 7 : 6} fill="#1e293b" />
              <circle cx="48" cy="50" r="2" fill="#fff" />
              <circle cx="76" cy="50" r="2" fill="#fff" />
            </>
          )}
        </g>
        {/* brows */}
        {oops && (
          <>
            <path d="M32 36 L52 40" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M88 36 L68 40" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
          </>
        )}
        {/* beak */}
        <path d="M53 62 L67 62 L60 73 Z" fill="#ff9600" />
        {/* mouth */}
        {state === "speaking" ? (
          <ellipse className="mascot-mouth" cx="60" cy="81" rx="8" ry="6" fill="#e11d48" />
        ) : happy ? (
          <path d="M48 78 Q60 94 72 78 Z" fill="#e11d48" />
        ) : oops ? (
          <path d="M51 85 Q60 77 69 85" stroke="#1e293b" strokeWidth="3" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M52 79 Q60 86 68 79" stroke="#1e293b" strokeWidth="3" fill="none" strokeLinecap="round" />
        )}
        {/* cheeks */}
        <circle cx="30" cy="68" r="5" fill="#ff7a8a" opacity="0.45" />
        <circle cx="90" cy="68" r="5" fill="#ff7a8a" opacity="0.45" />
      </g>
      {state === "listening" && (
        <g className="mascot-ears" fill="none" stroke="#0ea5e9" strokeWidth="3" strokeLinecap="round">
          <path d="M8 40 Q2 52 8 64" />
          <path d="M-2 34 Q-12 52 -2 70" />
          <path d="M112 40 Q118 52 112 64" />
          <path d="M122 34 Q132 52 122 70" />
        </g>
      )}
      {state === "speaking" && (
        <g className="mascot-notes" fontSize="14">
          <text x="100" y="30">♪</text>
          <text x="8" y="26">♫</text>
        </g>
      )}
      {state === "celebrating" && (
        <g className="mascot-stars" fontSize="16">
          <text x="4" y="22">✨</text>
          <text x="96" y="18">⭐</text>
          <text x="100" y="100">✨</text>
          <text x="2" y="100">⭐</text>
        </g>
      )}
    </svg>
  );
}
