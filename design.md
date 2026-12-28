# Rijoan Rashid Opar — Design System

The single source of truth for how this portfolio looks and moves.
Tokens live in [`src/app/globals.css`](src/app/globals.css); motion primitives in [`src/components/motion/`](src/components/motion/); background effects in [`src/components/effects/`](src/components/effects/). When you change a value here, change it there too.

---

## 1. Brand summary

Rijoan Rashid Opar is a Fullstack Developer (React, Next.js, Node.js, Express, MongoDB, Postgres) based in Narayanganj, Bangladesh. The portfolio presents his projects, experience, skills and writing, plus a private dashboard for managing that content.

The visual identity is a dark, minimal, high-contrast look: near-black surfaces, crisp light-weight typography, 1px hairlines, a single lime accent, and soft radial glows. Motion is calm and deliberate. Things rise into place once, they don't bounce around.

**Brand voice in UI copy:** first person, plain and friendly ("Let's build something together"), sentence case. No ALL-CAPS labels.

---

## 2. Color tokens

### 2.1 Dark (default and only shipped theme)

Set on `<html data-theme="dark">` in [`src/app/layout.tsx`](src/app/layout.tsx).

| Token | Value | Tailwind class | Role |
| :--- | :--- | :--- | :--- |
| `--bg` | `#08080C` | `bg-bg` / `bg-background` | Page background |
| `--bg-elevated` | `#0E0E14` | `bg-elevated` / `bg-card` | Cards, panels, navbar, dropdowns |
| `--bg-soft` | `#15151D` | `bg-soft` | Inputs, ghost buttons, chips |
| `--border` | `rgba(255,255,255,0.08)` | `border-border` | Default hairlines, card borders |
| `--border-strong` | `rgba(255,255,255,0.14)` | `border-border-strong` | Hover and active outlines |
| `--text` | `#FFFFFF` | `text-text` | Headings, primary labels |
| `--text-muted` | `rgba(255,255,255,0.62)` | `text-muted-text` / `text-secondary` | Body copy, secondary nav |
| `--text-faint` | `rgba(255,255,255,0.38)` | `text-faint` | Captions, dates, placeholders |
| `--accent-lime` | `#C6F432` | `bg-primary` / `text-primary` | CTAs, highlights, focus rings |
| `--accent-soft` | `#E4FF9A` | `bg-accent-soft` | Gradient start, glow source, hover |
| `--accent-ink` | `#0B0F02` | `text-primary-foreground` | Text on lime surfaces |
| `--accent-text` | `#C6F432` | `text-accent-text` | Lime text on dark surfaces |

The shadcn/legacy names (`primary`, `secondary`, `card`, `muted`, `ring`…) are aliases of these tokens, so existing components picked up the new palette automatically.

### 2.2 Light (Day) tokens: defined, not shipped

`html[data-theme="light"]` overrides exist in `globals.css` so a light theme can be added later, but there is no toggle yet. Many components still use hardcoded `text-white` / `bg-white/5`. Those must move to tokens before light mode can ship.

| Token | Value |
| :--- | :--- |
| `--bg` / `--bg-elevated` / `--bg-soft` | `#FAFAF7` / `#FFFFFF` / `#F1F1EC` |
| `--border` / `--border-strong` | `rgba(10,10,14,0.10)` / `rgba(10,10,14,0.18)` |
| `--text` / `--text-muted` / `--text-faint` | `#0B0B10` / `rgba(11,11,16,0.66)` / `rgba(11,11,16,0.42)` |
| `--accent-soft` / `--accent-text` | `#5C7A00` (olive-lime; ≥ 4.5:1 on paper) |

### 2.3 Gradients and glows

| Name | Value | Used by |
| :--- | :--- | :--- |
| `--accent-gradient` | `linear-gradient(90deg, #E4FF9A, #C6F432)` | `.text-accent-gradient` (focal words) |
| `--glow` | `radial-gradient(ellipse, rgba(228,255,154,.12) 0%, rgba(198,244,50,.04) 50%, transparent 75%)` | Hero arc, footer glow |
| `--card-shimmer` | `linear-gradient(180deg, rgba(255,255,255,.04), transparent)` | `.glass-card`, project cards |

### 2.4 Dashboard

`/dashboard/*` uses the same lime family. The old blue (`#1447E6`) is retired. `.dashboard-theme` now maps `--primary` to lime.

---

## 3. Typography

Font: **Inter** (normal + italic, via `next/font`), Geist Mono for code.

| Element | Size | Weight | Tracking | Line height | Treatment |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Hero H1 | `clamp(2.5rem, 6vw, 5.25rem)` | 300 | `-0.025em` | 1.1 | Focal phrase italic + lime gradient |
| Section H2 | `clamp(2rem, 4vw, 3.25rem)` | 300 | `-0.02em` | 1.15 | Focal phrase italic + lime gradient |
| Card H3 | `1.125–1.5rem` | 500 | `-0.015em` | 1.3 | `text-text`; turns `text-accent-text` on card hover |
| Eyebrow | `12px` | 500 | `+0.05em` | 1 | `.eyebrow-pill`: centered "✦ Label" pill above section headings |
| Body large | `17px` | 400 | normal | 1.6 | `text-muted-text` |
| Body | `15px` | 400 | normal | 1.6 | `text-muted-text` |
| Caption | `12–13px` | 400 | normal | 1.4 | `text-faint` |

Headings are written as a plain lead-in plus a focal phrase, e.g. *Things I've* **_built recently_**, *Where I've* **_worked_**, *My* **_tech stack_**. Use `<SectionHeading title="…" focus="…">`. Don't hand-roll headings.

---

## 4. Layout, spacing and radii

- **Container:** `max-w-[1200px] mx-auto`, horizontal padding `px-4 sm:px-6 lg:px-8` (sections use `px-6`).
- **Section rhythm:** `py-24` per home section, separated by `border-t border-border`.
- **Hairline rails:** `.page-rails` (in the public layout) draws faint 1px vertical lines on both sides of the 1200px container at `lg` and up.
- **Radii:** cards `rounded-2xl` (16px) · buttons/inputs `rounded-lg` (8px) · chips, pills, nav `rounded-full` · dashboard surfaces `rounded-xl` (12px).

---

## 5. Components

| Class / component | What it is |
| :--- | :--- |
| `.btn-primary` | Lime fill, ink text, 44px tall, 8px radius, lifts 1px with a soft lime glow on hover, and a light sweep crosses it |
| `.btn-ghost` | `bg-soft` + 1px border, 44px tall; border brightens and lifts on hover |
| `.pill` | Small rounded category/status pill (`bg-soft`, hairline, muted text) |
| `.input` | Form field: `bg-soft`, hairline, lime focus ring; `aria-invalid="true"` turns it red |
| Navbar | Sticky, blurred, thin bottom border. Logo left, links centered (sliding pill), "Sign in" (lime text → `/login`) and "Get started" (lime button → contact) right. Drawer below 1024px |
| Footer | Faint grid + lime glow. CTA band (availability badge, "Have an idea? Let's build it.", Start a project / Email me) → logo with "Software Engineer", blurb, socials (fill lime on hover) → link columns (lime dash slides in on hover) → newsletter glass card with live Narayanganj time → gradient RIJOAN wordmark rising in → © / Back to top |
| Project card | 16:10 cover (scales to 1.03 on hover), category pill, title, 2-line description, result row with lime dot and an arrow that moves on hover. Grid 3 / 2 / 1 with filter chips |
| Project page | Breadcrumb (← Projects › category) → header grid: left-aligned title (max ~56px), short description, Visit live site / Source code (40px) / "Try the live preview ↓"; right a details card (Client, Category, Year, Result across both columns, hairline grid) → "Built with" tech pills → full-width 16:9 browser-frame cover → sticky "On this page" contents list on the left (lime bar follows the section you are reading; desktop only) + case study (max 768px) → live preview → gallery + lightbox → previous/next → final CTA. Empty fields and buttons are hidden |
| Live preview | `LivePreview.tsx`. Device switcher (Desktop 1440×900, Tablet 768×1024, Mobile 390×844, sliding lime pill) above a browser frame. The iframe renders at the real device width and is scaled to fit (max 680px tall); the frame animates its size. Reload and new-tab buttons, loading spinner, "taking a while" hint after 12s. The page checks the site headers server-side (`lib/embed.ts`): sites that block framing get a blurred-cover fallback card. Hidden when `liveUrl` is empty or an image |
| Blog card | Spotlight card with an inset framed image, glass date chip, "N min read" (200 wpm), light title (whole card clickable), 3-line excerpt, "Read article" with arrow circle. `list` (horizontal on md+) and `grid` variants; the blog page toggles between them |
| `<SplitHeading>` | Home section header (projects, blog): eyebrow + large title on the left; description, one stat (projects shipped / articles) and a compact 36px pill link with a lime arrow that turns on hover on the right; a lime hairline draws in underneath |
| Home projects / blog | Compact cards: 16:9 cover, 16–17px title, 2-line excerpt; 3 / 2 / 1 columns. Home shows 6 projects and the 3 latest posts (BlogCard `compact` variant) |
| Contact form | Row 1, two columns of equal height: channel cards (email with copy, WhatsApp, LinkedIn, GitHub) + a 3-step "How we'll work" card on the left; on the right a form card (the message box grows to fill it) that glows on focus, floating-label fields with inline validation, project-type chips, 2000-char counter, honeypot, sending spinner and an animated success state. Row 2: Web and App service cards in a 2-column grid |
| `.glass-card` | Elevated surface + top shimmer + hairline; border strengthens on hover |
| `.eyebrow` | ✦ label above headings |
| `.text-accent-gradient` | Lime gradient text for focal words |
| `<SectionHeading>` | Centered "✦ Label" pill + H2 with word reveal + optional description; action sits underneath |
| `<SpotlightCard>` / `.spotlight` | Card whose lime radial glow follows the pointer |
| Chips / tags | `rounded-full bg-soft border-border text-muted-text`; count chips use `text-accent-text bg-primary/5` |
| Inputs | `bg-soft border-border rounded-lg`, focus `border-primary/60 ring-2 ring-primary/20`, placeholder `text-faint` |

**Contrast rule:** anything with a solid lime background (`bg-primary`, `hover:bg-primary`, `group-hover:bg-primary`) must use `text-primary-foreground` for its text in the same state. Never white on lime.

---

## 6. Signature background effects

| Effect | File | Notes |
| :--- | :--- | :--- |
| Hero arc glow | `effects/HeroArcGlow.tsx` | ~1100px elliptical dome plus a thin lime rim, breathing slowly (`animate-arc-breathe`, 9s). Fades into `--bg` at the bottom |
| Sparkle dots | `effects/SparkleDots.tsx` | 14 lime diamonds at fixed positions (so SSR and client markup match), twinkling out of phase (`animate-twinkle`) |
| Grain overlay | `effects/GrainOverlay.tsx` | Fixed SVG `feTurbulence` noise at `--grain-opacity` (3.5% dark / 1.5% light), `pointer-events: none`. Replaces the old external carbon-fibre texture |
| Footer glow | `Layout/Footer.tsx` | `--glow` dome rising from the bottom edge, plus an outlined oversized `RIJOAN` wordmark |

---

## 7. Motion

### 7.1 Principles

1. **One curve:** `cubic-bezier(0.16, 1, 0.3, 1)` (ease-out-expo). JS: `EASE_OUT_EXPO`; CSS: `ease-out-expo`; Tailwind: `ease-out-expo`.
2. **Enter once:** scroll reveals use `viewport={{ once: true }}`. Nothing re-animates when you scroll back.
3. **Small distances:** 16px rise, 6px blur. Motion supports reading; it shouldn't call attention to itself.
4. **Springs for shared indicators** (`stiffness ~380–400, damping ~32–34`), tweens for everything else.
5. **Respect the user:** `<MotionProvider>` wraps the app in `MotionConfig reducedMotion="user"`, and a CSS `prefers-reduced-motion: reduce` block flattens all keyframes and transitions.

### 7.2 Timings

| Motion | Duration | Detail |
| :--- | :--- | :--- |
| Scroll fade-up | 600ms | `opacity 0→1`, `y 16px→0`, `blur 6px→0` |
| Word reveal | 800ms per word, 60ms stagger | Each word slides up from behind a mask |
| Stagger groups | 80ms between children | `<Stagger>` + `<StaggerItem>` |
| Page transition | 450ms | `(PublicCompo)/template.tsx`: each page fades and rises 8px on navigation |
| Cover image | 900ms | Fades and scales in from 0.97 |
| Drawer / lightbox | 250–450ms | `AnimatePresence` enter + exit |
| Hover lift | 300ms | `-1px` buttons, `-3 to -6px` cards |
| Theme/color transition | 200ms | Only when `prefers-reduced-motion: no-preference` |
| Looping ambience | 3.2s twinkle · 6s float · 7s border spin · 9s arc breathe · 40s marquee | All CSS keyframes, paused by reduced motion |

### 7.3 Primitives (`src/components/motion/`)

| Export | Use |
| :--- | :--- |
| `Reveal` | Wrap any block for a scroll fade-up. Props: `delay`, `y` |
| `Stagger` / `StaggerItem` | Lists and grids that reveal item by item |
| `WordReveal` | Word-by-word headline; `focus` gets italic lime; `animateOnMount` for above-the-fold |
| `SectionHeading` | Standard section header (uses `WordReveal`) |
| `SpotlightCard` | Pointer-following glow (writes CSS vars only, no re-renders) |
| `ScrollProgress` | 2px lime bar at the top of public pages, spring-smoothed |
| `MotionProvider` | Global reduced-motion config |

### 7.4 Where motion lives

- **Hero:** availability badge with a pinging dot → headline word reveal → rotating role line (up-out / up-in every 2.6s) → bio → CTAs → social icons popping in. The portrait de-blurs in, floats gently, and has a lime light travelling around its frame. **No parallax or pointer tilt anywhere.**
- **Navbar:** slides down on load. A shared `layoutId` pill glides between links on hover and rests on the active route. The drawer slides in from the right; its items stagger in.
- **About:** image reveals with a clip-path wipe, the bio accent line draws downward, tech badges and info cards stagger in, info cards carry the spotlight.
- **Experience:** each timeline entry fades up in sequence; cards have the spotlight; dots glow and grow on hover.
- **Projects:** filter chip highlight slides between filters (`layoutId`), cards re-flow with `layout`, cards lift and get a spotlight, a centered lime hairline grows along the bottom edge on hover.
- **Skills:** tab highlight slides; grid tiles stagger in by column; marquee rows fade at the edges and pause on hover.
- **Blogs, Contact:** standard `SectionHeading` + `Reveal`.
- **Project page:** header items rise in sequence, the cover scales in from 0.97, case-study sections and highlight checkmarks fade up, screenshots open in a lightbox (← / → / Esc).

### 7.5 Case-study text format

The project page splits the description into sections (`src/lib/caseStudy.ts`):

- A short line on its own above a paragraph becomes a heading ("Executive Summary", "The Engineering Solution"…).
- `**Bold line**` or `Label: text…` also starts a section.
- Lines starting with `- ` become highlight cards with checkmarks.
- Plain paragraphs with no headings become one "Overview" section.

---

## 8. Dashboard

- Surfaces: `--bg` page, `--bg-elevated` sidebar and panels, hairline borders.
- Accent: lime for active nav, primary actions and key figures, with `text-primary-foreground` on lime fills.
- Status colors stay semantic (emerald = OK, red = destructive), never brand-colored.

---

## 9. Do's and don'ts

**Do**
- Use tokens (`bg-elevated`, `text-muted-text`, `border-border`) rather than raw hex or `white/x`.
- Keep `#C6F432` for fills with `#0B0F02` ink text on top.
- Give every interactive element a visible lime focus ring (global `:focus-visible` handles defaults).
- Use `<SectionHeading>`, `<Reveal>` and `.btn-*` before inventing something new.
- Keep brand-logo colors (React blue, Mongo green…) on tech icons. That's the only place non-lime hues appear.

**Don't**
- Don't put white text on lime.
- Don't use `#C6F432` as text on a light background (use `--accent-text` `#5C7A00` there).
- Don't use pure `#000000` for dark backgrounds, or pure `#FFFFFF` as the light page background.
- Don't introduce pink, blue, purple or orange as brand accents.
- Don't use `font-black` + `uppercase` + wide tracking for headings. That's the old look.
- Don't add motion that loops on content (text, cards). Looping is for ambient effects only.
