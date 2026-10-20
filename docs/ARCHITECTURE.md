# Architecture

## Static by design

SchoolNotes uses semantic HTML, layered CSS, and browser JavaScript modules. No runtime dependencies, backend, account system, or external font requests are required. A Node.js build copies `site/` into `dist/` for Netlify or another static host.

```mermaid
flowchart TD
  Catalog[catalog.js: subjects and lesson metadata] --> App[app.js: hash router and view rendering]
  Content[content.js: sections, rules, quiz, search] --> App
  Models[models.js: pure mathematical functions] --> App
  Diagrams[diagrams.js: accessible SVG] --> App
  App --> Reader[Feedback lesson / Lab / Quiz / Reference]
  App --> Logic[logic/controller.js: scoped subject host]
  Logic --> Engine[logic/engine.js: maps and practice]
  Core[logic/core.js: pure Boolean helpers] --> Engine
  Review[logic/review.js: concepts and widgets] --> Engine
  App <--> Storage[schoolnotes:v1: theme, notes, bookmarks, control progress]
  Logic <--> Resume[schoolnotes:logic:v1: generated quiz and current working]
  CSS[styles.css: responsive and theme tokens] --> Reader
  CSS --> Logic
  Scoped[logic/styles.js and migrated markup styles] --> Logic
  Source[site/] --> Build[Node build script]
  Build --> Dist[dist/]
  Dist --> Netlify[Owner-managed Netlify connection]
```

## Routes

| Hash | Purpose |
| --- | --- |
| `#subjects` or empty hash | Subject library; default route |
| `#subject/feedback-control` | Subject lesson list |
| `#subject/logic-circuit-design` | Logic study tools list |
| `#lesson` | Block diagram reduction lesson |
| `#lesson/<section-id>` | Direct link to a reading section |
| `#lab/simple` | Authored warm-up |
| `#lab/lecture` | Lecture Example 1(a) |
| `#lab/sandbox` | Gain controls |
| `#quiz` | Quiz and review |
| `#reference/<rule-id>` | Visual reduction-rule reference |
| `#notes` | Personal lesson notes |
| `#notes/logic-circuit-design` | Personal logic notes |
| `#logic/explorer` | Four five-variable K-map layouts |
| `#logic/review` | Nine review topics and worked widgets |
| `#logic/practice` | Generated quizzes and saved attempts |
| `#logic/truth-tables` | Truth-table exercises |
| `#logic/paper` | Printable seatwork guide |
| `#about` | Sources, assumptions, and local-state explanation |

Routes use hashes so static-host refreshes preserve the document path. Subject metadata lives in `catalog.js`; `app.js` owns site navigation and mounts the appropriate content. Logic tools live in an open Shadow DOM host, preventing their dense map/table rules from changing the Feedback & Control lesson. The host is cached across mode changes so ongoing widget interactions survive navigation. This is a native module, not an iframe or a runtime evaluation of the imported HTML. The next extraction for more subjects is a lesson-module registry.

## State and privacy

`schoolnotes:v1` in localStorage contains completed Feedback section IDs, per-subject bookmark and notes fields, checked Feedback quiz answers, best score, walkthrough position, and theme. Reads validate expected shapes and ranges. Existing saved Feedback state remains compatible. If storage fails, the current visit still works and saving feedback reports the failure.

`schoolnotes:logic:v1` contains the quiz seed, topic selection, question count/index, completed scores, and a bounded event list for the current question. Seeded generation reconstructs the same questions. Input/click/Enter actions replay against checked DOM paths and label/tag fingerprints to restore maps, groups, typed answers, and checks. It does not evaluate strings as code. A changed layout or invalid snapshot falls back to fresh settings with an explanation. Only the current question keeps its detailed action list; completed questions keep scores. The independent truth-table exercise mode is session-only and is not included in quiz resume.

Personal text is escaped before insertion into markup. Notes are not interpreted as HTML. They are downloaded as plain-text Markdown when requested. All state remains device-local; the static app has no analytics or network data submission.

## Theme

The `data-theme` attribute on the root selects the palette. A small early script restores it before CSS paints, avoiding a flash of the opposite theme. Black mode is the initial default at the user's request. The header toggle persists the choice. SVG colors inherit theme-specific CSS so equations, arrows, sums, and highlighted blocks keep their contrast.

The logic host inherits global surface/text tokens. A root theme observer also selects darker loop-data colors in light mode and lighter loop-data colors in black mode. Cell numbers, binary patterns, term labels, and selection states provide information beyond color.

`logic/focus.js` observes local control activation and restores its logical replacement after the event dispatch finishes. Stable IDs, minterm numbers, and row/output identities survive redraws; scroll positions are preserved for replaced map panels. Completed stages lead focus to the next step. This behavior is suppressed during saved-question replay.

## Mathematical boundaries

`models.js` evaluates scalar relationships; the gain sandbox does not simulate time response or determine poles. The SVG and text modules present symbolic relationships. Source provenance and assumptions live in `LESSON_SOURCES.md`.

`logic/core.js` enumerates valid Boolean cubes and prime implicants, then chooses a cover by minimum term count followed by literal count. Inputs are limited to two through five variables in the UI. SOP groups original ones; POS groups original zeros. The parser supports the displayed literal notation and constants without JavaScript evaluation. Tests independently compare expressions with every care row, including the original seatwork's two valid covers.

## Deployment ownership

The user connects Netlify personally. `netlify.toml` declares Node 22, `npm run build`, and `dist`. There are no automatic deployment commands in the repository. GitHub Actions runs tests and the build only.
