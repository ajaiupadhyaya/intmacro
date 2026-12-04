// Shared helpers for chapter simulators (imported from {ojs} cells).
//
// pinned(key, current, clicks) keeps a "comparison run" for a chart. On the
// chart's first render it stores the current result (the default settings).
// Each time the pin button's click count changes it stores whatever is on
// screen then. In between it returns the stored run unchanged, so a chart can
// draw it as a faded ghost beside the live result.
//
// Why: Plot fits its axes to the data. Without a fixed reference, raising the
// savings rate stretches the y-axis and the new curve looks just like the old
// one. With the ghost drawn on the same axes the change is visible.
//
// Usage in a chapter:
//   import {pinned} from "../theme/im-sim.js"
//   viewof pinA = Inputs.button("Pin this run for comparison")
//   ...inside the Plot cell:
//   const base = pinned("solow", {path, kstar}, pinA)
//   Plot.line(base.path, {..., stroke: "var(--im-fg-muted)", strokeDasharray: "5 4", strokeOpacity: 0.8})

const store = new Map();

export function pinned(key, current, clicks) {
  const s = store.get(key);
  if (!s) {
    store.set(key, {base: current, clicks});
    return current;
  }
  if (clicks !== s.clicks) {
    s.base = current;
    s.clicks = clicks;
  }
  return s.base;
}

// Style shared by every ghost mark so the comparison run reads the same in
// every chapter: muted gray, dashed, under the live marks.
export const ghost = {stroke: "var(--im-fg-muted)", strokeDasharray: "5 4", strokeOpacity: 0.85, strokeWidth: 1.75};

// ---------------------------------------------------------------------------
// Math that looks like it does on paper.
//
// math`...` typesets a formula with MathJax, the same engine as the rest of the
// page, and returns an inline element. Use it in readouts and slider labels:
//   md`**Exact rate:** ${math`g = (Y_T/Y_0)^{1/T} - 1`} = **${x.toFixed(2)}%**`
//   Inputs.range([0, 1], {label: math`s`, value: 0.2})
//   Inputs.range([0, 1], {label: html`savings rate ${math`s`}`, value: 0.2})
// (It is called math, not tex, because Observable already has a built-in tex.)
// Keep numbers that change outside the formula, so dragging a slider only
// updates text and never re-typesets.
//
// mathSvg(plot) does the same for chart text, which MathJax cannot reach.
// Write math between $...$ in any Plot label or text mark, then wrap the chart:
//   return mathSvg(Plot.plot({... y: {label: "$Y_t$ (output)"} ...}))
// It handles letters (italic), _ and ^ with or without braces, Greek letters, \ell,
// \tilde \bar \hat \dot, \frac{a}{b} (as a/b), \text{...}, \ln and friends,
// \cdot \times \approx \le \ge \ne \to \infty \Delta, and - as a true minus.
// ---------------------------------------------------------------------------

const texCache = new Map();
const mjReady = () => {
  const MJ = typeof window !== "undefined" && window.MathJax;
  return MJ && MJ.tex2chtml && MJ.startup && MJ.startup.document ? MJ : null;
};

function texNode(src, display = false) {
  const span = document.createElement(display ? "div" : "span");
  span.className = display ? "im-tex im-tex-display" : "im-tex";
  const key = (display ? "D:" : "I:") + src;
  const MJ = mjReady();
  if (texCache.has(key)) {
    span.appendChild(texCache.get(key).cloneNode(true));
  } else if (MJ) {
    try {
      const node = MJ.tex2chtml(src, {display});
      MJ.startup.document.clear();
      MJ.startup.document.updateDocument();   // adds any CSS the new math needs
      texCache.set(key, node.cloneNode(true));
      span.appendChild(node);
    } catch (e) {
      span.textContent = src;
    }
  } else {
    // MathJax hasn't finished loading: leave the source in delimiters and let
    // MathJax typeset it as soon as it's ready.
    span.textContent = display ? `\\[${src}\\]` : `\\(${src}\\)`;
    const retry = (n) => {
      const M = window.MathJax;
      if (M && M.typesetPromise && M.startup && M.startup.promise) {
        M.startup.promise.then(() => M.typesetPromise([span])).catch(() => {});
      } else if (n < 50) setTimeout(() => retry(n + 1), 200);
    };
    retry(0);
  }
  return span;
}

export function math(strings, ...vals) {
  return texNode(String.raw({raw: strings.raw || strings}, ...vals).trim());
}
math.block = function (strings, ...vals) {
  return texNode(String.raw({raw: strings.raw || strings}, ...vals).trim(), true);
};

// ----- chart text ----------------------------------------------------------

const GREEK = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε",
  zeta: "ζ", eta: "η", theta: "θ", vartheta: "ϑ", iota: "ι", kappa: "κ",
  lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π", rho: "ρ", sigma: "σ",
  tau: "τ", upsilon: "υ", phi: "ϕ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω",
  Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π",
  Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
};
const SYMBOL = {
  cdot: "·", times: "×", div: "÷", pm: "±", approx: "≈", le: "≤", leq: "≤",
  ge: "≥", geq: "≥", ne: "≠", neq: "≠", to: "→", rightarrow: "→",
  leftarrow: "←", infty: "∞", partial: "∂", ldots: "…", dots: "…", star: "*",
  ",": " ", ";": " ", " ": " ", quad: " ", "%": "%", "$": "$",
};
const ACCENT = {tilde: "̃", bar: "̄", hat: "̂", dot: "̇", ddot: "̈"};
const FUNCS = new Set(["ln", "log", "exp", "max", "min", "lim", "sin", "cos"]);
const MATH_FONT = 'MJXZERO, MJXTEX-I, "Latin Modern Math", "STIX Two Math", "Cambria Math", "Times New Roman", serif';
const UPRIGHT_FONT = 'MJXZERO, MJXTEX, "Latin Modern Math", "STIX Two Math", "Cambria Math", "Times New Roman", serif';

// Parse a small TeX subset into runs: {text, italic, level} where level is
// 0 (baseline), -1 (subscript) or +1 (superscript).
function parseTex(src, script = false) {
  const runs = [];
  const REL = {"=": "=", "<": "<", ">": ">", "≈": "≈", "≤": "≤", "≥": "≥", "≠": "≠", "→": "→"};
  const BIN = {"+": "+", "-": "−", "−": "−", "·": "·", "×": "×", "±": "±"};
  const lastChar = () => { const r = runs[runs.length - 1]; return r ? r.text.slice(-1) : ""; };
  // TeX spacing: a medium space around relations, a thin one around binary
  // operators, none inside sub/superscripts or for a leading minus sign.
  const op = (sym, kind) => {
    const unary = kind === "bin" && (!runs.length || /[(\[{=<>≈≤≥≠→+−·×,\u2005\u2009]$/.test(lastChar()));
    if (script || unary) push(sym, false, 0);
    else push(kind === "rel" ? `\u2005${sym}\u2005` : `\u2009${sym}\u2009`, false, 0);
  };
  let i = 0;
  const push = (text, italic, level) => {
    if (!text) return;
    const last = runs[runs.length - 1];
    if (last && last.italic === italic && last.level === level) last.text += text;
    else runs.push({text, italic, level});
  };
  const readGroup = () => {           // {...} or a single token
    while (src[i] === " ") i++;
    if (src[i] === "{") {
      let depth = 1, j = i + 1;
      while (j < src.length && depth) { if (src[j] === "{") depth++; else if (src[j] === "}") depth--; j++; }
      const g = src.slice(i + 1, j - 1); i = j; return g;
    }
    if (src[i] === "\\") {
      const m = /^\\([A-Za-z]+|.)/.exec(src.slice(i)); i += m[0].length; return m[0];
    }
    return src[i++] || "";
  };
  const emit = (s, level) => {        // recursively emit a fragment at a level
    for (const r of parseTex(s, script || level !== 0)) push(r.text, r.italic, r.level === 0 ? level : r.level);
  };
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\") {
      const m = /^\\([A-Za-z]+|.)/.exec(src.slice(i)); const name = m[1]; i += m[0].length;
      if (GREEK[name]) push(GREEK[name], /^[a-z]/.test(name), 0);
      else if (name === "ell") push("ℓ", true, 0);
      else if (["cdot", "times", "pm"].includes(name)) op(SYMBOL[name], "bin");
      else if (["approx", "le", "leq", "ge", "geq", "ne", "neq", "to", "rightarrow"].includes(name)) op(SYMBOL[name], "rel");
      else if (SYMBOL[name] != null) push(SYMBOL[name], false, 0);
      else if (ACCENT[name]) {
        const g = readGroup();
        const inner = parseTex(g);
        inner.forEach((r, k) => push(r.text + (k === inner.length - 1 ? ACCENT[name] : ""), r.italic, 0));
      } else if (name === "frac" || name === "tfrac" || name === "dfrac") {
        const a = readGroup(), b = readGroup();
        const wrap = (x) => (x.length > 1 && /[+\-−]/.test(x) ? `(${x})` : x);
        emit(wrap(a), 0); push("/", false, 0); emit(wrap(b), 0);
      } else if (name === "text" || name === "mathrm" || name === "textrm" || name === "operatorname") {
        push(readGroup(), false, 0);
      } else if (name === "left" || name === "right" || name === "big" || name === "Big") {
        /* sizing commands: drop, keep the delimiter that follows */
      } else if (FUNCS.has(name)) push(name, false, 0);
      else push(name, false, 0);
    } else if (ch === "_" || ch === "^") {
      i++;
      const g = readGroup();
      const level = ch === "_" ? -1 : 1;
      if (g === "*" || g === "\\star" || g === "\\ast") push("*", false, level);
      else for (const r of parseTex(g, true)) push(r.text, r.italic, level);
    } else if (ch === "{" || ch === "}" || ch === " ") {
      i++;
    } else if (REL[ch]) {
      op(REL[ch], "rel"); i++;
    } else if (BIN[ch]) {
      op(BIN[ch], "bin"); i++;
    } else if (/[A-Za-z]/.test(ch)) {
      push(ch, true, 0); i++;
    } else if (ch === "*") {
      push("*", false, 0); i++;
    } else {
      push(ch, false, 0); i++;
    }
  }
  return runs;
}

const SVGNS = "http://www.w3.org/2000/svg";

// Font size of a <text>, read from its attributes or its ancestors' style.
function baseSize(node) {
  for (let n = node; n && n.getAttribute; n = n.parentNode) {
    const a = n.getAttribute("font-size");
    if (a && !/%|em/.test(a)) return parseFloat(a);
    const m = /font-size:\s*([\d.]+)px/.exec(n.getAttribute("style") || "");
    if (m) return parseFloat(m[1]);
  }
  return 10;
}

function typesetLeaf(leaf) {
  const raw = leaf.textContent;
  if (!raw.includes("$")) return;
  const size = baseSize(leaf);
  const parts = raw.split(/(\$[^$]+\$)/);
  const frag = [];
  let level = 0;   // current vertical offset, in levels
  const shift = {"-1": 0.28, "0": 0, "1": -0.38};   // in units of the base size
  for (const part of parts) {
    if (!part) continue;
    const isMath = part.length > 2 && part.startsWith("$") && part.endsWith("$");
    const runs = isMath ? parseTex(part.slice(1, -1)) : [{text: part, italic: false, level: 0, plain: true}];
    for (const r of runs) {
      const t = document.createElementNS(SVGNS, "tspan");
      t.textContent = r.text;
      if (!r.plain) {
        t.setAttribute("font-family", r.italic ? MATH_FONT : UPRIGHT_FONT);
        if (r.italic) t.setAttribute("font-style", "italic");
        t.setAttribute("font-size", (size * (r.level ? 0.78 : 1.12)).toFixed(2));
      }
      const dy = (shift[String(r.level)] - shift[String(level)]) * size;
      if (dy) t.setAttribute("dy", dy.toFixed(2));
      level = r.level;
      frag.push(t);
    }
  }
  if (level !== 0) {                 // return to the baseline for anything after
    const t = document.createElementNS(SVGNS, "tspan");
    t.setAttribute("dy", (-shift[String(level)] * size).toFixed(2));
    t.textContent = "​";
    frag.push(t);
  }
  leaf.textContent = "";
  frag.forEach((t) => leaf.appendChild(t));
}

export function mathSvg(root) {
  if (!root || !root.querySelectorAll) return root;
  root.querySelectorAll("text").forEach((text) => {
    const lines = [...text.children].filter((c) => c.tagName.toLowerCase() === "tspan");
    if (lines.length) lines.forEach(typesetLeaf);
    else typesetLeaf(text);
  });
  return root;
}
