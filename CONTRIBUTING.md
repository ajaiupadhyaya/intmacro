# Contributing

Corrections and improvements are welcome. If you spot an error in a model, a number or a quiz answer, opening an issue with the chapter and a sentence on what's wrong is the most useful thing you can do.

## Editing a chapter

1. Each chapter is a single file in `content/`. Read `docs/STYLE.md` first: it sets the section order, the quiz markup and the rules for typesetting math.
2. Keep one chapter per model. If new material overlaps an existing chapter, add it to that chapter rather than starting a parallel one.
3. If you add a chapter, add it to the sidebar in `_quarto.yml`, to the home page and track page, and to `_includes/prereqs.yml`.
4. New glossary terms go in `_includes/glossary.yml` (`term`, `short`, `first_mention`, `aka`). Mark the first use in a chapter with `[term]{.im-glossary-term}`.
5. Empirical claims need a named source (FRED, BEA, BLS, Penn World Table, World Bank and so on) and a year.

## Before you open a pull request

```bash
python scripts/check_toc.py --root .
python -m pytest tests/ -q
python scripts/check_math.py content/<chapter>.qmd
quarto render
```

Then open the chapter in `quarto preview`, move every slider, and answer every quiz question once to make sure nothing is broken.

## The archive

`content/_archive/` holds the original notebooks that the chapters were built from. Don't delete from it; it isn't rendered.
