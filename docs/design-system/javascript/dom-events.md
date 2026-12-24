---
title: "DOM Events"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/dom-events/
source_modified: 2025-01-07
---

# DOM Events

## on(event, callback)

Adds an event listener to every selected element and returns the selection.

```html live title="Click the button"
<button type="button" class="btn primary toggle">Open</button>
<style>.toggle.is-open { background: var(--success-color); }</style>
```

```js live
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

`on(event, callback, true, ms)` returns `{elements, timeLoop}`. Every `ms` milliseconds (default 300) it attaches the listener to the elements the selector matches at that moment, so elements added later get it too; each element gets the listener once. It needs a selector string (`Phenix('.btn').on(…, true)`); with elements it keeps to those elements. Stop it with `clearInterval(result.timeLoop)`.

