/**
 * Hermes Mission Glass — desktop half.
 *
 * Registers the "Mission Glass" theme in THEMES_AREA: a calm, dark mission-control
 * look. Frosted smoked-glass panels float over four slow graphite tubes and a fine
 * film grain. Amber means "you" (primary action, focus, what needs you), blue means
 * "the machine" (agents, sync, system ids), everything else is greyscale.
 *
 * How it works:
 * - `colors` / `darkColors` feed Hermes' theme engine (hex only), so every built-in
 *   surface, the title bar and the boot palette pick the theme up.
 * - `customCSS` (injected by Hermes only while this theme is active) layers the
 *   glass material, ambient background, capsule controls, type and signal colours
 *   on top of the portal design tokens (--portal-*, --ui-*). Every rule is scoped to
 *   :root[data-hermes-theme=mission-glass].
 *
 * The first time the plugin loads it switches to the theme once; after that the
 * choice is the user's (Settings → Appearance, or "Use Mission Glass theme" in ⌘K).
 *
 * Plain ESM loaded uncompiled: only @hermes/plugin-sdk may be imported.
 */

import { PALETTE_AREA, requestTheme, THEMES_AREA } from '@hermes/plugin-sdk'

const ID = 'hermes-mission-glass' // must match the installed folder name
const THEME = 'mission-glass'
const APPLIED_KEY = 'applied.v1'

// ---------------------------------------------------------------------------
// Palette (hex, converted from the Mission Glass oklch tokens)
// ---------------------------------------------------------------------------

const DARK = {
  background: '#040404', // ground, oklch(10.5% .002 260)
  foreground: '#f2f2f2', // text, oklch(96%)
  card: '#1a1b1c', // glass card seed, oklch(22% .003 260)
  cardForeground: '#f2f2f2',
  muted: '#141515',
  mutedForeground: '#ababab', // muted, oklch(74%)
  popover: '#0f0f10', // overlay, oklch(17%)
  popoverForeground: '#f2f2f2',
  primary: '#f7b83d', // accent amber, oklch(82% .15 80)
  primaryForeground: '#1c0e00', // accent-ink
  secondary: '#232425',
  secondaryForeground: '#d1d1d1', // text-soft
  accent: '#232425',
  accentForeground: '#f2f2f2',
  border: '#1d1d1e', // white / .10 over ground
  input: '#373737', // white / .20 over ground
  ring: '#f7b83d',
  midground: '#f7b83d',
  midgroundForeground: '#1c0e00',
  composerRing: '#373737',
  destructive: '#fb817a', // bad, oklch(74% .15 25)
  destructiveForeground: '#2a0806',
  sidebarBackground: '#040404',
  sidebarBorder: '#1d1d1e',
  userBubble: '#1a1b1c',
  userBubbleBorder: '#2a2b2c'
}

const LIGHT = {
  background: '#eaebec', // ground, oklch(94% .002 260)
  foreground: '#12161b', // text, oklch(20% .012 255)
  card: '#f6f7f7', // white / .58 over ground
  cardForeground: '#12161b',
  muted: '#e0e1e2',
  mutedForeground: '#4f5358', // muted, oklch(44%)
  popover: '#fafafa', // overlay, oklch(98.5%)
  popoverForeground: '#12161b',
  primary: '#d28500', // accent amber, oklch(68% .15 70)
  primaryForeground: '#1c0e00',
  secondary: '#dfe0e1',
  secondaryForeground: '#31363c', // text-soft
  accent: '#dfe0e1',
  accentForeground: '#12161b',
  border: '#d5d6d8',
  input: '#bfc1c3',
  ring: '#994b00', // focus, oklch(50% .14 62)
  midground: '#d28500',
  midgroundForeground: '#1c0e00',
  composerRing: '#bfc1c3',
  destructive: '#b32e2a', // bad, oklch(51% .17 27)
  destructiveForeground: '#ffffff',
  sidebarBackground: '#eaebec',
  sidebarBorder: '#d5d6d8',
  userBubble: '#f6f7f7',
  userBubbleBorder: '#d5d6d8'
}

const SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Host Grotesk", system-ui, sans-serif'
const MONO = 'ui-monospace, "SF Mono", "Atkinson Hyperlegible Mono", Menlo, monospace'

// ---------------------------------------------------------------------------
// Ambient background: four thick tubes with a brushed-metal sheen that bend at
// soft right angles, plus a film grain. Drawn as SVG and embedded as data URIs.
// ---------------------------------------------------------------------------

/** Tube centre lines in a 1600 x 1000 field. Corners are 150px quarter arcs. */
const TUBE_PATHS = [
  'M -160 250 H 430 A 150 150 0 0 1 580 400 V 1160',
  'M 1760 140 H 1150 A 150 150 0 0 0 1000 290 V 560 A 150 150 0 0 1 850 710 H -160',
  'M 1290 1160 V 830 A 150 150 0 0 1 1440 680 H 1760',
  'M 220 -160 V 20 A 150 150 0 0 0 370 170 H 760 A 150 150 0 0 1 910 320 V 380'
]

function tubesSvg({ shadow, shadowOpacity, lo, mid, hi }) {
  const tube = d =>
    [
      `<path d="${d}" stroke="${shadow}" stroke-opacity="${shadowOpacity}" stroke-width="118" filter="url(#s)" transform="translate(0 26)"/>`,
      `<path d="${d}" stroke="${lo}" stroke-width="96"/>`,
      `<g filter="url(#b)">`,
      `<path d="${d}" stroke="${mid}" stroke-width="62" stroke-opacity=".85"/>`,
      `<path d="${d}" stroke="${hi}" stroke-width="22" stroke-opacity=".5"/>`,
      `</g>`,
      `<path d="${d}" stroke="${hi}" stroke-width="3" stroke-opacity=".55" filter="url(#h)"/>`
    ].join('')
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">',
    '<defs>',
    '<filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter>',
    '<filter id="b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter>',
    '<filter id="h" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.2"/></filter>',
    '</defs>',
    '<g fill="none" stroke-linecap="butt" stroke-linejoin="round">',
    TUBE_PATHS.map(tube).join(''),
    '</g></svg>'
  ].join('')
}

const GRAIN_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220">',
  '<filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/>',
  '<feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.6 -.3"/></filter>',
  '<rect width="100%" height="100%" filter="url(#n)"/></svg>'
].join('')

const svgUrl = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

const TUBES_DARK = svgUrl(tubesSvg({ shadow: '#000', shadowOpacity: 0.9, lo: '#1f1f20', mid: '#5d5d5d', hi: '#d7d7d7' }))
const TUBES_LIGHT = svgUrl(tubesSvg({ shadow: '#5a6068', shadowOpacity: 0.12, lo: '#d6d6d6', mid: '#f5f5f5', hi: '#ffffff' }))
const GRAIN = svgUrl(GRAIN_SVG)

// ---------------------------------------------------------------------------
// Custom CSS (only injected while the theme is active)
// ---------------------------------------------------------------------------

const R = ':root[data-hermes-theme=mission-glass]'
// Same weight as the app's own [data-custom-skin] / :not(.dark) token blocks, plus one.
const T = `${R}[data-shell][data-custom-skin]`

const CSS = `
/* ---- Mission Glass tokens: dark (default) ---- */
${R} {
  --mg-ground: #040404;
  --mg-card: rgb(26 27 28 / .5);
  --mg-card-hover: rgb(35 36 37 / .6);
  --mg-nested: rgb(30 31 32 / .55);
  --mg-inner: rgb(255 255 255 / .05);
  --mg-chip: rgb(255 255 255 / .08);
  --mg-chip-hover: rgb(255 255 255 / .13);
  --mg-line: rgb(255 255 255 / .08);
  --mg-border: rgb(255 255 255 / .10);
  --mg-border-strong: rgb(255 255 255 / .20);
  --mg-glint: rgb(255 255 255 / .09);
  --mg-scrim: rgb(0 0 0 / .55);
  --mg-overlay: #0f0f10;
  --mg-sidebar: rgb(4 4 4 / .55);
  --mg-text: #f2f2f2;
  --mg-text-soft: #d1d1d1;
  --mg-muted: #ababab;
  --mg-faint: #9b9b9b;
  --mg-accent: #f7b83d;
  --mg-accent-ink: #1c0e00;
  --mg-accent-soft: rgb(247 184 61 / .16);
  --mg-accent-text: #fac463;
  --mg-blue: #78bff9;
  --mg-blue-soft: rgb(120 191 249 / .16);
  --mg-ok: #73ce95;
  --mg-ok-soft: rgb(115 206 149 / .16);
  --mg-bad: #fb817a;
  --mg-bad-soft: rgb(251 129 122 / .16);
  --mg-violet: #b8a9e8;
  --mg-focus: var(--mg-accent);
  --mg-shadow-glass: inset 0 1px 0 var(--mg-glint), 0 1px 2px rgb(0 0 0 / .35), 0 16px 40px rgb(0 0 0 / .35);
  --mg-shadow-overlay: inset 0 1px 0 var(--mg-glint), 0 0 0 1px var(--mg-border-strong), 0 24px 64px rgb(0 0 0 / .55);
  --mg-blur: blur(20px) saturate(140%);
  --mg-tubes: ${TUBES_DARK};
  --mg-grain-opacity: .07;
  --mg-grain-blend: overlay;
  --mg-sans: ${SANS};
  --mg-mono: ${MONO};
}

/* ---- Light: frosted white glass over a pale silver field ---- */
${R}:not(.dark) {
  --mg-ground: #eaebec;
  --mg-card: rgb(255 255 255 / .58);
  --mg-card-hover: rgb(255 255 255 / .75);
  --mg-nested: rgb(255 255 255 / .72);
  --mg-inner: rgb(18 22 27 / .05);
  --mg-chip: rgb(18 22 27 / .07);
  --mg-chip-hover: rgb(18 22 27 / .12);
  --mg-line: rgb(18 22 27 / .09);
  --mg-border: rgb(255 255 255 / .70);
  --mg-border-strong: rgb(18 22 27 / .22);
  --mg-glint: rgb(255 255 255 / .90);
  --mg-scrim: rgb(18 22 27 / .25);
  --mg-overlay: #fafafa;
  --mg-sidebar: rgb(234 235 236 / .5);
  --mg-text: #12161b;
  --mg-text-soft: #31363c;
  --mg-muted: #4f5358;
  --mg-faint: #5a5e63;
  --mg-accent: #d28500;
  --mg-accent-soft: rgb(210 133 0 / .16);
  --mg-accent-text: #8d4400;
  --mg-blue: #0065b4;
  --mg-blue-soft: rgb(0 101 180 / .14);
  --mg-ok: #006e3b;
  --mg-ok-soft: rgb(0 110 59 / .14);
  --mg-bad: #b32e2a;
  --mg-bad-soft: rgb(179 46 42 / .14);
  --mg-violet: #6a51a4;
  --mg-focus: #994b00;
  --mg-shadow-glass: inset 0 1px 0 var(--mg-glint), 0 1px 2px rgb(18 22 27 / .08), 0 16px 40px rgb(18 22 27 / .10);
  --mg-shadow-overlay: inset 0 1px 0 var(--mg-glint), 0 0 0 1px var(--mg-border-strong), 0 24px 64px rgb(18 22 27 / .18);
  --mg-tubes: ${TUBES_LIGHT};
  --mg-grain-opacity: .05;
  --mg-grain-blend: multiply;
}

/* ---- Map onto Hermes portal tokens ---- */
${T}, ${T}:not(.dark) {
  /* signals: amber = you, blue = the machine */
  --portal-raw-accent: var(--mg-accent);
  --portal-raw-blue: var(--mg-blue);
  --portal-surface-tint: transparent;
  --portal-surface-brand: var(--mg-accent);
  --portal-surface-brand-hover: color-mix(in srgb, var(--mg-accent) 88%, #fff);
  --portal-surface-brand-pressed: color-mix(in srgb, var(--mg-accent) 88%, #000);
  --portal-text-on-brand: var(--mg-accent-ink);
  --portal-text-brand: var(--mg-accent-text);
  --portal-surface-brand-selected: var(--mg-accent-soft);
  --portal-surface-brand-card: var(--mg-accent-soft);
  --portal-surface-control-toggled: var(--mg-accent-soft);
  --msg-chip-brand-fill: var(--mg-accent-soft);
  --msg-chip-brand-ink: var(--mg-accent-text);
  --portal-status-online: var(--mg-ok);
  --portal-status-pending: var(--mg-blue);
  --portal-status-attention: var(--mg-accent);
  --portal-status-error-ink: var(--mg-bad);
  --portal-badge-ok-fill: var(--mg-ok-soft);
  --portal-badge-ok-ink: var(--mg-ok);
  --portal-badge-error-fill: var(--mg-bad-soft);
  --portal-badge-error-ink: var(--mg-bad);
  --portal-badge-warn-fill: var(--mg-accent-soft);
  --portal-badge-warn-ink: var(--mg-accent-text);
  --portal-badge-neutral-fill: var(--mg-chip);
  --portal-badge-neutral-ink: var(--mg-muted);
  --ui-blue: var(--mg-blue);
  --ui-green: var(--mg-ok);
  --ui-red: var(--mg-bad);
  --ui-yellow: var(--mg-accent);
  --ui-orange: var(--mg-accent);
  --ui-purple: var(--mg-violet);
  --ui-status-warning: var(--mg-accent);

  /* ground and stage: transparent, so the ambient field shows through */
  --portal-skin-window: var(--mg-ground);
  --portal-surface-canvas: transparent;
  --portal-surface-stage: transparent;
  --portal-surface-stage-veil: transparent;
  --portal-surface-stage-veil-conversation: transparent;
  --portal-page-background: transparent;
  --portal-sidebar-background: transparent;
  --portal-page-sidebar-background: transparent;
  --portal-sidebar-panel-background: transparent;
  --artwork-paint: none;
  --artwork-stage-noise: none;
  --artwork-panel-noise: none;
  --artwork-veil: transparent, transparent;

  /* surfaces */
  --portal-surface-card: var(--mg-nested);
  --portal-settings-card: var(--mg-nested);
  --portal-surface-collection: var(--mg-nested);
  --portal-welcome-card: var(--mg-nested);
  --portal-surface-card-inline: var(--mg-inner);
  --portal-surface-elevated: var(--mg-overlay);
  --portal-surface-floating: var(--mg-overlay);
  --portal-surface-floating-hover: var(--mg-chip);
  --portal-composer-fill: var(--mg-card);
  --portal-surface-selected: var(--mg-chip-hover);
  --portal-surface-row-hover: var(--mg-chip);
  --portal-surface-skeleton: var(--mg-inner);
  --portal-surface-chrome: var(--mg-chip);
  --portal-surface-chrome-hover: var(--mg-chip-hover);
  --portal-surface-chrome-pressed: var(--mg-chip-hover);
  --portal-status-chip-fill: var(--mg-chip);
  --portal-surface-control: var(--mg-chip);
  --portal-surface-control-hover: var(--mg-chip-hover);
  --portal-surface-control-pressed: var(--mg-chip-hover);
  --portal-surface-field: var(--mg-inner);
  --portal-surface-select: var(--mg-chip);
  --portal-surface-keycap: var(--mg-inner);
  --portal-stroke-keycap: var(--mg-border-strong);
  --portal-surface-scrim: var(--mg-scrim);
  --portal-surface-danger: var(--mg-bad-soft);
  --portal-surface-danger-hover: color-mix(in srgb, var(--mg-bad) 24%, transparent);
  --portal-surface-danger-pressed: color-mix(in srgb, var(--mg-bad) 30%, transparent);
  --portal-surface-danger-solid: var(--mg-bad-soft);
  --portal-text-on-danger: var(--mg-bad);
  --portal-text-danger: var(--mg-bad);
  --portal-nav-fill-hover: var(--mg-chip);
  --portal-nav-fill-selected: var(--mg-chip-hover);
  --portal-rail-fill-hover: var(--mg-chip);
  --portal-rail-fill-selected: var(--mg-chip-hover);
  --portal-panel-action: var(--mg-chip);
  --portal-panel-action-hover: var(--mg-chip-hover);

  /* strokes */
  --portal-stroke-hairline: var(--mg-border);
  --portal-stroke-divider: var(--mg-line);
  --portal-stroke-edge: var(--mg-border);
  --portal-stroke-control: var(--mg-border-strong);
  --portal-stroke-field: var(--mg-border);
  --portal-stroke-strong: var(--mg-border-strong);
  --portal-stroke-floating: var(--mg-border-strong);
  --portal-stroke-floating-menu: var(--mg-border-strong);
  --portal-settings-divider: var(--mg-line);

  /* elevation */
  --portal-shadow-floating: var(--mg-shadow-overlay);
  --portal-shadow-workspace: var(--mg-shadow-glass);
  --portal-shadow-workspace-highlight: none;
  --portal-focus-ring-color: var(--mg-focus);

  /* shape: 22px cards, 12px wells. Hermes also uses the control/chip tokens for
     containers (cards, wells, the avatar grid), so they stay well-shaped here and the
     actual controls get their capsule shape from explicit rules below. */
  --portal-radius-chip: 6px;
  --portal-radius-control: 12px;
  --portal-radius-card: 22px;
  --portal-radius-tile: 20px;
  --portal-radius-sheet-card: 22px;
  --portal-radius-surface: 12px;
  --portal-radius-floating: 14px;
  --portal-radius-panel: 22px;
  --portal-radius-frame: 22px;
  --portal-radius-composer: 22px;
  --portal-radius-composer-control: 999px;
  --portal-radius-settings-card: 22px;
  --portal-radius-settings-link: 12px;
  --portal-radius-settings-nav-row: 999px;
  --portal-radius-settings-search: 999px;

  /* type: system face, mono only for measured values, 400/500 only, no tracking */
  --portal-font-body: var(--mg-sans);
  --portal-font-display: var(--mg-sans);
  --portal-font-mono: var(--mg-mono);
  --portal-weight-semibold: 500;
  --portal-weight-display: 500;
  --portal-tracking-display: -0.03em;
  --portal-tracking-ui: 0;
  --portal-tracking-caption: 0;
  --portal-tracking-chip: 0;
}

/* ---- Ground: near-black, four drifting tubes, film grain ---- */
html${R} { background: var(--mg-ground) !important; }
${R} body {
  background: transparent !important;
  color: var(--mg-text);
  font-family: var(--mg-sans);
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  --ui-success: var(--mg-ok);
}
${R} body::before,
${R} body::after {
  content: "";
  position: fixed;
  pointer-events: none;
  z-index: -1;
}
${R} body::before {
  inset: -6%;
  background: var(--mg-tubes) center / cover no-repeat, var(--mg-ground);
  animation: mg-drift 90s ease-in-out infinite alternate;
  will-change: transform;
}
${R} body::after {
  inset: 0;
  background: ${GRAIN};
  background-size: 220px 220px;
  opacity: var(--mg-grain-opacity);
  mix-blend-mode: var(--mg-grain-blend);
}
@keyframes mg-drift {
  0% { transform: translate3d(-2.5%, -1.5%, 0) scale(1.02); }
  50% { transform: translate3d(1.5%, 1%, 0) scale(1.05); }
  100% { transform: translate3d(2.5%, -0.5%, 0) scale(1.03); }
}

/* ---- Glass: the workspace frame and sidebar frost what is behind them ---- */
${R} [data-overlay-surface][data-page-surface] [data-glass-raised] {
  background: var(--mg-card) !important;
  background-blend-mode: normal !important;
  -webkit-backdrop-filter: var(--mg-blur);
  backdrop-filter: var(--mg-blur);
  border: 1px solid var(--mg-border) !important;
  border-radius: 22px !important;
  box-shadow: var(--mg-shadow-glass) !important;
  --ui-chat-surface-background: transparent;
  --ui-editor-surface-background: transparent;
  --ui-sidebar-surface-background: transparent;
}
/* Content panes (chat, pages in the workspace tree): same glass, the frame clips the corners. */
${R} [data-tree-group]:not([data-pane-host], [data-composer-owner], [data-zone-pane=sessions]) {
  background: var(--mg-card) !important;
  background-blend-mode: normal !important;
  -webkit-backdrop-filter: var(--mg-blur);
  backdrop-filter: var(--mg-blur);
  --ui-chat-surface-background: transparent;
  --ui-editor-surface-background: transparent;
}
${R} [data-tree-group]:not([data-pane-host], [data-composer-owner], [data-zone-pane=sessions])::after {
  background: none !important;
}
/* Sticky page bars (Market tabs, search, filters): frosted glass with no tint, so what
   scrolls underneath turns to haze but keeps its own colour. The blur layer spans the
   whole pane and fades out over its last 20px, so there is no hard edge or divider. */
${R} .portal-page-sticky-bar {
  --portal-page-bar-fill: transparent;
  --portal-page-bar-divider: transparent;
  border-bottom-color: transparent !important;
}
${R} .portal-page-sticky-bar::before {
  inset-inline: -100vw !important;
  bottom: -20px !important;
  height: calc(100% + 100vh + 20px) !important;
  background: transparent !important;
  box-shadow: none !important;
  clip-path: none !important;
  -webkit-backdrop-filter: blur(24px) saturate(130%);
  backdrop-filter: blur(24px) saturate(130%);
  -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 20px), transparent);
  mask-image: linear-gradient(to bottom, #000 calc(100% - 20px), transparent);
}
${R} .portal-page-sticky-bar > .portal-page-sticky-row::after { display: none !important; }
${R} [data-slot=composer-dock][data-redesigned-composer]:not([data-popped-out])::before,
${R} [data-slot=aui_sticky-prompt-edge] {
  background: transparent !important;
}
${R} .portal-sidebar {
  background: var(--mg-sidebar) !important;
  -webkit-backdrop-filter: var(--mg-blur);
  backdrop-filter: var(--mg-blur);
}
${R} [data-redesigned-composer] [data-slot=composer-surface],
${R} [data-room-composer-surface] {
  -webkit-backdrop-filter: var(--mg-blur);
  backdrop-filter: var(--mg-blur);
  box-shadow: var(--mg-shadow-glass);
}

/* ---- Floating overlays: opaque sheet over a scrim ---- */
${R} :is([data-slot=dropdown-menu-content], [data-slot=dropdown-menu-sub-content], [data-slot=context-menu-content],
  [data-slot=context-menu-sub-content], [data-slot=select-content], [data-slot=popover-content], .hermes-floating-surface) {
  background-color: var(--mg-overlay) !important;
  border: 0 !important;
  border-radius: 14px !important;
  box-shadow: var(--mg-shadow-overlay) !important;
}
${R} [data-slot=dialog-content] {
  background-color: var(--mg-overlay) !important;
  border: 0 !important;
  border-radius: 22px !important;
  box-shadow: var(--mg-shadow-overlay) !important;
}
${R} :is([data-slot=dialog-overlay], [data-slot=sheet-overlay]) { background-color: var(--mg-scrim) !important; }
/* A dialog that only wraps a floating sheet (the ⌘K palette) draws no second frame. */
${R} [data-slot=dialog-content]:has(> .hermes-floating-surface, > [data-slot=command]) {
  background-color: transparent !important;
  box-shadow: none !important;
}
/* Group headings in menus and the palette: sentence case, no tracking, muted 12px. */
${R} :is([data-slot=dropdown-menu-label], [data-slot=select-label], [cmdk-group-heading]) {
  text-transform: none !important;
  letter-spacing: 0 !important;
  font-size: 12px !important;
  font-weight: 500 !important;
  color: var(--mg-muted) !important;
}
${R} [data-slot=command-input-wrapper] { border-bottom: 1px solid var(--mg-line) !important; }
${R} [data-slot=command-item][data-selected=true] { background-color: var(--mg-chip) !important; border-radius: 12px; }
${R} :is(.hermes-toast-surface, .hermes-toast-controls) {
  background-color: var(--mg-overlay) !important;
  box-shadow: var(--mg-shadow-overlay) !important;
  border-radius: 14px;
}

/* ---- Buttons: capsules; one amber primary; hover changes fill only ---- */
${R} [data-slot=button]:not([data-variant=grip], [data-variant=link], [data-variant=text], [data-variant=textStrong]) {
  border-radius: 999px !important;
  font-weight: 500;
  transition: background-color .15s ease-out, color .15s ease-out, border-color .15s ease-out, opacity .15s ease-out, transform .15s ease-out !important;
}
${R} :is(.portal-new-session, .portal-agent-new, .agent-open-chat, .conn-add-btn, .catalog-filter-btn,
  .library-tag, .agent-capability-tags > *, .library-pager button, .portal-overview-add, .portal-overview-new-routine,
  [data-slot=search-field], .catalog-toolbar-search) {
  border-radius: 999px !important;
}
${R} [data-slot=button]:active:not(:disabled) { transform: translateY(1px); }
${R} [data-slot=button][data-variant=default] { background-color: var(--mg-accent); color: var(--mg-accent-ink); }
${R} [data-slot=button][data-variant=default]:hover { background-color: color-mix(in srgb, var(--mg-accent) 88%, #fff); }
${R} [data-slot=button][data-variant=outline] {
  background-color: var(--mg-chip);
  box-shadow: inset 0 0 0 1px var(--mg-border-strong);
  color: var(--mg-text);
}
${R} [data-slot=button]:is([data-variant=secondary], [data-variant=chip]) { background-color: var(--mg-chip); color: var(--mg-text); box-shadow: none; }
${R} [data-slot=button]:is([data-variant=outline], [data-variant=secondary], [data-variant=chip], [data-variant=ghost]):hover {
  background-color: var(--mg-chip-hover);
  color: var(--mg-text);
}
${R} [data-slot=button]:is([data-variant=destructive], [data-variant=destructiveOutline]) {
  background-color: var(--mg-bad-soft);
  color: var(--mg-bad);
  box-shadow: none;
}
${R} [data-slot=button]:is([data-variant=destructive], [data-variant=destructiveOutline]):hover {
  background-color: color-mix(in srgb, var(--mg-bad) 24%, transparent);
}
${R} [data-slot=button][data-variant=floating] {
  background-color: var(--mg-card);
  -webkit-backdrop-filter: var(--mg-blur);
  backdrop-filter: var(--mg-blur);
  box-shadow: inset 0 0 0 1px var(--mg-border), var(--mg-shadow-glass);
}

/* ---- Inputs: wells; keyboard focus is a 1px amber border ---- */
${R} :is([data-slot=input], [data-slot=textarea], [data-slot=input-group], [data-slot=search-field]) {
  background-color: var(--mg-inner);
  border: 1px solid var(--mg-border);
  border-radius: 12px;
  box-shadow: none;
}
${R} :is([data-slot=input], [data-slot=textarea], [data-slot=input-group], [data-slot=search-field]):hover { border-color: var(--mg-border-strong); }
${R} :is([data-slot=input], [data-slot=textarea]):focus-visible,
${R} :is([data-slot=input-group], [data-slot=search-field]):has(:focus-visible) {
  outline: none !important;
  border-color: var(--mg-focus) !important;
  box-shadow: none !important;
}
/* Text entry never gets the 2px outline: the field's own border (or its wrapper's) turns
   amber instead, so a field inside a search box or the composer shows one line, not two. */
${R} :is(input:not([type=checkbox], [type=radio], [type=range], [type=button], [type=submit], [type=reset]),
  textarea, select, [contenteditable=true], [contenteditable=""], [role=textbox]):focus-visible {
  outline: none !important;
  box-shadow: none !important;
}
${R} :is(input:not([type=checkbox], [type=radio], [type=range], [type=button], [type=submit], [type=reset]),
  textarea):not([data-slot]):focus-visible {
  border-color: var(--mg-focus);
}
${R} :is(input, textarea)::placeholder { color: var(--mg-faint); }
${R} [data-slot=select-trigger] {
  background-color: var(--mg-chip);
  border: 1px solid var(--mg-border);
  border-radius: 999px;
}
${R} [data-slot=select-trigger]:hover { background-color: var(--mg-chip-hover); }

/* ---- Small controls ---- */
${R} [data-slot=badge] { border-radius: 999px; font-size: 12px; font-weight: 500; letter-spacing: 0; }
${R} [data-slot=segmented-control] { background-color: var(--mg-inner); border-radius: 999px; }
${R} [data-slot=segmented-control] > * { border-radius: 999px; }
${R} [data-slot=switch] { border-radius: 999px; }
${R} [data-slot=checkbox] { border-radius: 6px; }
${R} [data-slot=checkbox]:is([data-state=checked], [aria-checked=true]) {
  background-color: var(--mg-blue) !important;
  border-color: var(--mg-blue) !important;
  color: var(--mg-ground) !important;
}
${R} kbd {
  font-family: var(--mg-mono);
  font-size: 11px;
  border-radius: 6px;
  border: 1px solid var(--mg-border-strong);
  background-color: var(--mg-inner);
}

/* ---- Type: 400/500 only, sentence case, no letter-spaced labels ---- */
${R} :is(.font-semibold, .font-bold, .font-extrabold, .font-black, b, strong, h1, h2, h3, h4, h5, h6, th) { font-weight: 500 !important; }
${R} .uppercase { text-transform: none !important; }
${R} :is(.tracking-wide, .tracking-wider, .tracking-widest) { letter-spacing: 0 !important; }
${R} :is(code, kbd, samp, pre, time, .font-mono, .tabular-nums) { font-variant-numeric: tabular-nums; }

/* ---- Focus: keyboard only, 2px amber outline, keeps the element's shape ---- */
${R} :focus:not(:focus-visible) { outline: none; }
${R} :focus-visible { outline: 2px solid var(--mg-focus); outline-offset: 2px; }
${R} ::selection { background-color: color-mix(in srgb, var(--mg-accent) 30%, transparent); }

/* ---- Scrollbars: thin, border-strong thumb ---- */
${R} ::-webkit-scrollbar { width: 10px; height: 10px; background: transparent; }
${R} ::-webkit-scrollbar-track { background: transparent; }
${R} ::-webkit-scrollbar-thumb {
  background-color: var(--mg-border-strong);
  border: 3px solid transparent;
  border-radius: 999px;
  background-clip: padding-box;
}
${R} ::-webkit-scrollbar-corner { background: transparent; }

/* ---- Motion: the drift and every animation stop under reduced motion ---- */
@media (prefers-reduced-motion: reduce) {
  ${R} body::before { animation: none; }
  ${R} *, ${R} *::before, ${R} *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
`

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------

const MISSION_GLASS = {
  name: THEME,
  label: 'Mission Glass',
  description: 'Frosted glass over slow graphite tubes. Amber is you, blue is the machine.',
  colors: LIGHT,
  darkColors: DARK,
  typography: {
    fontSans: SANS,
    fontMono: MONO,
    fontUrl: '',
    baseSize: '14px',
    lineHeight: '1.5',
    letterSpacing: '0'
  },
  customCSS: CSS
}

function useMissionGlass() {
  try {
    requestTheme?.(THEME)
  } catch {
    // Older hosts without requestTheme: pick it in Settings → Appearance.
  }
}

// ---------------------------------------------------------------------------
// Registration
// ---------------------------------------------------------------------------

export default {
  id: ID,
  name: 'Mission Glass',
  register(ctx) {
    ctx.register({ id: 'theme', area: THEMES_AREA, data: MISSION_GLASS })

    ctx.register({
      id: 'use',
      area: PALETTE_AREA,
      data: { label: 'Use Mission Glass theme', run: useMissionGlass }
    })

    // Switch to the theme once, on first load after install. Later changes are the user's.
    try {
      if (!ctx.storage?.get(APPLIED_KEY, false)) {
        ctx.storage?.set(APPLIED_KEY, true)
        // Let the theme registry pick up the new entry before asking for it.
        setTimeout(useMissionGlass, 0)
      }
    } catch {
      // No plugin storage: leave the choice to Settings → Appearance.
    }
  }
}
