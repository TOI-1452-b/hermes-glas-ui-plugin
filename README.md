# Mission Glass for Hermes

**A calm mission-control look for the Hermes desktop app.** Frosted smoked-glass panels float over
four slowly drifting graphite tubes under a fine film grain. The only colour in the app is its
signals: amber marks what needs you, blue marks the machine, and everything else stays greyscale.

![The Hermes chat with the Mission Glass theme: frosted panels over drifting graphite tubes](docs/screenshots/chat.jpg)

| Hermes Market | Settings |
| --- | --- |
| ![Hermes Market cards on frosted glass](docs/screenshots/market.jpg) | ![Settings page with glass cards and an amber notice](docs/screenshots/settings.jpg) |

## What you get

- **Ambient background.** A near-black ground with four thick tubes in a brushed-metal sheen. They bend
  at soft right angles and drift over 90 seconds, under a fine film grain. Light mode uses silver
  tubes on a pale field.
- **Glass, not boxes.** The workspace, chat panes, chat list, composer and sticky page bars frost what
  is behind them (20px blur, 1px light edge, thin top glint, soft drop shadow). Cards inside glass
  get a tint, never a second blur.
- **Two signals, nothing else.**
  - **Amber is you:** the one primary button, focus, things that need you, text selection.
  - **Blue is the machine:** agents, pending runs, checked boxes, system ids.
  - Everything else is greyscale. No emoji, no glow, no coloured gradients.
- **Quiet type.** The Apple system face at weights 400 and 500 only. Monospace is used only for measured
  values like times, counts and ids. Text is sentence case, with no uppercase or letter-spaced labels.
- **Soft shapes.** 22px cards, 12px wells and inputs, and capsule buttons, chips, selects and segmented
  controls. Menus, popovers, dialogs and the ⌘K palette are solid sheets with one thin edge.
- **Calm interaction.**
  - Keyboard focus is a 2px amber outline. Text fields show one amber line on their border instead.
  - Scrolled content turns to haze under sticky bars, and the blur fades out at the bottom edge.
  - If the OS asks for reduced motion, the drift and all animation stop.

## On phones and tablets

The theme follows Hermes' own breakpoints, so it also fits the web build on a phone (`hermes webapp`).

![Mission Glass on a phone: a chat, the chat list sheet, the Nocturne background and the background gallery](docs/screenshots/mobile.jpg)

- **Side sheets are near-solid glass**, so the chat list, menus and right sidebar stay readable over the page.
- **Panels and dialogs run edge to edge** below 640px, with no frame or rounded corners.
- **The background fits the screen.** The tubes have their own portrait drawing, and a lighter frost with a
  deeper tint keeps the statues recognisable behind text.
- **The background holds still on touch devices**, which saves battery and keeps scrolling smooth.

## Backgrounds

Next to plain **Mission Glass** with its graphite tubes, the plugin adds five statue backgrounds. The easiest
way to choose one is the gallery under **Settings → Plugins → Mission Glass**. It shows a preview of every
background, and one click switches.

![The background gallery in Settings → Plugins → Mission Glass](docs/screenshots/gallery.jpg)

Each background is also its own theme, so you can pick it in Hermes' theme list under **Settings → Appearance**
("Mission Glass · Sage", "Mission Glass · Nocturne" and so on), or from ⌘K with "Use Mission Glass · Sage theme".
Hermes' own "Make it beautiful" artwork row can't take plugin pictures, and it only works on the default Portal theme.

Every picture is graded to sit behind glass:
- almost greyscale, with a hint of its original colour,
- laid onto the near-black ground with highlights held back, so panels and text stay readable,
- a soft vignette and a darker edge under the sidebar, so the picture melts into the ground,
- a slight blur, so detail doesn't compete with the frosted panels.

The picture drifts slowly like the tubes. In light mode it turns into a faint grey plaster print.

**Add your own:**
1. Put a `.webp` into `backgrounds/source/`.
2. Add a line to `BACKGROUNDS` in `tools/build_backgrounds.py`.
3. Run `python tools/build_backgrounds.py`, which needs Pillow and numpy.

The script grades the picture, writes it to `backgrounds/` and embeds it in `desktop/plugin.js`. Hermes only
copies `plugin.js`, so the pictures have to live inside it.

## Install

```bash
hermes plugins install TOI-1452-b/hermes-glas-ui-plugin --enable
```

In the Hermes desktop app, open **Hermes Market**, find **Mission Glass**, and switch it on (a plugin's
desktop half is opt-in). If the card doesn't appear, run **Reload desktop plugins** from ⌘K.

The first time it loads, Mission Glass switches Hermes to itself once. After that the choice is yours:
use **Settings → Appearance → Theme**, or ⌘K → **Use Mission Glass theme**. The colour mode follows
Hermes' own light, dark and system setting.

Update or remove:

```bash
hermes plugins update hermes-mission-glass
hermes plugins remove hermes-mission-glass
```

## How it works

| Path | What it is |
| --- | --- |
| `plugin.yaml` | Manifest (`hermes-mission-glass`), with the description Hermes shows |
| `__init__.py` | Agent half. It registers nothing, so your agents' tools and prompts are untouched |
| `desktop/plugin.js` | Desktop half. It registers the theme in `THEMES_AREA` and adds a ⌘K action |
| `backgrounds/` | Graded backgrounds, with the originals in `backgrounds/source/` |
| `tools/build_backgrounds.py` | Grades the backgrounds and embeds them in `desktop/plugin.js` |
| `docs/screenshots/` | The screenshots above |

`desktop/plugin.js` registers one Hermes theme:

- **`colors` / `darkColors`** are hex palettes converted from the Mission Glass oklch tokens. They feed
  Hermes' theme engine, so built-in surfaces, the title bar and the boot screen all follow the theme.
- **`typography`** sets the SF Pro / SF Mono stacks with a 14px / 1.5 base.
- **`customCSS`** is injected by Hermes only while the theme is active, and every rule is scoped to
  `:root[data-hermes-theme=mission-glass]`. It works in three steps:
  1. It defines `--mg-*` tokens for each mode.
  2. It maps them onto Hermes' portal tokens (`--portal-*`, `--ui-*`).
  3. It styles the pieces tokens can't reach: the ambient field on `body::before` / `body::after`,
     glass on the workspace, panes and sticky bars, overlay sheets, capsule controls, focus and
     scrollbars.

## Develop

```bash
hermes plugins validate .
```

The validator passes. It warns that `customCSS` targets app markup (`data-slot` and similar). That only
matters for admission to the curated catalog. These selectors can break when Hermes changes its markup,
so check the theme after Hermes updates.

To try a change locally:

1. Copy the plugin folder to `~/.hermes/plugins/hermes-mission-glass`.
2. Bump `version` in `plugin.yaml`.
3. Run **Reload desktop plugins** from ⌘K, or use **View → Reload**.

Hermes keeps its copy of the desktop half until the version changes.

## License

[MIT](LICENSE)
