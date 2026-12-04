#!/usr/bin/env python3
"""Generate _glossary.qmd (alphabetical reference) from _includes/glossary.yml.

Run by Quarto pre-render. Standalone:
  python scripts/build_glossary.py --glossary _includes/glossary.yml --out _glossary.qmd
"""
from __future__ import annotations
import argparse, pathlib, sys
import yaml

HEADER = """---
title: "Glossary"
---

Key terms used across the book. Each links back to the chapter where it first appears.

"""

# Aliases that are symbols (k*, π, A₀, Ȳ, r + δ) are shown typeset, like the
# rest of the site; acronyms and words (TFP, GDP, "beta") stay plain text.
GREEK = {"α": r"\alpha", "β": r"\beta", "γ": r"\gamma", "δ": r"\delta", "λ": r"\lambda",
         "π": r"\pi", "σ": r"\sigma", "ℓ": r"\ell", "φ": r"\varphi", "ε": r"\varepsilon"}
SUB = dict(zip("₀₁₂₃₄₅₆₇₈₉", "0123456789"))
BAR = {"ā": "a", "Ȳ": "Y"}


def alias_tex(a):
    if len(a) > 1 and a.isascii() and "*" not in a:
        return a                                   # acronym or word
    out = ""
    for ch in a:
        if ch in GREEK: out += GREEK[ch] + " "
        elif ch in SUB: out += "_" + SUB[ch]
        elif ch in BAR: out += r"\bar " + BAR[ch]
        elif ch == "*": out += "^*"
        else: out += ch
    return "$" + out.strip().replace(" }", "}") + "$"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--glossary", default="_includes/glossary.yml")
    ap.add_argument("--prereqs", default="_includes/prereqs.yml")
    ap.add_argument("--out", default="_glossary.qmd")
    args = ap.parse_args()
    entries = yaml.safe_load(pathlib.Path(args.glossary).read_text()) or []
    entries.sort(key=lambda e: e["term"].lower())
    # chapter id -> human title, so links read "The Solow Growth Model"
    # instead of the raw file stem
    chapters = yaml.safe_load(pathlib.Path(args.prereqs).read_text()) or {}
    titles = {cid: meta.get("title", cid) for cid, meta in chapters.items()}
    lines = [HEADER]
    for e in entries:
        aka = ""
        if e.get("aka"):
            aka = " _(also: " + ", ".join(alias_tex(a) for a in e["aka"]) + ")_"
        fm = e.get("first_mention", "")
        link = f" — [↪ first used in *{titles.get(fm, fm)}*](content/{fm}.html)" if fm else ""
        lines.append(f"### {e['term']}{aka}\n\n{e['short']}{link}\n")
    pathlib.Path(args.out).write_text("\n".join(lines))
    print(f"build_glossary: {len(entries)} terms -> {args.out}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
