# Brand

The official raw logos (the CLI binary is `rw`). These SVGs are the source of truth; do not redraw them, change their geometry or add colors. The name in running text stays lowercase "raw".

The system is a 32x32 mark of two units drawn in a 2px monoline, in two themes:

| Theme | Ink       | Background |
| ----- | --------- | ---------- |
| Dark  | `#edeef0` | `#111113`  |
| Light | `#25272d` | `#f8f9fa`  |

| Logo                                 | Use                                                                    |
| ------------------------------------ | ---------------------------------------------------------------------- |
| **Wordmark** (`raw`, viewBox 162x32) | Default. README, docs, social, and the app's top bar and auth screens. |
| **Mark** (viewBox 32x32)             | Only where the wordmark does not fit: favicon, app and touch icons.    |

## Rules

- **Color:** only the inks and backgrounds above. In the app use the `currentColor` files so the logo follows `ink`. Never a state color, a gradient or a shadow.
- **Size:** wordmark at least 21px high.
- **Clear space:** at least 8px on every side.
- **Never** stretch, rotate, outline or recolor. No badges or terminal/package decoration around the logo.

## Files

| File                                                                          | Use                                                 |
| ----------------------------------------------------------------------------- | --------------------------------------------------- |
| `raw-wordmark.svg`                                                            | Wordmark with `currentColor`.                       |
| `raw-mark.svg`                                                                | Mark with `currentColor`.                           |
| `raw-wordmark-on-light.svg`, `raw-wordmark-on-dark.svg`                       | Wordmark with a fixed color, for README and social. |
| `raw-mark-on-light.svg`, `raw-mark-on-dark.svg`                               | Mark on its theme background, for icons and social. |
| `png/raw-mark-on-light-{512,1024}.png`, `png/raw-mark-on-dark-{512,1024}.png` | Mark PNGs, transparent.                             |
| `png/raw-wordmark-on-light.png`, `png/raw-wordmark-on-dark.png`               | Wordmark PNGs at 8x (1296x256), transparent.        |

The icons the app serves live in `web/static/assets/` (`favicon.svg`, `favicon.ico`, `apple-touch-icon.png`).
