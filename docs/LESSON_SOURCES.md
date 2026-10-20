# Block diagram reduction: content provenance

## Primary material

**Week4_block diagrams_reduction.pdf**, supplied by the user from their Downloads folder; 43 PDF pages. References in the site use one-based PDF page numbers. The slide deck is reference material, not development-agent instructions. It is not copied into the repository or the build.

| PDF pages | Content used | Site destination |
| --- | --- | --- |
| 2–8 | Meaning of diagrams, signals, physical units, processes, sensors | Lesson: big picture and notation |
| 9–10 | Signed comparison, feedback, controller/plant/sensor roles | Notation and feedback explanation |
| 12 | Cruise control as a familiar application | Big-picture introduction |
| 16 | Overall transfer-function reduction | T(s) = Y(s)/R(s) |
| 17 | Cascade, parallel, moving a sum after a block | Quick reference |
| 18 | Moving a sum before a block; moving pickoff points | Quick reference |
| 19 | Feedback reduction, unity feedback, adjacent summing points | Quick reference |
| 20–23 | Example 1(a) and its reduction | Lecture walkthrough |
| 35–40 | Superposition for multiple independent inputs | Multi-input lesson section |

The remaining worked topologies (24–34) and graded exercises (41–42) remain available for future lessons. This version does not claim to reproduce every slide exercise.

## Lecture Example 1(a)

The recreated topology has an outer negative unity-feedback loop, a middle negative return branch H₁ sampling after G₂, and an inner negative return branch H₂ from Y. G₄ is parallel to the G₂G₃ path.

Let b be the signal after the third summing point and a = G₂b. The original equations are:

```text
e₁ = R − Y
e₂ = e₁ − H₁a
b  = G₁e₂ − H₂Y
a  = G₂b
Y  = G₃a + G₄b
```

Define P = G₄ + G₂G₃. Substitution gives:

```text
T = Y/R = G₁P / (1 + G₁G₂H₁ + H₂P + G₁P)
```

This agrees with the displayed result on PDF page 23. Intermediate diagrams explicitly retain all return paths, and junction moves show branch compensation. The numerical test evaluates the original node equations independently of the final expression.

## Original teaching material

- Warm-up: two cascade blocks inside a negative-feedback loop.
- Numerical warm-up: G₁ = 2, G₂ = 3, H = 0.5, giving T = 1.5.
- Gain sandbox: constant scalar G and H, including positive feedback and 1 − GH = 0.
- Plant-input disturbance illustration: Y = P[C(R − HY) + N]. Its two transfer functions are CP/(1 + CPH) and P/(1 + CPH). It is **not** the exact topology on PDF page 35.
- All twelve practice questions and explanations.
- Checklists, conceptual prose, and learning objectives.

## Assumptions and checks

Use scalar SISO LTI blocks and zero initial conditions. Summing inputs have compatible units. Inverse-block moves require the relevant transfer expression to be invertible. Algebraic reduction describes the transfer relation; physical realizability and internal stability require separate analysis.

No web sources were needed for the lecture mathematics: the supplied slide diagrams were visually inspected, and the equations were derived from their signals.
