<script type="module">
  // Tooltip data is emitted by scripts/build_nav.py to _includes/generated/.
  // Quarto copies site resources to the root; fetch relative to site root.
  // Try the site root, then paths relative to this page's depth.
  const candidates = [
    "/glossary-tooltips.json",
    "glossary-tooltips.json",
    "../glossary-tooltips.json",
  ];
  let dict = {};
  for (const url of candidates) {
    try {
      const res = await fetch(url);
      if (res.ok) { dict = await res.json(); break; }
    } catch (e) { /* try next */ }
  }
  // Look terms up case-insensitively ("Taylor rule", "taylor rule"), and by
  // their aliases too.
  const raw = dict;
  dict = {};
  for (const [term, entry] of Object.entries(raw)) {
    for (const a of entry.aka || []) dict[String(a).toLowerCase()] ??= entry;
  }
  for (const [term, entry] of Object.entries(raw)) dict[term.toLowerCase()] = entry;

  let tip, tipFor;
  function hide() {
    if (tip) { tip.remove(); tip = null; }
    if (tipFor) { tipFor.removeAttribute("aria-describedby"); tipFor = null; }
  }
  function show(el) {
    const key = (el.dataset.term || el.textContent).trim().toLowerCase();
    const entry = dict[key];
    if (!entry) return;
    hide();
    tip = document.createElement("div");
    tip.className = "im-glossary-tooltip";
    tip.id = "im-glossary-tip";
    tip.setAttribute("role", "tooltip");
    // Definitions may contain math between $...$: keep it as TeX for MathJax
    // and everything else as plain text (never as HTML).
    // An escaped \$ is money, not math.
    entry.short.split(/((?<!\\)\$[^$]+?(?<!\\)\$)/).forEach((part) => {
      if (!part) return;
      if (part.length > 2 && part.startsWith("$") && part.endsWith("$")) {
        const m = document.createElement("span");
        m.textContent = "\\(" + part.slice(1, -1) + "\\)";
        tip.appendChild(m);
      } else tip.appendChild(document.createTextNode(part.replace(/\\\$/g, "$")));
    });
    document.body.appendChild(tip);
    el.setAttribute("aria-describedby", tip.id);
    tipFor = el;
    place(el, tip);
    const MJ = window.MathJax;
    if (MJ && MJ.typesetPromise && /\$/.test(entry.short)) {
      const mine = tip;
      MJ.typesetPromise([mine]).then(() => { if (tip === mine) place(el, mine); }).catch(() => {});
    }
  }

  // Position below the term, clamped to the viewport so terms near the right
  // edge (or low on the page) stay fully readable.
  function place(el, tip) {
    const r = el.getBoundingClientRect();
    const w = tip.offsetWidth, h = tip.offsetHeight;
    const pad = 8;
    let left = window.scrollX + r.left;
    left = Math.min(left, window.scrollX + document.documentElement.clientWidth - w - pad);
    left = Math.max(left, window.scrollX + pad);
    let top = window.scrollY + r.bottom + 6;
    if (r.bottom + 6 + h > window.innerHeight && r.top - h - 6 > 0) {
      top = window.scrollY + r.top - h - 6;   // flip above when there's no room below
    }
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }

  // Event delegation, so terms that other scripts add or copy later (the quiz
  // script in theme/learn.html moves answer text into feedback panels) work too.
  const prep = (el) => {
    // Make the term reachable without a mouse: keyboard users get it via Tab,
    // screen readers get an explicit role/description, touch users get a tap.
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
    if (!el.hasAttribute("role")) el.setAttribute("role", "button");
  };
  document.querySelectorAll(".im-glossary-term").forEach(prep);
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) {
      if (n.nodeType !== 1) continue;
      if (n.matches(".im-glossary-term")) prep(n);
      n.querySelectorAll(".im-glossary-term").forEach(prep);
    }
  }).observe(document.body, { childList: true, subtree: true });

  const termOf = (e) => e.target.closest && e.target.closest(".im-glossary-term");
  document.addEventListener("mouseover", (e) => { const el = termOf(e); if (el && tipFor !== el) show(el); });
  document.addEventListener("mouseout", (e) => {
    const el = termOf(e);
    if (el && !(e.relatedTarget && el.contains(e.relatedTarget))) hide();
  });
  document.addEventListener("focusin", (e) => { const el = termOf(e); if (el) show(el); });
  document.addEventListener("focusout", (e) => { if (termOf(e)) hide(); });
  document.addEventListener("click", (e) => {     // tap on touch devices
    const el = termOf(e);
    if (!el) return;
    e.preventDefault();
    if (tipFor === el) hide(); else show(el);
  });
  document.addEventListener("keydown", (e) => {
    const el = termOf(e);
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); tipFor === el ? hide() : show(el); }
  });

  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
  document.addEventListener("click", (e) => {   // tap elsewhere dismisses
    if (tipFor && !e.target.closest(".im-glossary-term")) hide();
  });
  window.addEventListener("scroll", hide, { passive: true });
</script>
