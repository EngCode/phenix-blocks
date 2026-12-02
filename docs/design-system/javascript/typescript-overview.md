---
title: "Typescript Overview"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/typescript-overview/
source_modified: 2025-01-07
---

# TypeScript Overview

The Phenix runtime is written in TypeScript in `src/scripts/` and built by webpack into one UMD file, `assets/js/phenix.js`, which exposes the global `window.Phenix`.

## Phenix()

`Phenix(selector)` selects elements and returns a `PhenixElements` object: an array of elements with the Phenix methods on it.

```js
Phenix('.card').addClass('is-ready');          // CSS selector
Phenix(document.body).css({'padding-top': '0'}); // one element
Phenix([elementA, elementB]).fadeIn();           // an array of elements
Phenix(document).ready(() => { /* … */ });       // the document (for page-level helpers)
```

- `null` and `undefined` items are dropped.
- A `NodeList` or `HTMLCollection` is unpacked: `Phenix(document.querySelectorAll('li'))` selects each item. An empty string, `null` or `undefined` selects nothing.
- Most methods return the same `PhenixElements`, so calls can be chained. The DOM-walking methods (`ancestor`, `siblings`, `next`, `prev`, `child`) and `insert` return plain elements or arrays instead; see [DOM Traversing](/design-system/javascript/dom-traversing).
- Page-level helpers such as `viewport()`, `direction()`, `import()` and `toREM()` are called on `Phenix(document)`.

## Source folders

| Folder / file | Contents |
|---|---|
| `index.ts` | `Phenix()`, `PhenixElements` and the core methods (classes, DOM walking, `css`, `insert`, `on`, `lazyLoading`, `mediaQuery`, `import` …) |
| `features/` | animations, collapse, counter, effects (fade/slide), get-info, notifications, scroll spy, smooth scroll, sticky, validation, viewport |
| `components/` | dropdown, media, menu, popup, progress, rating, select, tabs, timer, uploader |
| `integration/` | slider (Splide), utilities, WordPress start-up, WooCommerce |
| `custom-scripts.ts` | an empty `ready()` hook for site-specific code |

The WooCommerce script (`assets/js/woocommerce.js`) is a separate build that uses the global `Phenix` instead of bundling its own copy.

## Start-up

On `DOMContentLoaded`, on pages that are not admin or editor screens, `phenix.js` runs `Phenix(document).init()`, which sets up the components (menus, popups, sliders, tabs, dropdowns, media, progress, timers, accordions, animations …) and `utilities()`. Admin screens run only tabs, dropdowns and utilities. The component pages say which selectors are set up for you.

## Adding methods

```js
// one method
Phenix.extend('highlight', function () {
    this.forEach(el => el.classList.add('bg-offwhite-warning'));
    return this;
});
Phenix('.note').highlight();

// a named plugin, registered once
Phenix.register('my-plugin', (PhenixElements, px) => {
    PhenixElements.prototype.shout = function () { /* … */ return this; };
});
```

`Phenix.register()` warns and does nothing if the name is already registered. Registered plugins are listed in `Phenix.plugins` (a `Map`).

## Building

```bash
npm run ts        # watch
npm run build:ts  # once
```

The code is compiled to ES2017. See [Build Tools](/design-system/getting-started/build-tools).

The original post described importing `phenix-ts` / `phenix-js` from `node_modules`; those packages are not part of this project.
