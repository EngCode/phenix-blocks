# TypeScript Runtime

`src/scripts/` builds `assets/js/phenix.js`, a UMD bundle that sets `window.Phenix`. It is the design system's JavaScript. The plugin loads it on the front end, in the editor (shell and canvas) and on its admin screens. The public API (methods and their options) is documented on the docs site under **Design system → JavaScript API** and **JS components**. This page is about how the code is put together.

## Core (`src/scripts/index.ts`)

- **`Phenix(selector)`** returns a `PhenixElements`:
  - a string runs `document.querySelectorAll`;
  - an element, `document`, `window` or an array is wrapped;
  - `null` and `undefined` are filtered out.
- **`PhenixElements`** extends `Array` with the DOM helpers that every module builds on:
  - classes: `addClass`, `removeClass`, `toggleClass`
  - traversing: `ancestor`, `siblings`, `next`, `prev`, `child`
  - styles and attributes: `css`, `setAttributes`, `insert`
  - events: `on`, `ready`
  - loading: `lazyLoading`, `import`
  - other helpers: `mediaQuery`, `dynamicPosition`, `audioTrigger`, `toBoolean`
- **Registry:**
  - `Phenix.PhenixElements` (the class) and `Phenix.px`;
  - `Phenix.register(name, plugin)` calls `plugin(PhenixElements, Phenix)` once per name;
  - `Phenix.extend(method, fn)` adds a method to `PhenixElements.prototype`.
- **`import(id, tag, source, callback, options)`** loads a script (`js`) or stylesheet (`css`) once.
  - The element gets the id `<id>-phenix-js` or `<id>-phenix-css`, and a second call with the same id is skipped.
  - With `{ integrated: true }` (or `true`), `source` is a file name in the plugin's `assets/lib/` folder. Otherwise it is a full URL.
  - `{ module: true, importMap }` loads an ES module.
  - The on-demand libraries and the animation CSS load this way.

At the bottom, `index.ts` imports every module in order: features, components, integrations, then `custom-scripts.ts`. Each module adds methods to `PhenixElements.prototype`:

| Folder | Modules |
|---|---|
| `features/` | `get-info`, `viewport`, `counter`, `effects`, `animations`, `validation`, `collapse`, `notifications`, `smooth-scroll`, `sticky-elements`, `scroll-spy` |
| `components/` | `menu`, `media` (`multimedia()`), `timer`, `dropdown`, `tabs`, `popup`, `filter` (`gridFilter()`), `progress`, `select`, `uploader`, `rating`, `google-map` (`googleMap()`; not `map()`, which is an Array method) |
| `integration/` | `slider` (Splide), `utilities` (`utilities()`: forms, repeater, rating, remove buttons, counters, icon lists, SEO helpers, library loaders), `wordpress` (`init()` and page setup) |

## Page setup (`integration/wordpress.ts`)

On `DOMContentLoaded`:

- **Front end** (no `wp-admin` class and not the editor):
  - marks active menu items;
  - runs `Phenix(document).init()`, which starts lazy loading, smooth scroll, menus, Google maps, media, uploaders, dropdowns, progress, accordions, animations, timers, scroll spy and `utilities()`;
  - applies the Contact Form 7 and SEO fixes, the admin-bar offset and the logo link.
- **Admin screens**: tabs, dropdowns and `utilities('form, other')`.
- **Editor**: links in the canvas don't navigate. Blocks inside the canvas are started by `PhenixBlocks.viewScript()` and `componentsBuilder()` in `src/blocks/pds-helpers.js`, which run media, sliders (in edit mode, without autoplay), menus and `utilities('form')` in the canvas document.

The file also defines `window.PxWpUploader`, the WordPress media-library button used on admin screens.

## Writing a module

```ts
/*====> Phenix Object <====*/
import Phenix, { PhenixElements } from "..";

/*====> My Feature <====*/
PhenixElements.prototype.myFeature = function (options?: { speed?: number }) {
    this.forEach((element: HTMLElement) => {
        if (element.classList.contains('px-done')) return;   // run once per element
        const speed = parseInt(element.getAttribute('data-speed')) || options?.speed || 300;
        // …
        element.classList.add('px-done');
    });
    return this;
};
```

1. Put it in `features/` or `components/`, and import it from `index.ts` in the right group.
2. Add the method name to the declarations near the end of the `PhenixElements` class, so TypeScript knows about it.
3. Read the options from `data-*` attributes first, then from the call's options. Return `this` so calls chain.
4. To start it on every page, add the call to `init()` in `integration/wordpress.ts`.
5. Run `npx tsc --noEmit -p src/scripts/tsconfig.json`, then `npm run build:ts`, and document it on the docs site.

Style rules: `let`/`const` (no `var`), template literals, `forEach`, `window` instead of `this` at the top level.

Watch out for the attribute option pattern: `data-x="false"` is a string and is truthy. Several modules turn an option on whenever the attribute exists (PB-156). Compare with `'false'` / `'0'`, or use `toBoolean()`.

## Extensions (`typescript.webpack.ext.js`)

The WooCommerce script (`integration/woocommerce.ts` → `assets/js/woocommerce.js`) is built on its own. Its imports of the core (`..`, `../..`) are aliased to `src/scripts/phenix-stub.ts`, which reads `window.Phenix` and `window.Phenix.PhenixElements` instead of bundling a second copy. The core must load first: declare `phenix` as a dependency when you enqueue the extension. Other add-ons can be built the same way.

## `custom-scripts.ts`

This is a small hook for site-specific code that ships inside `phenix.js`. Keep it empty in the plugin; a theme should load its own script that depends on `phenix`.
