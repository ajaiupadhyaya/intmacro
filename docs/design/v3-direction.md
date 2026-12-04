# Design direction v3: "the workbook"

Who it is for: a student in intermediate macro who may be behind, anxious and on a phone. The site's job is to make one model at a time feel doable, and to be a place they come back to.

## What was wrong with v2

v2 was cream paper (`#fbfaf7`), a serif display face (STIX Two), tiny uppercase letter-spaced monospace labels, hairline borders, 2–4px radii and a terracotta accent. Each choice is defensible; together they are the look people now recognise as a generated page. It also read as a journal, which is the wrong register for someone who is lost. The obvious replacement (purple-to-blue gradients, glass panels, Inter everywhere, a SaaS hero with three stat tiles) is the other cliché, so v3 avoids both.

## What I looked at, and what I took

Typeface and colour facts below were read from the live sites' computed styles on 2 Dec 2026 where noted; the rest is from knowing the products.

| Source | What it does | What v3 takes |
|---|---|---|
| **Bartosz Ciechanowski** (measured: `#f8f8f8` page, `#444` text, IBM Plex Sans 19px/1.6, sliders ~380px wide sitting directly under each figure) | A plain page; all the personality is in the figures. The control is always next to the thing it changes. Parts named in the text share a colour with the figure. | Controls beside or under the chart, never out of sight of it. Colour as a referent: blue is always "the model's curve", red is always "where it settles", in the charts and in the prose. |
| **Bret Victor, Explorable Explanations** | "The reader is not forced to interact in order to learn." Sandboxes with no guidance "are not explanations". | Every simulator has a sentence telling you what to try, and a prediction question before it. The home page opens with a model you can move, plus a line that says what just happened. |
| **Duolingo** (measured: a custom rounded sans, bold 700 for UI text) | Buttons are tactile: a solid bottom edge that collapses when pressed. Feedback is immediate, specific and kind. Progress is always visible. | The "press" rule (below). A small celebration on a right answer. Ticks and progress bars wherever a chapter is listed. |
| **Brilliant** (measured: white page, black text at varying opacity, pill buttons, a custom display face, one teal link colour) | White, generous space, big friendly display type, colour used in blocks rather than outlines. | White page, one display face used large, blocks that are filled with colour rather than drawn with hairlines. |
| **Khan Academy** | Strict colour roles: blue acts, green is right, red is wrong. Mastery shown per unit. | Green and red are used only for right/wrong and finished. One colour per track, with a per-track progress meter. |
| **Seeing Theory** (measured: Assistant sans, a pale tinted page per chapter) | Each chapter has its own colour, so you know where you are. | Track colour-coding in the sidebar, the chapter chip, track pages and track cards. |
| **Nicky Case / explorabl.es** | Talks to one person; hand-made feel; small jokes that never get in the way. | Stickers set at a slight tilt, a speech-bubble hook, the 404 copy. Kept to a handful of places. |
| **Distill, Observable** | Figures get the full width; text keeps a reading measure. | Text is capped at about 75 characters; simulators use the full column. |

## Principles

1. **If it has a hard bottom edge, you can press it.** Buttons, answer options, cards that link somewhere and the "pin" button all have a 2px border and a solid 3px underside that collapses on press. Things you only read are flat. A student never has to guess what is clickable.
2. **One colour, one job.** Blue is the model and anything you act on. Red is the live answer in a chart (the equilibrium, the curve that moved). Yellow means "look here". Green and red-orange mean right and wrong. Gray dashed is always the comparison run.
3. **Every block type has its own shape.** You can tell a worked example from an exam tip from across the room, without reading the label and without relying on colour alone.
4. **The chart stays in view.** On any screen, moving a slider must never hide the thing it changes.
5. **Always show where you are.** Track, chapter number, what is finished, what is next.
6. **Play in small doses.** Tilted stickers, a confetti pop on a right answer, a highlighter under the big idea. Nothing moves unless you did something.

## Palette

All values live in `theme/intmacro-light.scss` and `theme/intmacro-dark.scss` as `--im-*` custom properties. Every text/background pair used in the components was computed against WCAG AA (4.5:1 for text, 3:1 for control edges) in both themes.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--im-bg-page` | `#ffffff` | `#121428` | Page |
| `--im-bg-surface` | `#ffffff` | `#1a1d38` | Cards, chart paper |
| `--im-bg-elevated` | `#f2f4fb` | `#1f2344` | Panels that hold cards (simulator, questions) |
| `--im-fg-primary` | `#171a36` | `#eef0fb` | Ink navy text |
| `--im-fg-secondary` | `#454a6b` | `#bcc1de` | Supporting text |
| `--im-fg-muted` | `#666a7a` | `#9296b0` | Neutral gray: hints, and the dashed comparison run in charts |
| `--im-border` / `-strong` / `-control` | `#e1e5f0` / `#b3b9cf` / `#7d84a3` | `#2c3157` / `#474e7d` / `#6f77a8` | Dividers / slider tracks / edges of pressable things |
| `--im-accent` (+`-2`, `-soft`, `-contrast`) | `#2f4fe0` | `#8ea2ff` | Cobalt blue: primary curve, links, buttons, sliders |
| `--im-sim` (+`-soft`) | `#cc2540` | `#ff7a85` | Signal red: equilibrium points, second curve, common-confusion blocks |
| `--im-warn` (+`-soft`) | `#9a5b00` | `#f2b84b` | Amber/gold: third chart series, list markers in exam tips |
| `--im-ok` (+`-soft`) | `#0f7a4a` | `#5fd39a` | Right answer, finished |
| `--im-danger` (+`-soft`) | `#c2321d` | `#ff8a73` | Wrong answer |
| `--im-sun` (+`-soft`, `--im-on-sun`) | `#ffd84d` | `#ffd84d` | Highlighter: hook, predict-first, exam tips, start-here |
| `--im-world` (+`-soft`) | `#0a757c` | `#4fd1d9` | Real-world blocks |
| `--im-t-measure`, `-growth`, `-time`, `-cycles`, `-basics` (+`-soft`) | teal, green, violet, orange, amber | lighter versions | One colour per track |

Chart series stay apart from each other and from the gray dashed comparison run: blue and red differ in hue and lightness (and remain distinct under red-green colour blindness, where red reads dark olive and blue stays blue), amber is the third series, and the comparison run is the only neutral, the only dashed gray. The colour families match the words chapters use in captions ("the blue curve", "the red dashed line", "gold").

## Type

Google Fonts, three families from two designers:

- **Gabarito** (500–800) for headings, buttons, labels. It was drawn for an online learning platform: geometric, round, confident at heavy weights, friendly without being childish.
- **Atkinson Hyperlegible Next** (400–700, with italics) for body text. It is designed so that `l`, `I` and `1`, and `O` and `0`, never look alike. On a site full of `k`, `l`, `1`, `α` and subscripts that is a real benefit, and its slashed zero is a small, useful quirk.
- **Atkinson Hyperlegible Mono** for numbers in slider read-outs and code.
- Math stays in MathJax's own fonts.

Scale: 17px body at 1.65 line height; h1 2.35–2.75rem / 800, h2 1.65rem / 750, h3 1.28rem / 700, h4 1.08rem. Headings are sentence case with slightly tight tracking. No uppercase labels, no letter-spaced eyebrows, no monospace captions.

## Shape and spacing

- Radius has a hierarchy: 8px controls, 14px cards and buttons, 22–28px panels, full pills for chips. Two deliberate exceptions carry meaning: the hook has a speech-bubble corner, and the exam tip is nearly square with a folded corner.
- Borders are 2px, not hairlines. Shadows are solid offsets (the press edge), never soft gray blur, except the glossary tooltip.
- Spacing steps: 4, 8, 12, 16, 24, 32, 48. Sections get 3.2rem above; blocks get about 2rem between them.

Block shapes:

| Block | Shape | Colour | Sticker |
|---|---|---|---|
| `.im-hook` | Speech bubble, ink outline, yellow offset shadow, large display type | white + yellow | question mark |
| `.im-tldr` | Rounded filled panel; emphasised words get a highlighter stroke | blue tint | light bulb |
| `.im-worked` | Notebook page: red margin line, numbered step dots on the line, green answer box, dashed sanity-check box | white | pencil |
| `.im-real-world` | Dashed "clipping" outline, dotted rule above the source line | teal tint | globe |
| `.im-confusion` | Filled note with one square corner and a labelled tag | red tint | crossed arrows, "Common confusion" |
| `.im-exam-tip` | Sticky note: square corners, folded bottom-right corner | yellow tint | clipboard tick |
| `.im-mcq` / `.im-predict` | Panel holding pressable option cards; predict is yellow | mist / yellow | pencil / target pill |
| `.im-sim-hero` | Dot-grid panel holding white control cards and white chart paper | mist | sliders icon |
| `.im-math-toggle` | Outlined drawer with a sigma and a chevron that turns | white | sigma |

## Motion

- Only in response to an action. Nothing animates on page load or on scroll.
- Press: 90ms, the element moves down 2px onto its edge.
- Right answer (given just now, not on revisits): the option pops slightly and six confetti dots fly out of the tick, about 600ms. Wrong answer: a short sideways nudge, 320ms, and a calm explanation.
- Progress bars ease to their new width in 500ms.
- `prefers-reduced-motion: reduce` turns all of it off.

## Simulators on phones and wide screens

- **Phone (≤640px):** the chart moves above the controls and pins under the header; the sliders scroll beneath it, two per row, as compact cards with a large thumb. The chart is capped at 36% of the screen height. If a chart block is too tall to pin (several charts stacked in one output), it stays in the normal flow.
- **Wide panel (≥760px of panel width, via a container query):** sliders stack in a left column and the chart sits on the right and stays in view while you scroll the controls.
- **In between:** controls wrap in a grid above the chart.
- **Several charts in one panel:** use `.im-chart-grid` (children `.im-chart`, optional `.im-chart-wide`, titles in `.im-chart-title`). Columns on wide screens; on a phone it becomes a swipeable row that pins like a single chart.

None of this needs changes to chapter code. It keys off the Observable Inputs forms and the Plot SVG inside `.im-sim-hero`.

## Before and after

| | v2 | v3 | Why |
|---|---|---|---|
| Page | Cream paper | White; colour arrives in blocks | Cream + serif is the generated-page tell; white lets each block's colour mean something |
| Headings | STIX Two serif, 600 | Gabarito, 700–800 | Friendly and confident; reads as a workbook, not a journal |
| Body | Inter | Atkinson Hyperlegible Next, 17px | Not the default face; built for telling similar characters apart |
| Labels | Uppercase, letter-spaced mono, 11px | Sentence case in the display face, with an icon | Readable, and the icon carries the block type |
| Accent | Terracotta red for everything interactive | Blue acts, red is the live answer, yellow highlights | One colour per job; blue/red still match chart captions |
| Corners and borders | 2–4px, 1px hairlines | 8/14/22px, 2px borders, solid press edges | Tactile; obvious what can be pressed |
| Blocks | Text with a coloured left border | A distinct shape, fill and sticker per type | Recognisable at a glance, not by colour alone |
| Quiz feedback | Colour change and strikethrough | Tick/cross badge, coloured explanation bubble, small celebration | Feels like being told "yes" by a person |
| Phone simulator | Six full-width sliders, chart below the fold | Chart pinned on top, sliders two-up beneath | You can see the curve move while you drag |
| Home | Title, static diagram, five bordered track cells | A model you can drag, a four-step "start here" path, progress, four colour-coded tracks | Shows what the site is in five seconds and tells a lost student where to go |
| Orientation | Sidebar only | Track chip with "chapter 3 of 14", ticks, progress meters, "Continue" button | A student always knows where they are and what is next |
