# SchoolNotes

A shared study space for class notes, interactive explanations, and practice. The library opens with two subjects: **Feedback & Control → Block diagram reduction** and **Logic Circuit & Design → Karnaugh maps & Boolean logic**.

## Run locally

Use Node.js 22 or newer. There are no packages to install.

```sh
npm run dev
```

Open **http://127.0.0.1:4173/**. Reload after editing source files.

```sh
npm test       # Validate equations and content relationships
npm run build # Create the static dist/ directory
npm start     # Preview dist/ after building
```

## What is included

- A subject library, lesson navigation, and searchable study content.
- Black dark mode by default, a light-mode toggle, and a saved theme preference.
- Visual notes explaining signals, blocks, summing points, pickoff points, and reduction strategy.
- Eight reduction rules, each with original and equivalent diagrams.
- A three-step warm-up and seven-step walkthrough of lecture Example 1(a).
- A feedback sandbox with adjustable gains, both feedback signs, and a singular-case explanation.
- A 12-question quiz with immediate explanations, review links, and resumable answers.
- Four five-variable Karnaugh-map layouts with selectable loops, coverage inspection, and variable-by-variable explanations.
- Logic review notes, a paper guide, and generated quizzes with staged map → loops → expression working.
- SOP/POS, don't-care, overlay/reflection, and truth-table/design practice across two to five variables.
- Saved logic quiz sessions, including partially completed current-question working.
- Section checkmarks, subject bookmarks, separate private notes per subject, and Markdown note downloads.

Progress, answers, theme, and notes stay in the current browser. There is no shared database or account sync. See [feature history](docs/FEATURES.md) and [lesson provenance](docs/LESSON_SOURCES.md).

## Deploy with Netlify

The user connects Netlify to GitHub. This project does not deploy itself.

Repository: [SeanixReal/SchoolNotes](https://github.com/SeanixReal/SchoolNotes) (private).

`netlify.toml` supplies:

| Setting | Value |
| --- | --- |
| Base directory | Repository root |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Node version | `22` |
| Environment variables | None required |

Pages use hash links, so lesson and quiz links work on a static host without SPA rewrite rules. The lecture PDF is not included in the deployable files.

## Project map

```text
site/
  index.html          App entry, metadata, early theme restoration
  styles.css          Responsive layout and both theme palettes
  src/
    app.js            Lesson views, routing, interactions, local storage
    catalog.js        Subjects and lesson metadata
    content.js        Rules, quiz items, sections, search entries
    diagrams.js       Accessible SVG figures and walkthrough steps
    models.js         Pure transfer-function calculations
    logic/            Scoped logic component, Boolean helpers, quiz engine, and review content
scripts/
  serve.mjs           Local HTTP preview
  build.mjs           Static build
tests/
  models.test.js      Equation and content validation
  logic.test.js       Boolean equivalence, minimization, seatwork, and seed validation
docs/                 Architecture, sources, features, and QA
netlify.toml          Deployment settings for your Netlify connection
```

See [CONTRIBUTING.md](CONTRIBUTING.md) before adding a subject or lesson. [PRODUCT.md](PRODUCT.md) records the product scope and [DESIGN.md](DESIGN.md) records the visual system.

## Git workflow

Use a feature branch for substantial changes. Keep source and documentation in the same commit, run tests and the build, then push through your configured GitHub remote.

```sh
git switch -c add-a-lesson
npm test
npm run build
git add .
git commit -m "Add a documented lesson"
git push -u origin add-a-lesson
```

`dist/`, PDF renders, local browser state, and credentials are excluded from Git. The GitHub Actions workflow checks tests and the build on pushes and pull requests.
