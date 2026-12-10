# SpeakUp English — permanent project rules (A1–C1, every unit)

Read `AGENTS.md` first (this Next.js has breaking changes; check `node_modules/next/dist/docs/`).

1. **Branch:** always work directly on `main` (main = production). Never open other branches. After pushing `main`, also force-push `main:feat/a1-step1-grammar-path` and `main:feat/dynamic-curriculum-db` so they stay identical.
2. **Zero hardcode, 100% dynamic DB:** lesson content (micro-rules, words, adjectives, adverbs, prepositions, TEACH / PRACTICE / MASTERY sentences, remedial cards) is served from Neon PostgreSQL via Prisma (`GrammarUnit`, `VocabItem`, `ExampleSentence`, `UserSeenItem`, `UserWeakSpot`). The `.ts` content files are only seed sources and the **offline safety net** (so a database outage never shows a blank screen). The seed must stay idempotent.
3. **Source books:** explanations, exceptions and examples are built from `guide/grammar`, `guide/words`, `guide/idioms` (gitignored, present on the owner's machine only). Never invent 1–2 line summaries. If `guide/` is missing in the session, say so and do not pretend it was read.
4. **No template sentences:** `"I wrote X in my notebook"`, `"Can you use X in a sentence?"` and similar are forbidden. Every sentence is real adult everyday English. Childish filler (`cat`, `red`, `boy`, `football`, …) is forbidden. `npm run audit:a1` enforces this.
5. **Language policy:** explanations, instructions and error cards are **plain, complete English by default**. Every explanation and mistake card has a one-click **"🌐 Türkçeye Çevir / Show English"** toggle with the full Turkish translation.
6. **Duolingo single-card flow:** never stack or accordion explanation parts. Each step clears the screen and shows exactly one focused card with an enter animation.
7. **Real dynamism, no repeats:** `TEACH`, `PRACTICE`, `MASTERY` are strictly separate roles. The server shuffles never-seen (`seenCount = 0`) rows; reloading or re-entering gives a different set. No sentence appears twice in one session (except the deliberate "try again" repeat of a missed question). Examples cards have "🔄 Yeni Örnekler Getir".
8. **Targeted remedial loop:** a wrong answer records the `focusTag` in `UserWeakSpot`, shows a short English (+TR toggle) re-teach card for that tag, then injects **2 fresh unseen questions** of that tag from `GET /api/curriculum/remedial`.
9. **Gradual spiral + dialogue:** every unit has 4 nodes (3 learning nodes + Mastery Check). Each learning node: micro-rule(s) taught in 4 single cards (logic → animated structure → everyday examples → common mistake), adult words/adjectives/adverbs/prepositions, pronunciation, an interleaved mini-dialogue that stops for the learner's reply, and a spiral review of earlier nodes. Mastery uses only unseen MASTERY sentences, 80% pass mark, with retry queue.
10. **One unit at a time:** build one unit deeply per request; do not spread thin content over all levels.

## Engine notes
- One universal engine: `LearningPathSection` → `spiralSteps` (`src/components/spiralBuilder.ts`) → `LessonRunner`. A unit becomes "spiral" by having a `SpiralNode[]` (seeded into `GrammarUnit.spiralJson`). No per-unit branches in the engine.
- API: `/api/curriculum/session` (sentences, vocab, spiral), `/seen`, `/remedial`, `/weak`.
- Checks before committing: `npx prisma validate`, `tsc --noEmit`, `eslint .`, `npm run audit:a1`, `next build` (without `DATABASE_URL`).
- The "🔓 Tüm Üniteleri Aç (Test)" toggle is temporary (TODO: hide for production).
