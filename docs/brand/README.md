# Brand

The official Trace logos (the CLI binary is `trc`). These SVGs are the source of truth; do not redraw them, change their geometry or add colors. The name is written "Trace" in running text.

The mark is a 32x32 trail: a ring (the symptom), a curved route, and a solid dot (the cause). It is drawn in a 3px monoline with round caps. The wordmark is the mark followed by "Trace" set in JetBrains Mono Bold, converted to outlines (no font dependency).

| Theme | Ink       | Background |
| ----- | --------- | ---------- |
| Dark  | `#edeef0` | `#111113`  |
| Light | `#25272d` | `#f8f9fa`  |

| Logo                                     | Use                                                                    |
| ---------------------------------------- | ---------------------------------------------------------------------- |
| **Wordmark** (`Trace`, viewBox 112.8x25) | Default. README, docs, social, and the app's top bar and auth screens. |
| **Mark** (viewBox 32x32)                 | Only where the wordmark does not fit: favicon, app and touch icons.    |

## Rules

- **Color:** only the inks and backgrounds above. In the app use the `currentColor` files so the logo follows `ink`. Never a state color, a gradient or a shadow.
- **Size:** wordmark at least 20px high; mark at least 16px.
- **Clear space:** at least 8px on every side.
- **Never** stretch, rotate, outline or recolor. No badges or terminal/package decoration around the logo.

## Files

| File                                                                              | Use                                                 |
| --------------------------------------------------------------------------------- | --------------------------------------------------- |
| `trace-wordmark.svg`                                                              | Wordmark with `currentColor`.                       |
| `trace-mark.svg`                                                                  | Mark with `currentColor`.                           |
| `trace-wordmark-on-light.svg`, `trace-wordmark-on-dark.svg`                       | Wordmark with a fixed color, for README and social. |
| `trace-mark-on-light.svg`, `trace-mark-on-dark.svg`                               | Mark on a rounded tile of its theme background.     |
| `png/trace-mark-on-light-{512,1024}.png`, `png/trace-mark-on-dark-{512,1024}.png` | Mark PNGs on their tile, transparent corners.       |
| `png/trace-wordmark-on-light.png`, `png/trace-wordmark-on-dark.png`               | Wordmark PNGs at 8x (902x200), transparent.         |

The icons the app serves live in `web/static/assets/` (`favicon.svg`, `favicon.ico`, `apple-touch-icon.png`).
