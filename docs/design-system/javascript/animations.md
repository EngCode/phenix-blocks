---
title: "Animations"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/animations/
source_modified: 2025-01-07
---

# Animations

`.animations()` plays a CSS animation on an element when it scrolls into view. The animations are the animate.css set, shipped in `assets/css/animations/` and loaded on demand.

```html live animate
<div data-animation="fadeInUp" data-duration="800" data-delay="200" class="pd-20 radius-md bg-offwhite-primary">I move in when you reach me.</div>
```

```js
Phenix('[data-animation]').animations();
```

In WordPress (and on any page with `phenix.js`), every `[data-animation]`, `.px-animate` and `[data-lazy-group]` element is set up on page load, and all the animation sheets are loaded. The blocks' Animations option writes these attributes.

## How it works

- The element is hidden (`visibility-hidden`) and gets the `animated` class and the `--animation-name`, `--animation-duration` and `--animation-delay` variables.
- When at least 10% of it is in view, it becomes visible and gets `view-active` and the animation class (for example `fadeInUp`). It plays once.
- Names with `Start` or `End` are turned into `Left` / `Right` for the page direction: `fadeInStart` is `fadeInLeft` in LTR and `fadeInRight` in RTL.
- Inside a slider, animated elements play when their slide becomes active or visible.

## Animation names

The default is `fadeIn`. Each set is a separate stylesheet, loaded with `utilities.css` (the `.animated` helpers):

| Set | Animations |
|---|---|
| `fading` | `fadeIn`, `fadeInUp`, `fadeInDown`, `fadeInLeft`, `fadeInRight`, the `Big`, `Short` and `Blur` versions, the corner versions (`fadeInTopLeft` …), and the matching `fadeOut*` |
| `sliding` | `slideInUp`, `slideInDown`, `slideInLeft`, `slideInRight` |
| `zooming` | `zoomIn`, `zoomInUp/Down/Left/Right`, `zoomOut*`, `bgZoomIn`, `bgZoomOut`, `bgZoomInOut` |
| `bouncing` | `bounceIn`, `bounceInUp/Down/Left/Right`, `bounceOut*` |
| `back` | `backInUp/Down/Left/Right`, `backOut*` |
| `flippers` | `flip`, `flipInX`, `flipInY`, `flipOutX`, `flipOutY` |
| `rotating` | `rotateIn`, `rotateInDownLeft` …, `rotateOut*` |
| `lightspeed` | `lightSpeedInLeft`, `lightSpeedInRight`, `lightSpeedOut*` |
| `attentions` | `bounce`, `flash`, `pulse`, `rubberBand`, `shake`, `shakeX`, `shakeY`, `headShake`, `swing`, `tada`, `wobble`, `jello`, `heartBeat` |
| `specials` | `hinge`, `jackInTheBox`, `rollIn`, `rollOut` |

`all.css` has every set. Choose what to load with `animateCSS`: `'all'` (default), one set name, an array of set names, or `'auto'`. With `'auto'`, the sets are picked from the entrance and exit names of the selected elements (`Start`/`End` resolved first); a name that is in no set loads `all.css`, and no elements load nothing. The plugin's front-end script uses `'auto'`, so a page loads only the sets it uses:

```js
Phenix('.hero [data-animation]').animations({animateCSS: ['fading', 'zooming']});
```

`utilities.css` adds helper classes for elements with `.animated`: `infinite`, `repeat-1/2/3`, `delay-1s` … `delay-5s`, `fast`, `faster`, `slow`, `slower`.

## Staggered groups

`data-lazy-group="1"` on a wrapper delays its animated children one after another as they come into view: each gets `--animation-delay` of its order × `data-stagger` (default 100ms).

```html live animate
<div class="row" data-lazy-group="1" data-stagger="150">
    <div class="col-4" data-animation="fadeInUp"><div class="pd-20 radius-md bg-offwhite-primary">One</div></div>
    <div class="col-4" data-animation="fadeInUp"><div class="pd-20 radius-md bg-offwhite-primary">Two</div></div>
    <div class="col-4" data-animation="fadeInUp"><div class="pd-20 radius-md bg-offwhite-primary">Three</div></div>
</div>
```

The wrapper itself is animated too (with `fadeIn` if it has no `data-animation`).

## Exit animations

`data-exit="fadeOut"` plays an exit animation when the element leaves the view by scrolling past it, and the entrance plays again when it comes back.

## Scroll-driven

`data-scrollDriven="true"` ties the animation to the scroll position instead of playing it once: the element gets `scroll-progress` and an `--animation-progress` variable from 0 to 1. `data-drivenEnd` sets where progress reaches 1: `center` (default), `top`, `bottom` or a percentage of the viewport height. With `data-exit`, `--exit-progress` runs from 0 to 1 as the element leaves.

## Options

Each option can be set in the `animations()` call or as an attribute on the element; the attribute wins.

| Option | Attribute | Default | Description |
|---|---|---|---|
| `animation` | `data-animation` | `fadeIn` | animation name |
| `duration` | `data-duration` | `700` | ms |
| `delay` | `data-delay` | `0` | ms |
| `offset` | `data-offset` | `0` | start earlier or later, in px of viewport margin |
| `into` | `data-into` | `0` | px added to the top margin of the watched area |
| `lazygroup` | `data-lazy-group` | off | stagger the animated children |
| `stagger` | `data-stagger` | `100` | ms between children in a group |
| `exit` | `data-exit` | | exit animation name |
| `scrollDriven` | `data-scrollDriven` | off | progress follows the scroll |
| `drivenEnd` | `data-drivenEnd` | `center` | where scroll progress completes |
| `animateCSS` | | `all` | which animation sets to load |
