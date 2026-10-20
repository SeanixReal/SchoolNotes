# Architecture

## Static by design

SchoolNotes uses semantic HTML, layered CSS, and browser JavaScript modules. No runtime dependencies, backend, account system, or external font requests are required. A Node.js build copies `site/` into `dist/` for Netlify or another static host.

```mermaid
flowchart TD
  Catalog[catalog.js: subjects and lesson metadata] --> App[app.js: hash router and view rendering]
  Content[content.js: sections, rules, quiz, search] --> App
  Models[models.js: pure mathematical functions] --> App
  Diagrams[diagrams.js: accessible SVG] --> App
  App --> Reader[Lesson / Lab / Quiz / Reference / Notes]
  App <--> Storage[Browser localStorage]
  CSS[styles.css: responsive and theme tokens] --> Reader
  Source[site/] --> Build[Node build script]
  Build --> Dist[dist/]
  Dist --> Netlify[Owner-managed Netlify connection]
```

## Routes

| Hash | Purpose |
| --- | --- |
| `#subjects` | Subject library |
| `#subject/feedback-control` | Subject lesson list |
| `#lesson` | Block diagram reduction lesson; default route |
| `#lesson/<section-id>` | Direct link to a reading section |
| `#lab/simple` | Authored warm-up |
| `#lab/lecture` | Lecture Example 1(a) |
| `#lab/sandbox` | Gain controls |
| `#quiz` | Quiz and review |
| `#reference/<rule-id>` | Visual reduction-rule reference |
| `#notes` | Personal lesson notes |
| `#about` | Sources, assumptions, and local-state explanation |

Routes use hashes so static-host refreshes preserve the document path. Other subjects are represented by catalog entries. A second lesson requires a new renderer and route; the next structural extraction should be a lesson-module registry.

## State and privacy

`schoolnotes:v1` in localStorage contains completed section IDs, bookmark state, notes text, checked quiz answers, best score, walkthrough position, and theme. Reads validate expected shapes and ranges. If storage fails, the current visit still works and note-saving feedback reports the failure.

Personal text is escaped before insertion into markup. Notes are not interpreted as HTML. They are downloaded as plain-text Markdown when requested. All state remains device-local; the static app has no analytics or network data submission.

## Theme

The `data-theme` attribute on the root selects the palette. A small early script restores it before CSS paints, avoiding a flash of the opposite theme. Black mode is the initial default at the user's request. The header toggle persists the choice. SVG colors inherit theme-specific CSS so equations, arrows, sums, and highlighted blocks keep their contrast.

## Mathematical boundaries

`models.js` evaluates scalar relationships; the gain sandbox does not simulate time response or determine poles. The SVG and text modules present symbolic relationships. Source provenance and assumptions live in `LESSON_SOURCES.md`.

## Deployment ownership

The user connects Netlify personally. `netlify.toml` declares Node 22, `npm run build`, and `dist`. There are no automatic deployment commands in the repository. GitHub Actions runs tests and the build only.
