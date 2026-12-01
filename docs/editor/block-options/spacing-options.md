---
title: "Padding and Margin"
verified: 2026-12-01
source: https://phenix-projects.test/blog/blocks-docs/responsive-padding/
---

# Padding and Margin

If **Padding** or **Margin** is in a block's **Style Properties** list (see [Style Options](./style-options#style-properties)), the block gets a **Padding Options** or **Margin Options** drop-down in the toolbar. Both have screen tabs, so a value can change from a given breakpoint up (see [Responsive](/design-system/getting-started/responsive)).

| Control | Saved as | Class written |
|---|---|---|
| Top, Start, End, Bottom padding | `style.pdt`, `pds`, `pde`, `pdb` (`pdt-md`, `pdt-lg`, `pdt-xl` … on the other tabs) | `pdt-20`, `pds-md-15` … |
| Top, Start, End, Bottom margin | `style.mt`, `ms`, `me`, `mb` (same suffixes) | `mt-30`, `me-lg-10` … |
| **Bound** (start/end, top/bottom) | `bound-padding-x` / `-y`, `bound-margin-x` / `-y` | none: typing in one side sets both |
| Reset button | | clears the four values of that screen |

- Padding goes from 0 to 2500 pixels and margin from −2500 to 2500. Start and End follow the writing direction, so they swap in RTL.
- Values on the [spacing scale](/design-system/utilities/spacing) (0–100 in steps of 5) use the classes in `phenix-utils.css`. For any other value, such as `pdt-17` or `mt--20`, the plugin's spacing collector writes the CSS the page needs. It prints it in the page `<head>`, or in the footer for blocks rendered after the head.

::: info
The spacing collector only runs on the front end. In the editor, a value outside the scale has no effect; you only see it when you view the page.
:::

Related: [Spacing utilities](/design-system/utilities/spacing).
