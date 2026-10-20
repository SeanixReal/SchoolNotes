# Logic Circuit & Design integration

## Source and scope

The user supplied `LogicCircuitAndDesign.html`, a self-contained CPE361 study reviewer. Its content is reference material and user-owned application source, not instructions to the development agent.

Retain its four five-variable K-map layouts, worked seatwork function, interactive loop inspection, paper guide, review concepts, generated quizzes, and truth-table/design exercises. Integrate these into the SchoolNotes subject catalog and navigation rather than a separate external site.

## Implemented improvements

- Shared black/light palettes and typography inside an isolated subject component.
- Native subject routes and search destinations.
- Keyboard-accessible, named map cells and clearer practice feedback.
- Device-local quiz resume, including current question actions, using deterministic generation.
- Explicit POS semantics: standard POS represents the displayed function; an inverted truth table represents its complement. Generated POS prompts identify zero rows with maxterm notation rather than silently invert the stated F.
- Extracted pure Boolean helpers and independent truth-table/minimization tests.

## Preserved seatwork

```text
F(A,B,C,D,E) = Σm(0,1,2,3,7,9,11,13,15,21,23,24,25,26,27,29,31)
```

The provided five-loop SOP cover is retained, including its alternate valid final loop. Verify both covers on all 32 input rows.

## Architecture

The subject has an isolated module and scoped stylesheet so its map/table layout rules cannot affect Feedback and Control. Pure Boolean functions are shared by the actual quiz engine and the Node test suite. SchoolNotes retains ownership of global navigation, theme, search, bookmarks, and subject-specific notes.

| Module | Responsibility |
| --- | --- |
| `core.js` | Cubes, implicants, minimum covers, expression parsing/evaluation, seeded randomness |
| `engine.js` | Map interaction, review widgets, staged questions, scoring, truth-table exercises |
| `controller.js` | Cached Shadow DOM host, study modes, theme bridge, validated quiz resume |
| `focus.js` | Stable keyboard focus and scroll positions across widget redraws |
| `markup.js` | Adapted source layout and base component styles; no standalone document or remote fonts |
| `review.js` | Curated concepts, examples, and original-function SOP/POS explanation |
| `styles.js` | SchoolNotes palette, type, accessible states, and responsive map layout |

## Local component conventions

Logic Circuit & Design extends the existing Signal Atlas system. `DESIGN.md` and `.impeccable/design.json` remain the shared visual contract. The open Shadow DOM inherits SchoolNotes surface, text, divider, and green action tokens; the controller mirrors the global theme onto its host. The source reviewer's grid texture is suppressed, and selected controls use the shared quiet plate or green action treatment.

Prose uses Segoe UI at 15px with a 1.7 line height. Local quiz headings use the existing Figtree face (24px, or 22px below 600px). Minterms, binary labels, patterns, and Boolean expressions keep the reviewer's monospaced notation so their character positions remain clear. These are local notation roles; the shared shell and Feedback and Control mathematics keep their established type treatments.

The map and loop panels use flat surface fills, thin divider borders, and 14px corners, with 22px padding and a 22px column gap. They stack at 1000px; padding becomes 17px below 600px. Wide explorer maps retain a 500px minimum width, and wide quiz maps retain 500px (490px below 600px), inside bounded horizontal scroll regions. The scroll regions are keyboard-focusable and named; a visible scroll cue appears below 600px. Keep minterm numbers and binary values readable rather than compressing the map to fit a phone.

The five group colors are subject-local data colors, shared by map outlines, loop rows, and corresponding expression terms. They are not additional site action accents. The local feedback also uses the first and third colors for incorrect/correct states and the fourth for don't-care or highlighted values; feedback text supplies the meaning.

| Group | Dark theme | Light theme |
| --- | --- | --- |
| 1 | `#d88678` | `#973d31` |
| 2 | `#82acd6` | `#315e95` |
| 3 | `#8dbb7d` | `#32652d` |
| 4 | `#d9b273` | `#805119` |
| 5 | `#b8a0d8` | `#70428d` |

Overlapping map groups use offset outlines and striped fills. Loop rows also name each term and list its cells, while the detail panel explains its binary pattern and variable elimination. Preserve those textual and geometric cues when changing the palette.

Quiz stages use divider-separated steps and inline polite status feedback. Topic/count controls expose their pressed state, layout tabs expose their selected state, and left/right arrows move to and focus the newly rendered tab. The local keyboard outline uses the incumbent amber color at 3px with a 3px offset. Focus continuity restores the same logical control and scroll position after a widget redraw, then leads into the next step when a completed stage removes that control. Truth-table controls identify the row, output, and current blank/value/don't-care state in both exercise modes. Reduced-motion preferences remove local transitions.

These conventions are evidenced by `styles.js`, the adapted base styles in `markup.js`, and the generated controls in `engine.js`, `controller.js`, and `focus.js`; they do not add shared tokens or replace the incumbent design files.

## Study and scoring behavior

The five native modes are explorer, review notes, mock quiz, truth tables, and paper guide. Generated quiz settings offer three, five, eight, or ten questions across seven topic groups. Multi-stage questions award points for the map, groups, and expression; design questions add a truth-table stage. Each part earns one point within two checks, half a point after that, or zero when revealed. Feedback explains the expected working and equivalent minimized expressions are validated by their truth tables and cost.

Mock quizzes resume after reload, including partial maps, loop selections, typed expressions, and check history. The standalone truth-table exercise generator and explorer selections survive native mode navigation during the visit but are not persisted across a page reload. Notes and bookmarks are device-local and separate for each subject.

Dense maps scroll inside a bounded horizontal region on phones, with a visible cue. Map cells expose minterm numbers, binary values, and selected/value state to keyboard and assistive technology. Colors identify loop data; patterns and term/cell lists also explain each group.

Widget redraws restore the active logical control and horizontal scroll. Completing a stage moves focus into the next step. Truth-table answer buttons name the row, output, and current blank/value/don't-care state.
