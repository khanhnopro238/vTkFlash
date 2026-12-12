# vTkFlash v2 (LexiCraft) — Design Spec

## 1. Context & Goals
- **Audience:** 2–5 users total: the owner self-studying **IELTS 7.0–8.0 (B2–C2)**, plus 1–4 students learning **US English Communication (A1–B1)** both in live sessions and self-study at home.
- **Stack & Zero-Cost Constraint:** React 19 + Vite 8 + TypeScript + Tailwind CSS v4, deployed statically on Vercel (`base: './'`), synced on Supabase Free tier (`<= 500MB`). All dictionary, translation, audio, and video integrations use 100% free open-source datasets or keyless public endpoints.
- **Visual Direction (Gu 3 — Tactile Craft):**
  - Warm alabaster paper canvas (`#F7F5F0`) & elevated white cards (`#FFFFFF`) in Light Mode; warm charcoal (`#171614` / `#22201D`) in Dark Mode.
  - Deep teal primary (`#0F766E`) + warm amber accent (`#D97706`) + terracotta/rose alerts (`#E11D48`).
  - Tactile 3px physical-lip buttons that compress on `:active`, 3D CSS perspective card flip + touch swipe gestures, zero raw emoji in UI chrome (`lucide-react` vector icons throughout), paired typography (`Fraunces` for English display, `Be Vietnam Pro` for Vietnamese/UI, `JetBrains Mono` for IPA & numeric counters), subtle optional Web Audio SFX.
- **Teaching Workflow:** Old `Present` route is removed (`#/present` redirects to `#/decks`). During live sessions, the teacher opens the **Word Detail Drawer** (large headword, stressed IPA visualization, US/UK real audio + 0.65× slow playback, YouGlish real-speaker clips, inline mic check) and the **Interactive 44-Phoneme IPA Chart**.

## 2. Architecture (Approach 1 — Hybrid Static Lazy JSON + Multi-User Supabase)
1. **Static & Lazy Corpus (~4,100+ entries A1–C2):**
   - Core built-in decks (`src/data/`): 12 IELTS decks + 5 new IELTS 7.0–8.0 decks (Collocations, Phrasal Verbs, Idioms, C1–C2 Precision, Hedging) + 14 US Comm A1–A2 decks + 6 new US Comm B1 decks (Work, Travel, Small Talk, Everyday Phrasal Verbs, Opinions, Handling Problems).
   - Lazy Oxford 3000/5000 corpus (`public/data/oxford/oxford-{a1,a2,b1,b2,c1}.json` + `manifest.json`) generated from MIT `dnizfor/vocabulary-flashcard-dataset` (~3,357 entries with Vietnamese meanings & EN definitions), fetched on demand via `${import.meta.env.BASE_URL}data/oxford/...` and cached in memory.
2. **Learning Engine (`src/lib/`):**
   - **FSRS (`ts-fsrs`)** in `srs.ts` with `retrievability()` memory health calculation, `previewGrades()`, and automatic `migrateCardState()` from legacy SM-2 `CardState`.
   - **3-Tier Audio (`audio.ts`)**: cached/fetched real `.mp3` (`dictionaryapi.dev`) with native `playbackRate` support → background lookup → Web Speech API fallback.
   - **Free Dictionary + Collocations + VI Suggestions (`dictionary.ts`)**: `dictionaryapi.dev` + Datamuse API + MyMemory API, LRU cached in `localStorage`.
   - **Active Practice Engines**: `cloze.ts` (context masking with inflection awareness), `speechCheck.ts` (Web Speech Recognition token scoring), `sfx.ts` (Web Audio API tactile clicks/chimes), `stats.ts` (12-week heatmap, 7-day due forecast, CEFR breakdown, student summary).
3. **Multi-User Supabase (`supabase/schema.sql`, `src/sync.tsx`):**
   - `user_data`: per-user offline-first JSON snapshot (`v: 2`, migrating seamlessly from `v: 1`), including `settings`, `customDecks`, `custom`, `notes`, `resets`, `progress`, `log`.
   - `user_profiles`: `user_id`, `email`, `display_name`, `role` (`'teacher' | 'student'`), `track`, `summary` (`StudentSummary` JSONB). First account claims `'teacher'` atomically via `claim_teacher_if_none()`; subsequent accounts default to `'student'`. Helper `security definer` functions (`is_teacher()`, `my_role()`) prevent RLS recursion.
   - `shared_decks`: teacher-authored decks pushed to students (`assigned_user_ids` empty = all students, or targeted).
   - Graceful degradation: if `user_profiles` or `shared_decks` do not exist yet in Supabase, client detects `PGRST205`/`42P01` and continues running cleanly with `user_data` & localStorage while showing a clear SQL setup notice.

## 3. Navigation & Pages
- `#/` (`Home`): Daily Mission Hero ("Thời điểm vàng", memory health %, streak, Flashcard & Learn CTAs), Focus Deck card, 12-week Heatmap, 7-day Forecast, CEFR mastery bar, and Teacher's Student Activity preview.
- `#/decks` (`Decks`): 4 tabs (`IELTS 7.0–8.0`, `Giao tiếp Mỹ A1–B1`, `Oxford 3000/5000`, `Của tôi & Giáo viên`), CEFR chips, search.
- `#/deck/:id` (`DeckView`): Mastery breakdown, 5 practice launchers (Flashcard 3D, Learn, Cloze, Dictation, Speed Match) + quiz options, filterable word list opening `WordDrawer`.
- `#/study` (`Study`): 3D flip + swipeable flashcards, FSRS 4-grade buttons with live interval previews, retrievability meter, quick audio & `WordDrawer`.
- `#/learn` (`Learn`): Multi-stage active recall (Recognition → Cloze/Recall → Listen/Speak) updating FSRS directly.
- `#/quiz` (`Quiz`): `meaning`, `reverse`, `listen`, `synonym`, `cloze` modes with optional FSRS sync.
- `#/match` (`Match`): 6-pair timed Speed Match game with personal best per deck.
- `#/reader` (`Reader`): Mini Reader (4 built-in passages + paste text, click word for instant VI/EN/IPA/audio + 1-click save with sentence context) + Interactive 44-phoneme IPA Chart.
- `#/studio` (`Studio`, alias `#/add`): Multi-deck custom word creator/bulk importer + Teacher Class Manager & Student Progress Dashboard.
- `#/settings` (`Settings`): Theme (`light`/`dark`/`system`), SFX, FSRS retention target, voice/speed/direction, Account & Sync panel, JSON backup/restore.
