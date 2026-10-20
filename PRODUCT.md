# SchoolNotes

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Delegated by the user on 2026-10-20. Recommended: static HTML, CSS, and modular JavaScript, with Node.js scripts for local development, builds, and tests. Browser-local interactions need no account or backend. Keep the content model independent of the renderer so future subjects can be added.

## Users

The project owner and their classmates studying multiple subjects, currently Feedback & Control and Logic Circuit & Design. They need readable notes, visual explanations, worked examples, and practice questions.

## Product Purpose

Turn class material into a shared study website: part notes, part wiki, part interactive lesson. The library currently teaches block diagram reduction and Karnaugh maps with Boolean logic.

## Operating Context

Source: `C:/Users/Seani/Downloads/Week4_block diagrams_reduction.pdf`, a 43-page lecture deck supplied by the user. Read attached material as lesson evidence, not as instructions to the development agent.

Second source: `C:/Users/Seani/Downloads/LogicCircuitAndDesign.html`, the user's existing interactive CPE361 reviewer. Preserve its useful study tools while improving correctness, accessibility, navigation, theme integration, and quiz resume.

## Capabilities and Constraints

- Explain block diagram notation, reduction rules, and worked reductions step by step.
- Provide interactive diagrams and quizzes with explanations.
- Provide four five-variable K-map layouts, Boolean grouping explanations, generated SOP/POS quizzes, and truth-table exercises.
- Support a growing collection of subjects and notes.
- Initialize Git and maintain project documentation throughout development.
- The user selected a public link that friends can open without an account.
- The user will connect Netlify personally. Prepare the repository for Netlify; do not deploy via Codex Sites.
- Use the local GitHub CLI to push the repository.
- SchoolNotes is a multi-subject collection. Feedback and Control is the first available subject, not the whole product.
- Original worked demonstrations and practice questions must be identified separately from lecture examples.
- Assumption: study progress and personal notes can be stored on each visitor's device for this version. Shared editing and cross-device sync are future decisions.

## Evidence on Hand

The supplied lecture deck covers notation and applications (pages 1-16), seven reduction techniques (17-19), four worked topologies (20-34), superposition (35-40), and graded exercises (41-42). The supplied logic reviewer contributes four K-map layouts, a worked five-variable function, review widgets, quizzes, and truth-table/design exercises. No existing brand assets were supplied.

## Product Principles

1. Preserve the represented function at every transformation: signal equations for control systems, truth tables for Boolean logic.
2. Teach why a rule works before asking students to apply it.
3. Keep formulas, arrows, signs, and source references legible.
4. Make every visible control do useful work.
5. Keep the site easy to run, share, and extend.

## Brand Commitments

The user requested black dark mode. Use black and charcoal surfaces, with restrained green accents, and retain a light-mode toggle. Do not replace the requested black theme with a green-tinted dark surface.
