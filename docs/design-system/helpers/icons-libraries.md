---
title: "Icon Fonts"
verified: 2026-12-01
source: https://phenix-projects.test/blog/design-docs/icons-libraries/
---

# Icon Fonts

The plugin bundles six icon fonts in `assets/webfonts/`. Choose the site's font under **Design System → Design Fonts → Icons Font** (the `pds_icon_font` option). The chosen font's stylesheet loads on the front end and in the editor, and its name is written to `--icons-font` (see [CSS Customize](/design-system/getting-started/css-customize)).

| Option | Classes | Weights |
|---|---|---|
| Font Awesome 7 Free (`fontawesome-7-free`) | `fas fa-house`, `far fa-bell`, `fab fa-github` | solid, regular, brands |
| Font Awesome 6 Free (`fontawesome-6-free`) | the same | solid, regular, brands |
| UI Icons Rounded (`ui-icons-rounded`) | `fi fi-rounded fi-bold fi-add` | regular, bold, solid |
| UI Icons Straight (`ui-icons-straight`) | `fi fi-straight fi-bold fi-add` | regular, bold, solid |
| None (`none`) | no icon font is loaded | |

- **Default.** A new site starts with Font Awesome 6 Free, the value in the bundled default options. If the option is empty, the code falls back to Font Awesome 7 Free.
- **Old values.** Values saved by earlier versions still work: `fontawesome-6` maps to the free version, every Font Awesome 5 value (`fontawesome-5`, `fontawesome-5-free`, `fontawesome-5-pro`) maps to Font Awesome 6 Free (Font Awesome 5 was removed in 1.8.5), any `*-pro` value maps to the free one, and `ui-icons` maps to UI Icons Straight.
- **How the fonts apply.** Every font sets its family, weight and glyph on `::before`, so text inside an icon element keeps the normal text font.
- **UI Icons.** The style class (`fi-rounded` / `fi-straight`) and the weight class (`fi-regular`, `fi-bold`, `fi-solid`) go on the same element as the icon name.

```html
<i class="fas fa-phone"></i>
<span class="fi fi-rounded fi-bold fi-envelope"></span>
<a class="btn primary fas fa-arrow-right" href="#">Next</a>
```

## In the editor

- **Icon picker.** It lists the icons of the chosen font, one list per weight (`assets/json/fa7-solid.json`, `ui-icons.json` …). Each list only contains icons that exist in that weight's font file, with one name per glyph. Run `npm run icons` to rebuild the lists after a font file changes.
- **Changing the font.** Icons already saved in content keep their classes. If you switch from Font Awesome to UI Icons, existing `fa-*` classes no longer show.
- **The editor's own interface.** It always uses Font Awesome 6 Free, whatever the site font is.

## Icon lists and buttons

- `.icons-list` with `data-icon` puts an icon before each list item. See [List components](/design-system/content/list-components).
- A [button](/design-system/components/buttons) with icon classes shows the icon before its text.
