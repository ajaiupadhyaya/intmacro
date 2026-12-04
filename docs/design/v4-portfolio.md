# Design direction v4: the portfolio look

This version brings over the design language of the author's portfolio, https://ajaiupadhyaya.com (values read from its live computed styles on 3 Dec 2026). It changes design only. Every word, number, chart, quiz and simulator stays as it is.

## Why v3 had to go

v3 ("the workbook": rounded cards, tilted stickers, pastel callouts, chunky offset button shadows, Gabarito) read as a generated template. The author wants the site to look like the rest of their work.

## The language

It is Swiss / International style, with one loud move:

- **The electric-blue slab.** `#160BFF`, filled edge to edge, with white type on it. This is what makes the portfolio recognisable, so it is used big: the home hero, the chapter title block and "the big idea". It is never a thin accent line.
- **Black on white everywhere else.** No tinted page, and no pastel boxes.
- **Helvetica, set heavy and tight.** The stack is `"Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif`. Display sizes use 700 with negative tracking (about -0.03em at title size). This replaces Gabarito and Atkinson: no web fonts are loaded.
- **Monospace for metadata only.** The stack is `ui-monospace, Menlo, Monaco, "Liberation Mono", "Courier New", monospace`. It is used for chapter numbers ("No. 07"), track labels, kickers, table headers and small counts. It is never used for reading text.
- **Hairline rules instead of boxes.** Sections and blocks start with a 1px black rule. Corners are square (radius 0) and there are no shadows.
- **Superscript counts** next to labels, as on the portfolio's filters ("Experience⁹"): track chapter counts, question counts.

v2 also used mono labels and hairlines and still looked generic. What separates v4 is the scale and confidence of the blue slab and the black Helvetica: large blocks of solid colour and big tight type, not a pale page with small grey labels.

## Where it bends for a learning site

- **Text size.** Body text is 17px with a line height of 1.6, capped at about 75 characters. The portfolio's 12–14px is too small for long chapters.
- **Colour roles survive, with fewer colours:**
  - blue `#160BFF` is the model and anything you press;
  - red `#E0261B` is the live answer in a chart;
  - green `#0A7A3E` and red mark right and wrong;
  - gray dashed is the comparison run.
- **Tracks** are told apart by number (01–04, in mono), not by colour. Every track token maps to the blue.
- **Pressable things** are square with a 1px black border. Primary actions are filled blue. Hover inverts the colours. Focus is a 2px blue outline with a 2px offset.
- **Dark mode** is required, although the portfolio has none:
  - page `#0B0B0F`, text `#F2F2F2`;
  - blue as a text or line colour lifts to `#7A73FF` for contrast;
  - the slab stays `#160BFF` with white type.
- **Accessibility:** AA contrast for text and 3:1 for control edges, in both themes; `prefers-reduced-motion` is respected; nothing bounces.

## Tokens (light / dark)

| Token | Light | Dark |
|---|---|---|
| `--im-bg-page`, `--im-bg-surface` | `#ffffff` | `#0B0B0F` / `#121217` |
| `--im-bg-elevated` | `#f4f4f4` | `#17171d` |
| `--im-fg-primary` | `#000000` | `#f2f2f2` |
| `--im-fg-secondary` | `#2b2b2b` | `#c9c9cf` |
| `--im-fg-muted` | `#6b6b6b` | `#9a9aa3` |
| `--im-border` | `#dcdcdc` | `#2a2a32` |
| `--im-border-strong`, `--im-border-control` | `#000000` | `#f2f2f2` |
| `--im-accent` | `#160BFF` | `#7A73FF` |
| `--im-accent-2` | `#0E07B8` | `#A29DFF` |
| `--im-accent-soft` | `#ECEBFF` | `#1d1a4d` |
| `--im-slab` / `--im-on-slab` (new) | `#160BFF` / `#ffffff` | `#160BFF` / `#ffffff` |
| `--im-sim` / `-soft` | `#E0261B` / `#fdeae8` | `#ff6a5f` / `#3a1714` |
| `--im-ok` / `-soft` | `#0A7A3E` / `#e3f4ea` | `#4ccf86` / `#10301f` |
| `--im-danger` / `-soft` | `#C21F17` / `#fdeae8` | `#ff7a70` / `#3a1714` |
| `--im-sun` / `-soft` / `--im-on-sun` | the blue / accent-soft / `#ffffff` | same as light, with dark values |
| `--im-world` / `-soft` | `#000000` / `#f4f4f4` | `#f2f2f2` / `#17171d` |
| `--im-t-*` / `--im-t-*-soft` | accent / accent-soft | accent / accent-soft |
| radii | 0 | 0 |
| `--im-shadow-tooltip` | `none` | `none` |

## Component treatment

- **Navbar.** White with a 1px black rule underneath. The wordmark is Helvetica 700 with tight tracking, next to a small square blue mark.
- **Sidebar.** A plain list with mono chapter numbers. The current page is shown in blue and bold. There are no pills.
- **Chapter title block.** A full-width blue slab with white type:
  - a mono metadata line (track · "core model");
  - a huge bold title;
  - the subtitle under it.
  This mirrors the BASIS header.
- **Headings.** h2 is bold, sentence case, with a 1px black rule above it. h3 is bold. Block kickers are small mono uppercase.
- **Chapter blocks** no longer get their own shapes and stickers:
  - "the big idea" is a blue slab;
  - "predict first" is a 2px blue frame;
  - worked example, exam tip, real world and common confusions each get a black top rule, a mono kicker and no fill.
  Every block keeps its label, so it is never identified by colour alone.
- **Simulator panel.** A flat elevated gray with a mono "Simulator" kicker:
  - square controls;
  - range inputs with a thin black track and a blue thumb;
  - number boxes in mono with only a bottom border;
  - no dotted background.
- **Questions.** Square answer options with a 1px border and the option letter in mono. Right answers get a green rule and label; wrong answers get red ones. Feedback sits under a top rule with a kicker.
- **Tables.** Hairline rows, with headers in small mono uppercase, as in BASIS.
- **Home page.** A plain contents page, like the front of a book, with no slogan, no demo and no slab:
  - the course title in big bold black, one factual sentence, and two links (first chapter, glossary);
  - a progress line that appears only once a chapter is finished, and the first link turns into "Continue: …";
  - the four parts as numbered headings (each links to its track page), with the chapters in ruled rows under them.
  The 404 page uses the same header.
- **Glossary tooltip.** Square, white, with a 1px black border and no shadow.
- **Footer.** Small mono type.
