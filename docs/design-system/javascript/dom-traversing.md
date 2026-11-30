---
title: "DOM Traversing"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/dom-traversing/
source_modified: 2025-01-07
---

# DOM Traversing

These methods move from the selected elements to related ones. Unlike the other Phenix methods, they return **plain elements or arrays**, not a `PhenixElements` selection; wrap the result in `Phenix()` to keep chaining.

```js
const card = Phenix(button).ancestor('.card');
Phenix(card).addClass('is-active');
```

| Method | Returns |
|---|---|
| `ancestor()` | the parent of each element |
| `ancestor(selector)` | the closest ancestor that matches (stops before `<html>`) |
| `siblings()` | all siblings of each element, or `null` when there are none |
| `siblings(selector)` | the siblings that match, or `null` |
| `next()` | the next sibling |
| `next(selector)` | the first following sibling that matches |
| `prev()` | the previous sibling |
| `prev(selector)` | the first preceding sibling that matches |
| `prev(selector, true)` | every preceding sibling that matches (always an array) |
| `child()` | the direct children |

When the result is a single element it is returned on its own; when there are several, as an array. `ancestor()` and `child()` return `undefined` when nothing matches.

```js
const parent  = Phenix('.icon').ancestor();
const row     = Phenix('.icon').ancestor('.row');
const others  = Phenix('.tab.active').siblings('.tab');
const nextTab = Phenix('.tab.active').next('.tab');
```

For most cases the native `element.closest(selector)`, `element.nextElementSibling` and `element.children` do the same job.

::: warning Known issues
- `next(selector, true)` (all following siblings) always returns an empty array.
- `child(selector)` throws an error; use `child()` or `element.querySelectorAll(':scope > selector')`.
- `next('all')` and `prev('all')` from the old docs treat `'all'` as a selector and find nothing.

Tracked as PB-154.
:::
