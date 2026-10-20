# Verification record

Date: 2026-10-20.

## Mathematical and content checks

`npm test` currently passes seven meaningful checks:

- Cascade and signed-parallel combinations match direct signal evaluation.
- Both feedback signs obey the original loop equations; singular and no-feedback cases are handled.
- Lecture Example 1(a) matches independent original node equations for several gain sets.
- Summing-point and pickoff compensation preserve signal values.
- Two-input superposition reconstructs the original loop equation.
- Quiz items have valid answers and scoring.
- Search and quiz references resolve to available content.

## Browser checks

Verified in the Codex in-app browser at a 1440-pixel desktop viewport, the user's 853-pixel viewport, and a 390-pixel phone viewport:

- Hero reduction steps, both walkthroughs, and all seven lecture steps.
- Adjustable feedback gains, both signs, and positive-feedback denominator zero at G = 2, H = 0.5.
- Correct and incorrect quiz feedback, navigation, results, review, and restart. An intentional wrong answer followed by eleven correct answers yielded 11/12 and 92%.
- Search results, no-results feedback, and rule navigation.
- Notes and progress persist after reload; temporary QA notes and checkmarks were removed.
- Bookmarks appear in the subject library and can be removed.
- Black theme, light theme, toggle labels, and theme persistence after reload.
- Mobile drawer, subject library, lesson tabs, quiz, and rule views.
- No console errors or warnings were observed during these checks.

Phone diagrams with dense topology use bounded horizontal scrolling to preserve label readability. The hidden mobile navigation is removed from visibility until opened. Print and note-download controls are implemented; final verification of a physical printout is outside this browser check.

## Visual review

Captures are kept in `.impeccable/review/` and excluded from Git. The design detector reported one colored-shadow warning; the shadow was replaced with neutral elevation. A fresh finish review identified three material fixes: distinct display lettering, mobile heading whitespace, and discoverability of horizontal diagram scrolling. All three were implemented, recaptured, and scored **resolved** by the reviewer; the verdict was **ship** at the scope of those fixes.

| Reviewed fix | Final verdict |
| --- | --- |
| Visible scroll cue and keyboard-accessible wide figures | Resolved; browser reached the horizontal scroll limit |
| Self-hosted display face and brand tracking | Resolved; Figtree loads locally and tracking is −0.035em |
| Mobile hero heading whitespace | Resolved; sentence spacing is correct |

## Delivery boundaries

The user will connect Netlify personally. No production deployment was run. An initial Codex Sites registration created an unpublished draft before the user changed the hosting direction. The connector exposes no deletion operation, so draft deletion could not be completed through the available tools. The draft is not the application's Git remote or deployment configuration.
