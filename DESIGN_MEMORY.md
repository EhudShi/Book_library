# Design memory: הספרייה

Hebrew RTL, phone-first personal site of book summaries. Static HTML/CSS/JS on Vercel. Tokens live in `assets/theme.css`.

## Current direction: "התוכנית שלי" (chosen 2026-11-29)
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
- "ספר פתוח" (editorial, Bellefair) and "חפיסה" (full-screen card stack with tab bar): offered 2026-11-29, user chose "התוכנית שלי".
- Fredoka headings were used 2026-11-26 to 11-29; dropped with direction B (single family). Restoring it is a one-token change (--serif / heading font).

## Rules for new book pages
Copy an existing `books/*.html` so the head keeps `theme.js`, the fonts link, `book.css`, `book.js` and the mode select in `.topnav`. Use `:root:not([data-theme])` (not `:not([data-theme="light"])`) for per-book dark colors, and give any colored text an e-ink override.
