import pathlib, subprocess, sys, textwrap

REPO = pathlib.Path(__file__).resolve().parent.parent
SCRIPT = REPO / "scripts" / "check_math.py"


def run(*args):
    return subprocess.run([sys.executable, str(SCRIPT), *map(str, args)], capture_output=True, text=True)


def write(tmp_path, body):
    p = tmp_path / "chapter.qmd"
    p.write_text(textwrap.dedent(body), encoding="utf-8")
    return p


def test_typeset_math_passes(tmp_path):
    p = write(tmp_path, """
        ---
        title: "Growth"
        ---
        If income grows at rate $g = 0.02$ for $T$ years, $Y_T = Y_0(1+g)^T$.
        Country A doubles in 35 years and Country B in 10.
        $$\\tilde k^* = \\left(\\frac{s}{n+g+\\delta}\\right)^{1/(1-\\alpha)}$$
        ```{ojs}
        viewof s = Inputs.range([0, 1], {label: math`s`, value: 0.2})
        mathSvg(Plot.plot({y: {label: "$Y_t$"}, marks: [Plot.text(["$\\\\tilde k^*$"])]}))
        md`**Rate:** ${math`g = (Y_T/Y_0)^{1/T} - 1`} = ${x}`
        ```
    """)
    r = run(p)
    assert r.returncode == 0, r.stdout


def test_plain_text_math_is_flagged(tmp_path):
    p = write(tmp_path, """
        Income grows at rate g, so Y_T = 724 and k̃* rises with α.
        ```{ojs}
        viewof y0 = Inputs.range([1, 10], {label: "initial value Y₀"})
        Plot.plot({marks: [Plot.text(["Y_T = 724"], {text: d => "Y_T = 724"})]})
        md`g = (Y_T/Y₀)^(1/T) − 1`
        ```
    """)
    r = run(p)
    assert r.returncode == 1
    out = r.stdout
    for kind in ["code-style subscript", "accented letter", "Greek letter", "lone variable letter",
                 "simulator slider label", "simulator plot", "simulator readout"]:
        assert kind in out, kind


def test_math_ok_comment_opts_out(tmp_path):
    p = write(tmp_path, "The file is named data_v2.csv. <!-- math-ok -->\n")
    assert run(p).returncode == 0


def test_site_has_no_plain_text_math():
    """Every chapter, the home and track pages, and the glossary pass."""
    r = run("--root", REPO)
    assert r.returncode == 0, r.stdout[-3000:]
