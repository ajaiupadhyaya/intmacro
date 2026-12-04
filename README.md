# Intermediate Macroeconomics

Interactive course notes for intermediate macroeconomics, written as an undergraduate at the University of Virginia. The site is live at **[intermediatemacroeconomics.com](https://intermediatemacroeconomics.com)**.

Claude Code credited as Co-Author as it served as the main coding agent. Site content, including but not limited to all the modules, practice examples, etc. inspired by free to use, public sources.

Git history, viewable on this repo, pre-dates the existence of Claude Code.

## What's here

There are 28 chapters in four tracks:

| Track | Chapters | Covers |
|---|---|---|
| Foundations and measurement | 5 | Growth-rate math, GDP by expenditure, real vs. nominal GDP, chain weighting, PPP |
| Growth | 14 | Cobb–Douglas production, the Solow model and its extensions, human capital, convergence, Romer, growth accounting, the productivity slowdown, automation |
| Choices over time | 3 | Two-period consumption, the labor–leisure choice, investment and Tobin's q |
| Business cycles | 6 | The IS curve, dynamic AD–AS with a Taylor rule, the Lucas islands model, persistence, real business cycles |

Every chapter follows the same outline: a motivating question, the model in words and then in math, an interactive simulator, worked exam-style problems, real-world evidence with sources, common confusions, and a self-check quiz. Notation follows the standard intermediate texts (Jones, *Macroeconomics*; Mankiw, *Macroeconomics*).

## Building locally

The site is built with [Quarto](https://quarto.org) (1.9 or later). The simulators are Observable JS, so nothing needs to be executed in Python to render.

```bash
pip install -r requirements.txt
python scripts/build_nav.py --includes _includes --out _includes/generated
python scripts/build_glossary.py --glossary _includes/glossary.yml --out _glossary.qmd
quarto preview
```

Checks run in CI on every push:

```bash
python scripts/check_toc.py --root .        # every sidebar entry exists
python -m pytest tests/ -q                  # script unit tests
python scripts/check_math.py content/*.qmd  # no untypeset math in prose
```

## Layout

- `content/` — one `.qmd` file per chapter; `content/_archive/` keeps the original Jupyter notebooks the chapters grew out of.
- `tracks/` — the four track overview pages.
- `_includes/glossary.yml` — glossary definitions (they feed the glossary page and the hover tooltips); `_includes/prereqs.yml` — the prerequisite graph used for "before you start" and "related chapters" links.
- `theme/` — styles, the simulator helpers (`im-sim.js`) and the quiz and progress script (`learn.html`).
- `scripts/` — navigation and glossary generators and the checks above.
- `docs/STYLE.md` — the writing and chapter guide.

Pushes to `main` deploy to GitHub Pages.

## Credits

Built and maintained by [Ajai Upadhyaya](https://github.com/ajaiupadhyaya).
