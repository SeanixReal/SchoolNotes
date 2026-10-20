# SchoolNotes implementation record

## Scope

A responsive multi-subject study wiki. Feedback & Control includes a complete block diagram reduction lesson and lab. Logic Circuit & Design adds Karnaugh-map exploration, review notes, generated quizzes, truth-table exercises, and a paper guide. Search, theme, bookmarks, and subject-specific notes belong to the shared shell.

## Content boundaries

Read the lecture PDF for mathematical content. Recreate diagrams as semantic SVG rather than publishing the original slide deck. Cite page ranges beside lesson sections. Original learning examples and quiz items are identified as authored practice.

## Planned structure

```mermaid
flowchart LR
  Lecture[Lecture PDF] --> Provenance[Source and equation notes]
  Reviewer[Supplied logic reviewer] --> Provenance
  Provenance --> Content[Lesson content modules]
  Content --> Read[Guided lesson]
  Content --> Lab[Reduction lab]
  Content --> Quiz[Practice quiz]
  Content --> Reference[Quick reference]
  Content --> Logic[K-map explorer and logic practice]
  Read --> Local[Device-local progress and notes]
  Lab --> Local
  Quiz --> Local
  Logic --> Local
```

## Delivery

1. Inspect slide diagrams and validate the rules from signal equations.
2. Build the static site and document its content and extension model.
3. Check mathematical behavior and browser interactions; inspect desktop and mobile layouts.
4. Initialize and commit Git history.
5. Push the verified source to GitHub through the local CLI. The user will connect and deploy with Netlify personally. Do not publish through Codex Sites.

## Current implementation

The initial Feedback & Control implementation was verified, reviewed, documented, and pushed to GitHub. Logic Circuit & Design is integrated with independent Boolean checks and browser verification of map/loop/expression solving and reload-safe quiz state. Its finish review's two accessibility fixes were implemented, recaptured, and scored resolved. Tests and the static build pass, and the source is ready for GitHub delivery. The user owns the Netlify connection and deployment.
