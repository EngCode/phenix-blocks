---
title: "UI Effects"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/ui-effects/
source_modified: 2025-01-07
---

# UI Effects

## Slide and fade

| Method | What it does |
|---|---|
| `slideDown(duration, delay, display)` | shows a hidden element by growing its height and its top and bottom padding from 0 |
| `slideUp(duration, delay)` | hides it by shrinking its height and padding to 0, then `display: none`; inline padding is put back |
| `slideToggle(duration, delay, display)` | `slideDown` if the element is hidden, else `slideUp` |
| `fadeIn(duration, delay, display)` | shows a hidden element by fading the opacity in |
| `fadeOut(duration, delay)` | fades it out, then `display: none` |
| `fadeToggle(duration, delay, display)` | `fadeIn` if hidden, else `fadeOut` |

- `duration` is in ms (default 300), `delay` in ms (default 0), `display` the value used when shown (default `block`).
- "Hidden" means the computed `display` is `none`: start elements with the `.hidden` class. Showing an element that is already visible, or hiding one already hidden, does nothing.
- The effects run with `requestAnimationFrame` and leave only `display` as an inline style.

```html live title="Press the button"
<button type="button" class="btn primary ask mb-15">Do you ship abroad?</button>
<p class="faq-answer hidden">Yes, to every country the post office reaches.</p>
```

```js live
Phenix('.ask').on('click', () => Phenix('.faq-answer').slideToggle());
```

The other calls:

```js
Phenix('.faq-answer').slideToggle();
Phenix('.toast').fadeIn(500, 0, 'flex');
Phenix('.toast').fadeOut(300, 3000);
```

## Smooth scroll

Smooth scrolling for in-page links comes from CSS (`scroll-behavior: smooth` on the page, unless the visitor prefers reduced motion). `smothScroll()` (spelled this way) adds an offset and a delay to links:

```html
<a href="#pricing" class="smooth-scroll" data-offset="80">Pricing</a>
```

```js
Phenix('a.smooth-scroll').smothScroll({offset: 80});
```

- The target is the link's `#hash` on the same page, or a CSS selector in `data-target` (`.section-name`). Links to other pages are left to the browser.
- `data-offset` subtracts px (for a fixed header), `data-into` adds px, `data-delay` waits before scrolling.
- The URL hash is updated without a jump.
- On every page, `a.smooth-scroll` and the `#` links inside a `.smooth-scroll` wrapper get it automatically.

The `duration` option of the old docs is kept for compatibility but has no effect: the browser decides the speed.

## Scroll spy

`scrollSpy()` marks the menu item of the section in view. See [Table of Content](/design-system/js-components/table-of-content#scroll-spy).

## Sticky elements

`sticky()` watches the scroll position and adds classes; the CSS does the sticking.

```html
<header class="main-header" data-sticky="absolute">…</header>
```

- When the page has scrolled past the element's top (plus `data-into` / minus `data-offset`), it gets `is-sticky`; it loses it when scrolled back.
- While scrolling it also gets `is-sticky-top` (scrolling up) or `is-sticky-bottom` (scrolling down), for headers that hide on the way down.
- `[data-sticky="absolute"]` (or any value containing `absolute`) becomes `position: fixed` at the top while sticky; `data-sticky="inner"` inside a sticky element uses `position: sticky`.
- On every page, `[data-sticky]` and `.main-header.position-st` are set up automatically.

| Option | Attribute | Default |
|---|---|---|
| `active` | | `is-sticky` |
| `offset` | `data-offset` | `0` |
| `into` | `data-into` | `0` |
| `flow` | | `y` (`x` for horizontal scrolling) |

## Animated counter

`counter()` counts a number up from 0 to its value.

```html live
<span class="px-counter">1500+</span>
<span class="counter fs-30" data-value="98" data-symbol="%" data-duration="1500">0</span>
```

```js live
Phenix('.counter').counter({lazyloading: true});
```

- On every page, `.px-counter` elements count up when they come into view; the number is read from the text and the rest (`+`, `%` …) is kept as the symbol.
- Numbers are written with thousands separators. It also works on `<input>` elements (it sets the value).

| Option | Attribute | Default | Description |
|---|---|---|---|
| `value` | `data-value` | the element's text | number to reach |
| `duration` | `data-duration` | `2000` | ms |
| `steps` | `data-steps` | `10` | ms between updates |
| `delay` | `data-delay` | `0` | ms before starting |
| `decimal` | `data-decimal` | `0` | decimal places |
| `symbol` | `data-symbol` | | text after the number |
| `lazyloading` | `data-lazy` | off | start when in view |
| `reverse` | `data-reverse` | off | count down from the value to 0 (`data-reverse="1"`) |

