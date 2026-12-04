# Writing and chapter guide

Who reads this site: a student in intermediate macro who may be completely lost: behind on the reading, a midterm next week, maybe never comfortable with algebra. Every chapter should leave them able to (1) explain the model in plain words, (2) solve the kind of problem they'll see on homework and exams, and (3) connect it to something real.

The bar is a great TA or a Khan Academy lesson: warm, clear, one idea at a time, lots of worked numbers. Keep every equation and derivation the chapter already has. The point is to make the math *land*, not to remove it.

## Voice

- **Talk to one student.** Use "you". Short paragraphs, four sentences or fewer. Plain verbs.
- **Numbers before symbols.** Show a concrete case first ("a country saves 20% of its income and…"), then the general formula. After a formula, say in a sentence what it means.
- **Explain every symbol in words the first time it appears on the page**, even if an earlier chapter did.
- **Steps, with the why.** Break derivations into numbered steps. One line of "why this step" beside each.
- **Name confusions kindly.** "A lot of people think X. Here's where that goes wrong."
- **Analogies only where they illuminate**: a paycheck, rent, student loans, a coffee shop. Never forced, never cute for its own sake.
- **Encouraging, not cheesy.** No emoji, no "Great job!", no exclamation marks in exposition.

### Sounds-like-AI tells to avoid

These make text read as machine-written. Edit them out wherever you find them, including in text you didn't write.

- Em-dash chains. At most one em dash per paragraph; prefer a period, comma, colon or parentheses.
- "It's not X — it's Y" / "not just X, but Y" contrast framing as a habit.
- Lists of three for rhythm; stacked rhetorical questions.
- Words: delve, crucially, notably, essentially, in essence, it's worth noting, landscape, tapestry, robust, seamless, leverage, unlock, dive in, game-changer, "here's the thing".
- Bolding half of every sentence. Bold only the one phrase a skimmer must not miss.
- Summaries that repeat the paragraph above them.
- Over-hedging ("may potentially") and over-claiming ("always", "the whole story").

## Chapter structure

Keep this order. The four headings marked † must stay **exactly** as written, because the quiz and progress script (`theme/learn.html`) finds sections by them.

1. Front matter (title, subtitle) and the prereqs include — unchanged.
2. `::: {.im-hook}` — 2–4 sentences: a real situation or puzzle the chapter answers. ("Why is the average South Korean about 25 times richer than in 1960, while…")
3. `::: {.im-tldr}` — starts with `**The big idea.**` then 2–3 sentences.
4. `## You'll be able to` — 3–4 concrete, testable skills ("Compute…", "Explain why…", "Read a graph of…").
5. `## Explore the model` † — the prediction question, then the simulator. Leave simulator code working (see Code rules).
6. `## Core intuition` — the story in words, then `::: {.im-math-toggle}` with the full math in numbered steps.
7. `## What the simulator showed` † — what they should have noticed, tied to specific slider moves.
8. `## Work through it` — 1–2 worked examples in homework/exam style inside `::: {.im-worked}` blocks (format below). Real numbers, every step shown, a sanity check at the end.
9. `## In the real world` — `::: {.im-real-world}`: one or two real cases or data facts that the model explains (or fails to explain). Sourced (see Accuracy).
10. `## Common confusions` — existing `::: {.im-confusion}` blocks, rewritten in the voice above; add any important missing ones.
11. `## On the exam` — `::: {.im-exam-tip}`: how this topic usually gets asked (graph shift, compute a steady state, explain a policy), the traps, and a short "if you only remember three things" checklist.
12. `## Self-check` † — keep the existing questions (improve wording if needed) and add 1–3 more so there's a mix of concept and numeric questions.
13. The related-chapters include — unchanged.

Exercise chapters (`solow_model`, `adas_model`) keep their exercise-set shape but get the hook, the big idea, the voice pass, exam tips and real-world notes where they fit.

## Blocks

```markdown
::: {.im-hook}
Two sentences that make the student want the answer.
:::

::: {.im-worked}
#### Worked example: steady-state capital
**The question.** A country saves s = 0.25 of output, … Find k*.

**Step 1: write down the condition.** In the steady state, investment equals break-even investment, so s·k^α = (n + g + δ)·k.

**Step 2: …**

**Answer.** k* ≈ 6.1.

**Sanity check.** Higher s should raise k*. Try s = 0.30: k* rises to … ✓
:::

::: {.im-real-world}
#### In the real world: why US growth slowed after 1973
Text. Close with the source in italics, e.g. *Source: BLS multifactor productivity data.*
:::

::: {.im-exam-tip}
#### On the exam
- How it's asked: …
- Trap: …
- Remember: …
:::
```

`::: {.im-confusion}`, `::: {.im-tldr}`, `::: {.im-sim-hero}`, `::: {.im-math-toggle}` keep working as before. Don't invent other classes; ask the lead if you need one.

### Quiz markup (graded automatically)

```html
<div class="im-mcq">
<div class="im-q-label">Q3 · numeric</div>

Question text.

<details><summary>a\) option text</summary>
No. Why this is wrong, in a sentence or two.
</details>
<details><summary>b\) option text</summary>
**Correct.** Why it's right.
</details>
<details><summary>c\) option text</summary>
No. …
</details>
</div>
```

Exactly one option body starts with `**Correct.**`. A question with a single `<details><summary>Reveal answer</summary>…</details>` becomes a write-your-answer-then-check question; use that for numeric problems where you want the student to work it out. The prediction question at the top of "Explore the model" uses `class="im-mcq im-predict"`; leave those in place (improve wording if needed).

### Glossary terms

Mark a key term on first use with `[term]{.im-glossary-term}`. The term must exist in `_includes/glossary.yml` (same spelling, lowercase match) or the tooltip shows nothing. Don't edit that file directly: put new terms in the proposals file named in your brief, in the same YAML shape (`term`, `short`, `first_mention`, `aka`). The lead merges them.

## Accuracy

- **Check every formula and number** by computing it (node or python) against the chapter's own simulator code. Worked examples must match what the simulator shows for the same inputs.
- **Real-world facts must come from a source you actually opened during this task**: FRED, BEA, BLS, Penn World Table, World Bank, the Fed, IMF, or a standard textbook. Name the source and the year in the text. Round sensibly ("about 2% a year"). If you can't verify a number, leave it out or describe it qualitatively.
- Today's date is December 2026; don't describe old data as "current" without its year.
- Use mainstream intermediate-macro notation (as in Jones or Mankiw) and stay consistent with the rest of the site. Don't rename variables that the simulator code uses.
- If you find a real error in a model, an equation or a simulator, fix it and report it. Don't change model behaviour for style.

## Math and numbers

Every symbol a student reads should look the way it would in a textbook or on a whiteboard: italic letters, real subscripts and superscripts, proper fractions. Never `Y_T`, `(Y_T/Y₀)^(1/T)`, `k̃*` or a bare `g` in a sentence. `content/Preliminaries.qmd` is the worked reference: copy its patterns. `python3 scripts/check_math.py content/<file>.qmd` must report 0 issues before you are done.

### In prose (including quiz options, answers, worked examples, exam tips, captions)

**Typeset as math** with `$...$` (inline) or `$$...$$` (display):

- Any variable, even one letter alone in a sentence: "grows at rate $g$", "raise $s$", "the interest rate $r$".
- A variable set to a value: `$g = 0.02$`, `$g = 2\%$`, `$\alpha = 1/3$`, `$s = 0.20$`.
- Anything with a subscript, superscript, accent, star, Greek letter, fraction, exponent, root, or a function like $\ln$: `$Y_T$`, `$\tilde k^*$`, `$\bar Y$`, `$\pi_{t-1}$`, `$c_1$`, `$\ln(1+g)$`, `$1.04^{100}$`.
- A formula, even a short one: `$Y = C + I + G + NX$`, `$s\,f(\tilde k) = (n+g+\delta)\tilde k$`.

**Leave as plain text:**

- Plain numbers, money, years, percentages without a variable: "4%", "\$52,000", "1990", "3.53% a year".
- Arithmetic on plain numbers with no exponents or roots: "70/2 = 35", "3% + 2% = 5%", "0.2 × 1.58 = 0.316". (If it has an exponent or root, typeset it: `$2.5^{1/30} - 1$`.)
- Labels that are names, not variables: Country A, Country B, Q3, option letters, "MPK" used as a word.
- Money keeps its escaped dollar sign: `\$50,000`. Never an unescaped `$` for money.

**Notation table.** Use the chapter's own TeX for each symbol; match what its display equations already use (for example `\phi` vs `\varphi`).

| Plain text you will find | Write |
|---|---|
| k̃, ỹ, k̃* | `$\tilde k$`, `$\tilde y$`, `$\tilde k^*$` |
| Ȳ, b̄, z̄, ℓ̄ | `$\bar Y$`, `$\bar b$`, `$\bar z$`, `$\bar\ell$` |
| y*, k*, g* | `$y^*$`, `$k^*$`, `$g^*$` |
| Y₀, π₀, c₁, A₀, Y_T, s_y | `$Y_0$`, `$\pi_0$`, `$c_1$`, `$A_0$`, `$Y_T$`, `$s_y$` |
| α, β, δ, λ, ϕ/φ, θ, σ_local | `$\alpha$`, `$\beta$`, `$\delta$`, `$\lambda$`, `$\phi$`/`$\varphi$`, `$\theta$`, `$\sigma_{\text{local}}$` |
| s·f(k̃), a·b | `$s\,f(\tilde k)$`, `$a \cdot b$` |
| ln(1+g), ln Y | `$\ln(1+g)$`, `$\ln Y$` |
| x^(1/T), x^2 | `$x^{1/T}$`, `$x^2$` |
| −, ≈, ≤, × inside a formula | `-`, `\approx`, `\le`, `\times` |

**Mechanics.** No space just inside the dollar signs (`$g$`, not `$ g $`). Percent inside math is `\%`. Bold doesn't affect math, so write `**growth rate** $g$` rather than bolding the symbol. A variable named in a heading is typeset too (`### Where $\gamma$ comes from`), but don't add symbols to a heading that names none. Change notation only: never the wording, the numbers or the meaning.

### In simulators ({ojs} cells)

Import the helpers with the page's single import: `import {pinned, ghost, math, mathSvg} from "../theme/im-sim.js"`. (The helper is `math`, not `tex`: Observable already has a built-in `tex`.)

- **Slider labels:** `label: html\`savings rate ${math\`s\`}\`` or, for a symbol alone, `label: math\`\alpha\``. Words stay words.
- **Readouts (`md` / `html`):** put the formula in `math`, and keep numbers that change outside it, so a slider drag never re-typesets:
  `` md`**Steady state:** ${math`\tilde k^*`} = **${kstar.toFixed(2)}**` ``
- **Chart text (axis labels, `Plot.text`, titles):** write math between `$...$` in the string and wrap the chart in `mathSvg(...)`:
  `` return mathSvg(Plot.plot({y: {label: "capital per effective worker $\\tilde k$"}, marks: [Plot.text(..., {text: () => `$Y_T$ = ${v}`})]})) ``
  In a JS string, a backslash is written twice (`"$\\tilde k$"`); inside a template literal too (`` `$\\alpha$` ``). `mathSvg` handles letters, `_` and `^` (with or without braces), Greek, `\tilde \bar \hat \dot`, `\frac{a}{b}` (shown as a/b), `\text{...}`, `\ln`, `\cdot \times \approx \le \ge \to \infty`, and `-` as a true minus.
- **Legends and radio/select options** are HTML outside the chart: keep them in words.
- Code comments are not student-facing; leave them.

## Code rules for {ojs} cells

- Keep all existing simulators working. You may edit slider labels and chart captions; don't rename variables other cells depend on.
- Keep the comparison-run pattern (`import {pinned, ghost, math, mathSvg} from "../theme/im-sim.js"`, the "Pin this run for comparison" button, the gray dashed ghost marks). One import per page; OJS names are page-global.
- If you add a new simulator or calculator, follow the same patterns and check it parses.
