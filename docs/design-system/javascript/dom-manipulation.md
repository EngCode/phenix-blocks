---
title: "DOM Manipulation"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/dom-manipulation/
source_modified: 2025-01-07
---

# DOM Manipulation

Methods on the elements selected with [`Phenix()`](/design-system/javascript/typescript-overview#phenix). Unless noted, they act on every selected element and return the same selection, so calls can be chained.

## ready()

Runs the callback once the DOM is ready (at once, as a microtask, if the page has already loaded).

```js
Phenix(document).ready(() => {
    // your code
});
```

## Classes

Each takes one class or several separated by spaces.

```html live title="Three calls, one after another"
<ul class="menu">
    <li>Home</li>
    <li>Work</li>
    <li>Contact</li>
</ul>
<style>.menu .item { font-weight: bold; } .menu .is-open { color: var(--primary-color); }</style>
```

```js live
Phenix('.menu li').addClass('item is-visible');
Phenix('.menu li').removeClass('is-visible');
Phenix('.menu li').toggleClass('is-open');
```

`toggleClass()` with several classes treats them as a group: if the element has any of them, all are removed; otherwise all are added.

## css(styles, clear)

Sets inline styles from an object of CSS property names (as written in CSS, with dashes; custom properties work too). With `clear` set to `true`, the element's existing `style` attribute is removed first.

```js
Phenix('.panel').css({'display': 'block', 'padding-top': '30px', '--ratio-size': '75%'});
Phenix('.panel').css({'display': 'flex'}, true);
```

## getCSS(property, pseudo)

Returns the computed style of the **first** element: all of it, or one property (in camelCase, as in `getComputedStyle`), optionally of a pseudo-element.

```js
const all = Phenix('.panel').getCSS();
const display = Phenix('.panel').getCSS('display');
const before = Phenix('.panel').getCSS('content', '::before');
```

## setAttributes(attributes)

```js
Phenix('.external').setAttributes({'target': '_blank', 'rel': 'noopener'});
```

## insert(position, content)

Inserts HTML (a string) or a node relative to each element: `before`, `after`, `prepend` (first child) or `append` (last child). It returns the inserted element (or an array when several were inserted), not the selection.

```html live title="A badge added by the script"
<h3 class="card-title fs-20">Starter plan </h3>
<style>.badge { font-size: 12px; padding: 3px 8px; border-radius: 6px; background: #dff5e8; }</style>
```

```js live
const badge = Phenix('.card-title').insert('append', '<span class="badge">New</span>');
```

An existing node passed as `content` is moved, so with several selected elements it ends up after the last one.

## Information

| Method | Returns |
|---|---|
| `height()` | the first element's full height (scroll height plus padding), measured even when it is hidden |
| `direction(part)` | the page direction (`ltr`/`rtl`), or with `'start'` / `'end'` the matching side (`left`/`right`) |
| `viewport(property)` | `{width, height}` of the viewport, or one of them with `'width'` / `'height'` |
| `getURL()` | `{script, window, page, phenixJS, phenixCSS}`: the `phenix.js` URL and its folders |

```js
if (Phenix(document).viewport('width') < 768) { /* … */ }
const start = Phenix(document).direction('start');
```

## Helpers on `Phenix(document)`

| Method | What it does |
|---|---|
| `toREM(px, base = 16)` | `'1.5rem'` for `24` |
| `toBoolean(value)` | `true` for `true`, `'true'`, `'1'`; `false` for `false`, `'false'`, `'0'`, `undefined`; any other string is returned as it is |
| `copyText(text)` | copies text to the clipboard (returns a promise) |
| `import(id, tag, source, callback, options)` | adds a script (`'script'`/`'js'`) or stylesheet (`'css'`/`'link'`) once, with the id `{id}-phenix-{tag}`, and calls `callback` when it loads. With `options` `true` (or `{integrated: true}`), `source` is a file name in the plugin's `assets/lib/`. `{module: true}` loads a script as an ES module. If the file fails to load, a warning is written to the console |
| `lazyLoading()` | marks images and iframes as loading until they come into view, sets `loading="lazy"` on images and `preload="none"` on video and audio. Run on every page |

```js
Phenix(document).import('masonry', 'script', 'masonry.min.js', () => {
    // the library is ready
}, true);
```
