#!/usr/bin/env python3
"""Flag math written as plain text instead of typeset math.

Every variable, formula and symbol a student reads should be typeset, the way
it would look on paper: $Y_T$, $\\tilde k^*$, $g = 0.02$. This finds the
places where it isn't:

  prose      code-style notation (Y_T, x^2), Unicode stand-ins (k̃, Ȳ, π₀, c₁,
             k*), Greek letters, or a bare one-letter variable set to a number
             ("g = 0.02"), anywhere outside $...$ or $$...$$.
  simulator  the same, inside {ojs} strings that students see: Plot labels and
             text marks (which must put math between $...$ and go through
             mathSvg), Inputs labels and md/html readouts (which must use
             math`...`).
  glossary   the same, in the short definitions in _includes/glossary.yml
             (tooltips typeset $...$).

A line can opt out with an HTML comment <!-- math-ok --> (prose) or a
// math-ok comment (simulator code), for genuine false positives.

Usage: python scripts/check_math.py [--root .] [files...]
Exit status 1 if anything is flagged.
"""
import argparse
import pathlib
import re
import sys

UNI_SUBSUP = "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₒₓₔₕₖₗₘₙₚₛₜᵢⱼᵣᵤᵥ⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁱⁿ"
RULES = [
    ("code-style subscript", re.compile(r"(?<![\w\\/.-])[A-Za-zα-ωΑ-Ω]+_(?:[A-Za-z0-9]|\{)")),
    ("code-style power", re.compile(r"[A-Za-z0-9)\]α-ω]\^[\w({*-]")),
    ("Unicode sub/superscript", re.compile(f"[{UNI_SUBSUP}]")),
    ("accented letter (k̃, Ȳ)", re.compile(r"[A-Za-zα-ω][̀-ͯ]")),
    ("starred variable (k*)", re.compile(r"(?<![*\w'’])[A-Za-zα-ω]\*(?![*\w])")),
    ("Greek letter or ℓ", re.compile(r"[α-ωΑ-ΩϕϵϑΔℓ]")),
    ("bare variable = number", re.compile(r"(?<![\w$\\.,/#%-])[A-Za-z] ?[=<>≈≤≥] ?[-−]?\.?\d")),
    ("function written as text (ln, log)", re.compile(r"\b(?:ln|log|exp)\(|\bln\s[A-Za-z]")),
    # A one-letter variable on its own in a sentence ("grows at rate g").
    # Skips a/A/I (words), quiz option letters like "b)", and Country A/B labels.
    ("lone variable letter", re.compile(r"(?<![\w$\\'’/.@#&-])(?!(?:[aAIB])\b)[A-Za-z](?![\w'’\\&-]|\)|\.\w)(?<!Country [A-Z])(?<!country [A-Z])(?<!Option [A-Z])(?<!Plan [A-Z])(?<!Part [A-Z])")),
]
# Words that legitimately use these characters in plain text.
ALLOW = re.compile(r"https?://\S+|\bQ\d+\b|\bwww\.\S+|Tobin['’]s q\b")


def strip_prose(text):
    """Remove everything that is not student-facing plain prose."""
    text = re.sub(r"\A---\n.*?\n---\n", lambda m: front_matter_visible(m.group(0)), text, flags=re.S)
    text = re.sub(r"```.*?```", lambda m: "\n" * m.group(0).count("\n"), text, flags=re.S)
    text = re.sub(r"\$\$.*?\$\$", lambda m: "\n" * m.group(0).count("\n"), text, flags=re.S)
    text = re.sub(r"(?<!\\)\$[^$\n]+?(?<!\\)\$", " ", text)
    text = re.sub(r"`[^`\n]*`", " ", text)
    text = re.sub(r"<!--.*?-->", lambda m: "" if "math-ok" not in m.group(0) else "<!--math-ok-->", text, flags=re.S)
    text = re.sub(r"<(?!!--math-ok)[^>\n]+>", " ", text)
    text = re.sub(r"\]\([^)\s]*\)", "]", text)          # link targets
    text = re.sub(r"\{[.#][^}\n]*\}", " ", text)        # pandoc attributes
    text = re.sub(r"^\{\{<.*?>\}\}$", " ", text, flags=re.M)  # shortcodes/includes
    return text


def front_matter_visible(fm):
    keep = []
    for line in fm.split("\n"):
        if re.match(r"^(title|subtitle|description):", line):
            keep.append(line)
        else:
            keep.append("")
    return "\n".join(keep)


def scan_text(lines, where, out, offset=0):
    for n, line in enumerate(lines, 1):
        if "math-ok" in line:
            continue
        clean = ALLOW.sub(" ", line)
        for name, rx in RULES:
            for m in rx.finditer(clean):
                out.append((where, n + offset, name, m.group(0), line.strip()[:110]))


OJS_STRING = re.compile(
    r"""(?P<key>label|text|title|caption|subtitle)\s*:\s*(?:\([^)]*\)\s*=>\s*|d\s*=>\s*)?(?P<q>["'`])(?P<s>(?:\\.|(?!(?P=q)).)*)(?P=q)"""
)
OJS_TEMPLATE = re.compile(r"\b(?:md|html)`((?:\\.|[^`\\])*)`", re.S)
INPUT_LABEL = re.compile(r"Inputs\.\w+\([^\n]*?label:\s*([\"'])((?:\\.|(?!\1).)*)\1")


def scan_ojs(code, where, start_line, out):
    def flag(s, lineno, kind):
        if "math-ok" in s:
            return
        visible = re.sub(r"\$\{[^}]*\}", " ", s)     # template interpolations are code
        if kind == "plot":
            visible = re.sub(r"(?<!\\)\$[^$]+\$", " ", visible)  # mathSvg handles $...$
        for name, rx in RULES:
            for m in rx.finditer(visible):
                out.append((where, lineno, f"simulator {kind}: {name}", m.group(0), s.strip()[:110]))

    lines = code.split("\n")
    for i, line in enumerate(lines):
        if "math-ok" in line or line.strip().startswith("//"):
            continue
        lineno = start_line + i
        for m in INPUT_LABEL.finditer(line):
            flag(m.group(2), lineno, "slider label")
        for m in OJS_STRING.finditer(line):
            if "Inputs." in line[: m.start()] and m.group("key") == "label":
                continue
            flag(m.group("s"), lineno, "plot")
    for m in OJS_TEMPLATE.finditer(code):
        body = re.sub(r"\$\{(?:[^{}]|\{[^{}]*\})*\}", " ", m.group(1))
        lineno = start_line + code[: m.start()].count("\n")
        for k, bl in enumerate(body.split("\n")):
            if "math-ok" in bl:
                continue
            for name, rx in RULES:
                for mm in rx.finditer(bl):
                    out.append((where, lineno + k, f"simulator readout: {name}", mm.group(0), bl.strip()[:110]))


def scan_qmd(path, out):
    text = path.read_text(encoding="utf-8")
    prose = strip_prose(text)
    scan_text(prose.split("\n"), str(path), out)
    for m in re.finditer(r"```\{ojs\}(.*?)```", text, flags=re.S):
        start = text[: m.start()].count("\n") + 1
        scan_ojs(m.group(1), str(path), start, out)


def scan_glossary(path, out):
    for n, line in enumerate(path.read_text(encoding="utf-8").split("\n"), 1):
        m = re.match(r"\s*short:\s*(.*)$", line)
        if not m:
            continue
        s = re.sub(r"(?<!\\)\$[^$]+\$", " ", m.group(1))
        scan_text([s], str(path), out, offset=n - 1)


def default_files(root):
    files = [p for p in sorted((root / "content").glob("*.qmd")) if len(p.read_text(encoding="utf-8")) > 1500]
    files += [root / "index.qmd", root / "404.qmd", *sorted((root / "tracks").glob("*.qmd"))]
    return [f for f in files if f.exists()]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=".")
    ap.add_argument("--summary", action="store_true", help="counts per file only")
    ap.add_argument("files", nargs="*")
    a = ap.parse_args()
    root = pathlib.Path(a.root)
    out = []
    files = [pathlib.Path(f) for f in a.files] if a.files else default_files(root)
    for f in files:
        if f.suffix == ".yml":
            scan_glossary(f, out)
        else:
            scan_qmd(f, out)
    if not a.files:
        g = root / "_includes" / "glossary.yml"
        if g.exists():
            scan_glossary(g, out)
    if a.summary:
        from collections import Counter
        c = Counter(o[0] for o in out)
        for f, n in c.most_common():
            print(f"{n:5d}  {f}")
    else:
        for where, n, name, hit, line in out:
            print(f"{where}:{n}: {name}: {hit!r}  | {line}")
    print(f"{len(out)} plain-text math issue(s)", file=sys.stderr)
    return 1 if out else 0


if __name__ == "__main__":
    sys.exit(main())
