# Verification record

Date: 2026-10-20.

## Mathematical and content checks

`npm test` currently passes thirteen meaningful checks. Seven cover Feedback & Control:

- Cascade and signed-parallel combinations match direct signal evaluation.
- Both feedback signs obey the original loop equations; singular and no-feedback cases are handled.
- Lecture Example 1(a) matches independent original node equations for several gain sets.
- Summing-point and pickoff compensation preserve signal values.
- Two-input superposition reconstructs the original loop equation.
- Quiz items have valid answers and scoring.
- Search and quiz references resolve to available content.

Six cover Logic Circuit & Design:

- Valid Boolean cubes, invalid diagonal pairs, and wrap-around corner groups.
- Original-function SOP/POS polarity, including a source example that actually represents the complement.
- Both five-loop seatwork covers on all 32 input rows, with minimum cost of five terms and fourteen literals.
- Minimized SOP and POS on every care row across 48 seeded two-to-five-variable functions, including don't-cares.
- Constants, normalized apostrophes, malformed expressions, and bounded input parsing without code evaluation.
- Reproducible random sequences and complete two-subject catalog metadata.

`npm run build` also passes and copies both subjects into the static `dist/` output.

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

### Logic subject browser checks

Checked the integrated subject in black mode at 1440 × 1000, 853 × 884, and 390 × 844, plus the light-mode explorer:

- All five native modes open; all four source map layouts are selectable. Keyboard Enter selects a named minterm. Phone pages have no document-wide horizontal overflow; dense maps scroll within named, focusable regions.
- Review disclosures and grouping widgets work. The POS don't-care widget groups original zeros and recalculates when x cells are included or ignored. The paper guide includes the function, four layouts, loop locations, and final SOP.
- Incorrect answers receive useful feedback. A corrected loop answer earns credit within two checks; revealing an answer earns zero. A three-question attempt produced 2/3 and 67%, and its results survived reload.
- Partial truth-table entries, incorrect-check feedback, map values, selected loops, pattern/term inputs, completed questions, and scores survived reload and native mode navigation in generated quizzes.
- A full POS solve for `F = ΠM(9,11,12,13,14,15)` accepted the original zero rows, loops `11--` and `1--1`, and `(A'+B')(A'+D')`, awarding 3/3. Loop entries were reloaded before checking.
- A standalone maxterm truth-table exercise with three don't-care rows accepted all 16 outputs, including the original zero rows. Standalone exercises are session-only, as documented.
- Subject-specific notes persist without appearing in the other subject. Logic bookmarks appear in the library and can be removed. Temporary QA notes, bookmarks, and generated quiz state were cleared through UI controls.
- Topic controls preserve at least one selected topic. Settings support 3, 5, 8, and 10 questions. The final QA setup returned to all seven topics and five questions.
- Mobile drawer closes after navigation. Shared search, headings, breadcrumbs, theme, and subject links use the integrated shell.
- No console errors or warnings were observed.

## Visual review

Captures are kept in `.impeccable/review/` and excluded from Git. The design detector reported one colored-shadow warning; the shadow was replaced with neutral elevation. A fresh finish review identified three material fixes: distinct display lettering, mobile heading whitespace, and discoverability of horizontal diagram scrolling. All three were implemented, recaptured, and scored **resolved** by the reviewer; the verdict was **ship** at the scope of those fixes.

| Reviewed fix | Final verdict |
| --- | --- |
| Visible scroll cue and keyboard-accessible wide figures | Resolved; browser reached the horizontal scroll limit |
| Self-hosted display face and brand tracking | Resolved; Figtree loads locally and tracking is −0.035em |
| Mobile hero heading whitespace | Resolved; sentence spacing is correct |

### Logic extension review

The capture matrix includes the desktop explorer, full explorer, phone top and map detail, the user's 853-pixel review view, light-mode detail, phone quiz setup, and the two-subject library. Captures were opened to confirm their content and viewport. IAB image dimensions exclude the scrollbar and differ in height from reported CSS viewport dimensions; no manual resizing or cropping was applied. A single detector invocation returned an operational exit code 1 alongside palette/type/radius advisories; its output was truncated by the command tool. It is a partial check, not a clean detector result.

The fresh finish review requested two material accessibility fixes: focus/scroll continuity through destructive redraws, and truth-table button names including row/output/current value. A shared focus helper now restores logical controls after complete event dispatch, preserves horizontal scroll, and leads into the next solve stage. Arrow-key layout navigation focuses the new live tab. Both truth-table generators expose current-state labels.

Browser verification of this fix batch:

- Consecutive Enter presses cycled quiz and standalone truth-table answers while the replacement button retained focus. Labels included `Row 0, output Z, value 0`, `value 1`, and the standalone output name.
- Two map-value cycles retained the same minterm's focus. Completing/revealing a stage focused the next stage heading.
- Consecutive loop selections kept cells 3 and 7 selected, with focus on minterm 7.
- In a five-variable phone quiz map, minterm 6 retained focus across repeated selection/deselection. Its replaced scroll container retained `scrollLeft = 191` (490-pixel content in a 299-pixel panel); document position differed by one rounded pixel.
- Consecutive arrow-key layout changes focused and selected the new live tabs. Explorer chips, explorer cells, and quiz setup choices also retained focus through redraws.

The required viewports were recaptured after the fix batch and validated by the reviewer. The final verdict was **ship**: both listed accessibility fixes were scored **resolved**, with no fix-batch visual regressions observed. This verdict covers those two scored fixes, not an exhaustive certification of every interaction. The remaining-findings list was clear.

## Delivery boundaries

The user will connect Netlify personally. No production deployment was run. An initial Codex Sites registration created an unpublished draft before the user changed the hosting direction. The connector exposes no deletion operation, so draft deletion could not be completed through the available tools. The draft is not the application's Git remote or deployment configuration.
