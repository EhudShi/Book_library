# Design memory: הספרייה

Hebrew RTL, phone-first personal site of book summaries. Static HTML/CSS/JS on Vercel. Tokens live in `assets/theme.css`.

## Current direction: "ספרייה לקריאה" (chosen 2026-11-30, built 2026-12-01)
Reading is the center; applying steps is a bonus. App shell with a bottom tab bar: קריאה (home) / ספרייה (library) / צעדים (steps).
- Home: greeting, "המשך לקרוא" (last book and chapter, minutes left), review flip card "רעיון לזכור", "הבא על המדף", one open step as a bonus.
- Book page: header with chapters / minutes / read count and a continue button; tabs פרקים (table of contents with read state) / רעיונות / צעדים.
- Reader: one chapter at a time (#sN in the URL, so Back works), progress line, swipe right or arrow-left for the next chapter, chapter counts as read at its end, one open step at the end of every chapter, tab bar hides while scrolling down.
- Checking a step pops the box (200ms) and shows a short toast. Both are off in e-ink and reduced motion.
- Library list (2026-12-26): each book has a small 3D icon of its idea, not its cover (field `icon` in books.js, decorative, alt=""). Style for new icons: soft matte clay 3D, rounded chunky shape, three-quarter view from slightly above, soft top light, only #B9DCEB / #7FA3B8 / #263E50, no shadow, transparent background, shown at 48px. Rings fill once on entering; a finished book shows a quiet tick in the ring and gets one short celebration (lib:cheered:<slug>). Motion is transform and opacity only, off in e-ink and reduced motion.
- Type: Secular One (single weight, 400) only for big titles (book and chapter names, with lining numerals), Heebo for everything else including reading text. E-ink modes still read in Frank Ruhl Libre. Ploni can replace Heebo once licensed woff2 files exist.
- Local storage keys: lib:read:<slug> {read[], last}, lib:readp:<slug>, lib:last {slug, ch}, plus the older lib:steps / lib:progress.

## Previous direction: "התוכנית שלי" (2026-11-29 to 2026-12-01)
The library is a tool for applying books, not a shelf.
- Home: "השבוע שלי" (date, streak, 7-day strip), the 3 next open steps across all books (checkable on the spot), a review flip card, then books with progress rings.
- Book page: progress line ("שבוע 2 מתוך 4 · 1/4 צעדים"), sticky segmented control צעדים / רעיונות / סיכום. First visit opens the summary; afterwards the last view is remembered. Links to #sN open the summary.
- Visual language: Google Sans only (400/500/700); working surfaces outlined 2px in --outline, no shadows; one radius (--r 14px).
- Palette Sky & Apricot: sky and apricot are fills only; text, outlines and progress use --fg for AA contrast.

## Display modes
auto / light / dark / e-ink day / e-ink night, picked with a native select (`select[data-mode]`), saved as `lib:theme`, applied in `<head>` by `assets/theme.js`.
E-ink: black on white only, no fills that render as muddy grey, no transitions or animations, no shadows, Frank Ruhl Libre for running text at 19px / 1.8. Per-book colors must map to black in e-ink.
E-ink night (`eink-dark`, added 2026-11-30): the same rules reversed, white on pure black, reading text weight 500 and line-height 1.85 so thin white strokes stay sharp. Shared e-ink rules use `[data-theme^="eink"]` and tokens (var(--fg)/var(--bg)), never hard-coded #000/#fff.

## KEEP / REFINE / REPLACE / INTRODUCE (audit 2026-11-29)
- KEEP: daily flashcard, steps checklist with local progress, search and topic chips, zero-effort adding of a book, palette, bookmark icon.
- REFINE: flat book list (now rings), flashcard dead space (now smaller, below the steps).
- REPLACE: saturated per-book spine colors on the home list (removed; `color` in books.js is unused).
- INTRODUCE: weekly view, open steps across books, per-book views, e-ink mode.

## Rejected
- Upgrade round 2026-11-30: A "קריאה עמוקה" and B "אפליקציה בכיס" were merged into the current direction; C "יומן יישום" (notes per step) postponed until notes can sync between devices.
- "ספר פתוח" (editorial, Bellefair) and "חפיסה" (full-screen card stack with tab bar): offered 2026-11-29, user chose "התוכנית שלי".
- Fredoka headings were used 2026-11-26 to 11-29; dropped with direction B (single family). Restoring it is a one-token change (--serif / heading font).
- Bona Nova titles (2026-12-01 to 12-13) replaced by Secular One at the user's request. Bona Nova needed lining-nums; Secular One has one weight, so display elements are set to 400.

## Rules for new book pages
Copy an existing `books/*.html` so the head keeps `theme.js`, the fonts link, `book.css`, `book.js` and the mode select in `.topnav`. Use `:root:not([data-theme])` (not `:not([data-theme="light"])`) for per-book dark colors, and give any colored text an e-ink override.
