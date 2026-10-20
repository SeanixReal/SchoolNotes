# Contributing to SchoolNotes

## Keep the study space broad

Subjects belong in `site/src/catalog.js`. Feedback and Control is one subject, not the identity of the whole site. Add a subject only when there is real material to publish; do not pad the library with invented courses or non-working lesson links.

The app currently has a Feedback & Control renderer and an isolated Logic Circuit & Design module under `site/src/logic/`. Adding a lesson requires its own content/view implementation and a registered route in `site/src/app.js`, not just a catalog row. As the library grows, use a lesson-module registry before duplicating routing logic. Keep pure mathematical helpers separate from DOM code so they can be tested independently.

## Add or revise a lesson

1. Record the supplied source, its page numbers, assumptions, and any discrepancies in `docs/LESSON_SOURCES.md`.
2. Register its subject and metadata in `site/src/catalog.js`.
3. Author the reading content and a working route. Keep general site navigation separate from subject-specific content.
4. Draw mathematical diagrams with SVG and give them a title and a text description. Preserve arrows, signs, junctions, and intermediate signal names.
5. Identify original demonstrations and practice questions. Do not present them as copied lecture examples.
6. Validate calculations against independent equations or truth tables. Test meaningful mathematical edge cases, not copies of the implementation. For logic, check every care row and keep don't-care rows explicit.
7. Check the lesson on a narrow screen, with a keyboard, and in black and light themes.
8. Update feature notes, architecture, source documentation, and any affected diagrams in the same change.

## Writing and notation

- Explain why a transformation preserves a signal before introducing a shortcut.
- Keep G(s) notation consistent and declare when G is shorthand.
- Separate negative and positive feedback carefully.
- State any invertibility or linearity assumptions.
- Do not infer dynamic stability from a constant-gain calculation.
- For logic, declare variable order, distinguish minterms (ones) from maxterms (zeros), and state whether an expression represents F or its complement.
- Explain why changing variables disappear from a loop. Use text/patterns as well as loop colors.
- Use visible text as well as color for answer and progress states.

## Verification

```sh
npm test
npm run build
```

Use the local preview for interaction and responsive checks. Keep temporary captures under `.impeccable/review/` or `artifacts/`; do not commit them.

## Publishing

The owner connects and manages Netlify. Keep `netlify.toml` accurate, but do not connect an account or publish to another hosting service without a new instruction.
