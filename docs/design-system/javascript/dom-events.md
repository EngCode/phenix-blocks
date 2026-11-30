---
title: "DOM Events"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/dom-events/
source_modified: 2025-01-07
---

# DOM Events

## on(event, callback)

Adds an event listener to every selected element and returns the selection.

```js
Phenix('.toggle').on('click', event => {
    event.currentTarget.classList.toggle('is-open');
});
```

Any DOM event works (`click`, `input`, `submit`, `mouseenter` …), including the custom events Phenix components fire (`modal-showed`, `collapse-hidden`, `tab-showed`, `timerEnd` …).

To react to elements added later, listen on a parent and check the target:

```js
Phenix(document).on('click', event => {
    const button = event.target.closest('.add-to-cart');
    if (!button) return;
    // …
});
```

## Live mode

`on(event, callback, true, ms)` returns `{elements, timeLoop}` and re-attaches the listener to the same selected elements every few milliseconds. Stop it with `clearInterval(result.timeLoop)`.

::: warning Known issue
Live mode doesn't pick up elements added after the call (it only loops over the original selection), and the interval is computed with `timer | 300` (a bitwise OR), not as a default value. Use a listener on a parent, as above, instead.

Tracked as PB-154.
:::
