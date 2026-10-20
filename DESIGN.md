---
name: SchoolNotes
description: A mathematical atlas for shared lessons, diagrams, and practice.
colors:
  paper: "#0b0b0b"
  surface: "#141414"
  rail: "#101010"
  ink: "#e8e8e4"
  muted: "#b4b5ae"
  green: "#b6d49c"
  green-hover: "#cbe5b2"
  on-green: "#172011"
  sage: "#191919"
  line: "#30312d"
  accent-bg: "#292217"
  light-paper: "#fafbf9"
  light-surface: "#fff"
  light-rail: "#f0f3ed"
  light-ink: "#243d34"
  light-muted: "#586b60"
  light-green: "#245c46"
  light-green-hover: "#174b37"
  light-on-green: "#fff"
  light-sage: "#e9f0e8"
  light-line: "#dce4d9"
  light-accent-bg: "#fbf1df"
  focus: "#b77a2e"
typography:
  display:
    fontFamily: "Figtree, Segoe UI, sans-serif"
    fontSize: "clamp(36px, 4.5vw, 58px)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.035em"
  preview-title:
    fontFamily: "Figtree, Segoe UI, sans-serif"
    fontSize: "25px"
    fontWeight: 550
    lineHeight: 1.3
    letterSpacing: "-0.023em"
  headline:
    fontFamily: "Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.023em"
  title:
    fontFamily: "Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.012em"
  body:
    fontFamily: "Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  reading:
    fontFamily: "Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.85
  label:
    fontFamily: "Segoe UI, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.6
  math:
    fontFamily: "Cambria, Times New Roman, serif"
    fontSize: "1.2em"
    letterSpacing: "0.015em"
rounded:
  small: "5px"
  control: "7px"
  answer: "9px"
  panel: "10px"
  feature: "14px"
spacing:
  compact: "8px"
  label-gap: "12px"
  text-gap: "15px"
  panel: "20px"
  section-inset: "24px"
  gutter: "25px"
  wide-gap: "40px"
components:
  button-primary:
    backgroundColor: "{colors.green}"
    textColor: "{colors.on-green}"
    rounded: "{rounded.control}"
    padding: "11px 17px"
  button-primary-hover:
    backgroundColor: "{colors.green-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "11px 17px"
  button-secondary-hover:
    backgroundColor: "{colors.sage}"
  button-text:
    textColor: "{colors.green}"
    rounded: "{rounded.control}"
    padding: "11px 4px"
  reference-search:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "10px 13px"
    width: "100%"
  equation-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "24px 15px"
  quiz-answer:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.answer}"
    padding: "15px 18px"
  reduction-preview:
    backgroundColor: "{colors.sage}"
    textColor: "{colors.ink}"
    rounded: "{rounded.feature}"
    padding: "23px 25px"
---

# Design System: SchoolNotes

## Overview

**Creative North Star: "Signal Atlas"**

SchoolNotes uses the clarity of a mathematical atlas: readable lesson columns, precise diagrams, and equations that stay beside the reasoning. The visual language supports a growing subject library; the current block diagram lesson supplies the first complete expression.

Black and charcoal are the default canvas, with green reserved for actions, progress, and signal emphasis. Light mode uses white paper and pale sage figure plates. The implemented world adapts the original forest-ink direction to the user's explicit black-dark-mode preference.

**Key Characteristics:**
- Clear reading hierarchy with a persistent subject rail on large screens.
- Flat paper and figure plates, quiet borders, and restrained green accents.
- Serif mathematics, labeled SVG signals, and explicit scroll cues for wide diagrams.
- Useful controls with visible keyboard focus and reduced-motion support.

Source of truth: `site/styles.css`, `site/index.html`, and `site/src/app.js`. This is a scan of the shipped system, not a mockup specification. The frontmatter records dark defaults; `light-` entries are their light-theme counterparts. Runtime components use the matching CSS custom properties.

## Colors

The palette puts neutral reading surfaces first and uses botanical green as a functional accent.

### Primary
- **Signal Green** (`green`, `green-hover`, `on-green`): primary actions, selected study modes, lesson progress, and active diagram steps. The light equivalents use forest ink; dark mode uses a pale green with a dark foreground.

### Secondary
- **Caution Plate** (`accent-bg`): mathematical cautions and feedback requiring another look; their foreground colors are component-specific.
- **Keyboard Amber** (`focus`): the global keyboard-focus outline.

### Neutral
- **Black Paper** (`paper`), **Charcoal Surface** (`surface`), and **Charcoal Rail** (`rail`): the page, elevated-content plane, and subject navigation.
- **Quiet Plate** (`sage`) and **Divider** (`line`): figure grouping and structural separation. The historical `sage` token is neutral charcoal in dark mode.
- **Reading Ink** (`ink`) and **Supporting Ink** (`muted`): text hierarchy.
- The `light-` counterparts supply warm white paper, white surfaces, sage rail and plates, forest text, and pale dividers.

### Named Rules

**The Black Canvas Rule.** Keep dark page, surface, rail, and general figure-plate tokens black or charcoal. Use green to communicate action or signal state rather than tinting the whole page.

## Typography

**Display Font:** self-hosted Figtree, falling back to Segoe UI and sans-serif. The variable font is bundled at `site/assets/fonts/figtree-variable.ttf` and preloaded.

**Body Font:** Segoe UI, then platform sans-serif fallbacks. General section and subsection headings inherit this stack; Figtree is applied to the page title, brand, and reduction-preview title.

**Math Font:** Cambria with Times New Roman for inline HTML mathematics; SVG labels use Cambria with Georgia.

### Hierarchy
- **Display:** the main page title uses the frontmatter display role. It becomes a fixed size at the mobile breakpoints; the brand uses the same Figtree voice at a smaller size and weight (650).
- **Headline / Title:** lesson sections and subsections use the recorded body-family heading roles. The reduction preview has its own Figtree title role.
- **Body / Reading:** body establishes the interface rhythm; lesson paragraphs use the more open reading role. Paragraphs cap at (72ch). Introductory copy uses (16px), line-height (1.75), and a maximum width of (680px).
- **Label:** navigation and functional labels use the body stack; smaller metadata varies from (10px) to (13px). Progress and gain outputs use tabular numerals.
- **Math:** formulas use the recorded relative size. Stacked fractions have a visible division line and separate numerator and denominator padding. Display equations use larger local sizes rather than a different family.

### Named Rules

**The Equation Companion Rule.** Keep mathematical notation visually distinct from prose and show the signal equation alongside the diagram or explanation it supports.

## Layout

The desktop shell has a fixed subject rail (245px), a main workspace offset by that width, horizontal workspace padding (52px), and a workspace maximum width (1600px). The topbar, page heading, study tabs, and reading area establish a continuous column. Subject lists use divider-separated rows rather than a grid of cards.

The reading layout pairs a flexible article with a sticky local contents column (190px) across a gap (45px). Lesson sections are separated by (60px); components use the compact and panel spacing steps in the frontmatter. The reduction preview pairs explanatory copy with a larger diagram area. Lab explanations pair the current move with a narrower "Why this works" panel.

- At and above (1600px), workspace padding grows to (65px) and the preview gains more space.
- At and below (1180px), the rail becomes (220px), workspace padding becomes (32px), and the local contents column disappears. Reference comparisons stack.
- At and below (900px), the preview and lab explanation become single columns; sandbox controls move below their diagram.
- At and below (760px), navigation becomes a sliding drawer (260px), the workspace has no rail offset, and its gutters become (25px). The page title is (42px), section headings are (25px), and article spacing tightens to (45px). Reference navigation becomes a horizontal strip.
- At and below (450px), gutters become (20px), the page title becomes (37px), comparisons stack, and action groups wrap where needed.

Wide lab diagrams retain a minimum width (750px) inside a keyboard-focusable horizontal scroll container at the drawer breakpoint. Reference diagrams retain (440px) at the smallest breakpoint. Both expose explicit scroll instructions where the horizontal viewport is constrained. Other page content stays within the viewport.

## Elevation & Depth

Reading surfaces are flat. Tone, borders, and spacing establish hierarchy. Small shadows are confined to the selected segmented control, modal search, toast, and open mobile drawer; lesson panels do not acquire decorative lift. Exact shadow and motion values live in `.impeccable/design.json`.

**The Reading Plane Rule.** Keep article and diagram panels flat so equations and signal paths carry the visual attention.

## Shapes

Controls have gently rounded corners, and reading/diagram plates use a broader radius. Frontmatter names the recurring control, answer, panel, and feature sizes. Most structural borders are thin (1px). Circular step numbers, pickoff dots, and summing points convey count or diagram meaning; SVG transfer blocks remain rectangular with control-size corner rounding. SVG wires use rounded joins and caps.

## Components

### Buttons

Compact, legible actions: primary green, secondary surface with a border, and text actions in green. Standard buttons have a minimum height (44px); the preview has a smaller contextual variant. Hover changes background without movement. Disabled buttons reduce opacity to (.45). Icon actions use outlined SVGs and accessible names; most are square (42px).

Keyboard focus uses a global outline (3px) with offset (4px). Preserve it for interactive additions. Do not substitute a visual-only hover state.

### Cards / Containers

Equation panels center serif notation on the surface token with a divider border and panel corners. Preview and sandbox plates use the figure-plate token; the lab and reference figures have closely related component-specific plate colors. Callouts pair a small SVG with explanatory text; cautions use amber. These semantic content panels may retain restrained green undertones in dark mode.

### Inputs / Fields

Reference search and select fields use a thin border and control corners. Personal notes use a larger resizable editor with generous line-height (1.9) and a visible local-save status. Range inputs use the primary accent and pair their labels with a numerical output. Labels and focus indicators remain visible.

### Navigation

The subject rail combines icon links, a nested current lesson, numbered lesson sections, and local progress. Active subject links have a tonal fill; active study tabs use a green underline (2px). On mobile, keep the drawer accessible through the menu button and show current state in the study tabs. Search opens a native modal dialog, and theme choice persists in browser storage.

### Signal diagrams and reduction steps

SVG arrows, summing signs, branch dots, block labels, and fraction rules are instructional content. The active transformation changes the relevant block and wire treatment; its emphasis animation lasts (.4s). Step controls and the companion explanation update together. Preserve signs and signal relationships when redrawing a topology, and use the original/equivalent pairing in quick reference.

### Practice answers

Answer options are full-width bordered rows with a letter marker. Selection, correct, and incorrect states change border and fill. Checked answers also carry text status and an explanation, so color does not carry the whole result. Keep the explanatory tone calm and actionable.

## Do's and Don'ts

### Do:
- **Do** keep black and charcoal as the dark reading canvas and retain the light-theme counterpart.
- **Do** reuse the subject rail, study tabs, reading rhythm, and equation treatment for new subjects.
- **Do** preserve arrow direction, junction signs, labels, and equations as mathematical content.
- **Do** keep wide diagrams legible in a horizontal scroll region with a visible cue and keyboard focus.
- **Do** respect reduced-motion preferences; the stylesheet removes transitions and animations when requested.

### Don't:
- **Don't** turn dark-mode page surfaces into a green-tinted canvas.
- **Don't** shrink a complex topology until its labels or summing signs become unreadable.
- **Don't** rely on color alone to communicate quiz results or diagram meaning.
- **Don't** add decorative shadows to the flat article and figure planes.
