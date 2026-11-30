---
title: "Default"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/default-reset/
source_modified: 2025-01-08
---

# Default Reset

`phenix.css` starts with a reset: a set of element rules (no classes) that removes browser differences and gives a simple base to build on. It is based on Normalize.css, with some choices of its own.

## Page defaults

- Every element and pseudo-element uses `box-sizing: border-box`.
- `html` and `body` take the page direction, the `--line-height` (1.625), the secondary font (with the system emoji fonts as fallback), tabular numbers and font smoothing.
- `body` has no margin, the `--body-bg` background (`#f6f6f6`) and the `--typography-color` text colour (`#111111`).
- In-page scrolling is smooth, unless the visitor prefers reduced motion.
- Same-site page loads use a cross-document view transition (`@view-transition { navigation: auto; }`).

### Responsive rem

The root font size is the `--current-rem` variable, which takes `--rem-xs`, `--rem-sm`, `--rem-md`, `--rem-lg` or `--rem-xl` from each breakpoint up. All five are `16px` by default; change them to scale every `rem` value (spacing, type) per screen size:

```css
:root {
    --rem-xs: 14px;
    --rem-md: 15px;
    --rem-lg: 16px;
}
```

## Elements

- **Headings** (`h1`–`h6` and the `.h1`–`.h6` classes): no top margin, `margin-bottom: .5rem`, the primary font, the strong weight (700), and `text-wrap: pretty`.
- **Paragraphs:** no top margin and `margin-bottom: 1rem` (none on the last paragraph of its parent).
- `figure` has no margin.
- **Lists:** `ul` and `ol` have no top margin and 25px padding at the start. `dl` has a 25px bottom margin; `dt` is bold and `dd` is indented by 15px.
- **Links** use `--links-color` (the primary colour) and are never underlined. Links inside headings and paragraphs inherit the text colour unless they have a `color-*` class.
- `b` and `strong` use `--strong-weight`; `small` is 0.8rem; `mark` uses the light warning colour.
- **Images** are responsive (`max-width: 100%`, `height: auto`), inline-block and vertically centred.
- `iframe` has no border and never overflows.
- Focused links and buttons get a 1px dashed outline in the primary colour.
- **Form elements** use the secondary font at 0.875rem with a line height of 1 and no margin. Buttons get a pointer cursor. Checkboxes, radios, range and colour inputs have no padding or border.
- `[hidden]` is `display: none !important`, so it can't be overridden by accident.

## Font variables

```css
:root {
    --primary-font: "Tajawal";    /* headings */
    --secondary-font: "Tajawal";  /* body text */
    --line-height: 1.625;
    --thin-weight: 100;
    --xlight-weight: 200;
    --light-weight: 300;
    --normal-weight: 400;
    --medium-weight: 500;
    --bold-weight: 600;
    --strong-weight: 700;
    --xbold-weight: 800;
    --black-weight: 900;
}
```

In WordPress the plugin sets `--primary-font`, `--secondary-font`, `--style-font` and `--icons-font` from Design System → Fonts. See [Typography](/design-system/content/typography) for the font classes.

## Reset classes

| Class | What it does |
|---|---|
| `.reset`, `.reset-block` | removes margin and padding |
| `.reset-list` | removes list bullets, padding and vertical margins |
| `.reset-button` | removes a button's border and background, `height: auto` |
| `.reset-input` | removes an input's border, background and focus outline |
| `.input-inherit` | the input inherits colour, height and font size from its parent |
| `.reset-appearance` | removes the browser's native look (`appearance: none`) |
| `.reset-all` | `all: unset` |
| `.no-border` | removes the border |
