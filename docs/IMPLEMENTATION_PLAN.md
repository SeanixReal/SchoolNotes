# First lesson: block diagram reduction

## Scope

A responsive study wiki with a complete Feedback and Control lesson, interactive rule diagrams, an explained reduction walkthrough, a feedback gain sandbox, a practice quiz, a searchable reference, and device-local learning progress and personal notes.

## Content boundaries

Read the lecture PDF for mathematical content. Recreate diagrams as semantic SVG rather than publishing the original slide deck. Cite page ranges beside lesson sections. Original learning examples and quiz items are identified as authored practice.

## Planned structure

```mermaid
flowchart LR
  Lecture[Lecture PDF] --> Provenance[Source and equation notes]
  Provenance --> Content[Lesson content modules]
  Content --> Read[Guided lesson]
  Content --> Lab[Reduction lab]
  Content --> Quiz[Practice quiz]
  Content --> Reference[Quick reference]
  Read --> Local[Device-local progress and notes]
  Lab --> Local
  Quiz --> Local
```

## Delivery

1. Inspect slide diagrams and validate the rules from signal equations.
2. Build the static site and document its content and extension model.
3. Check mathematical behavior and browser interactions; inspect desktop and mobile layouts.
4. Initialize and commit Git history.
5. Push the verified source to GitHub through the local CLI. The user will connect and deploy with Netlify personally. Do not publish through Codex Sites.

## Current implementation

The lesson, live SVG rules, two walkthroughs, feedback sandbox, explained quiz, subject library, search, bookmarks, local notes, and black dark mode are implemented. Mathematical tests and the build pass. Browser verification and the finish review are complete; the review's three fixes were scored resolved. The final delivery step is the initial GitHub push. The user owns the Netlify connection and deployment.
