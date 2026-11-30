---
title: "Table of Content"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/table-of-content/
source_modified: 2025-01-10
---

# Table of Content

A table of content lists the headings of a page as links, scrolls to a heading when its link is clicked, and marks the link of the section being read (scroll spy).

## Automatic list (WordPress)

Add an empty list with the id `table-of-content-list` to a page whose content is inside `.entry-content` (the post content wrapper of block themes):

```html
<ul id="table-of-content-list" class="scrollspy-menu reset-list"></ul>
```

On page load, Phenix (`utilities()`, the "seo" group) fills it with one `<li><a href="#section-N">` per `h2`, `h3` and `h4` in `.entry-content`, and gives each heading the id `section-N`. All headings are added at the same level; the list is not nested.

## Scroll spy

`.scrollSpy()` watches the targets of the links inside a wrapper. When a target is in view, the link's `li` (or the link itself, when it is not in an `li`) gets `px-active`, and its siblings lose it. Clicking a link scrolls to its target smoothly. If the wrapper itself scrolls, the active item is scrolled into view.

```js
Phenix('.scrollspy-menu').scrollSpy();
```

Links are found by `href` or `data-target`; links whose target is not on the page are skipped. In WordPress the plugin runs `Phenix('.scrollspy-menu').scrollSpy()` on page load.

::: warning Known issue
In WordPress the scroll spy runs before the automatic list is filled, so the generated links are not spied. Call `Phenix('#table-of-content-list').scrollSpy()` after the page has loaded to turn it on.

Tracked as PB-166.
:::

### Options

| Option | Attribute (on a link) | Default | Description |
|---|---|---|---|
| `active` | | `px-active` | class added to the active item |
| `flow` | `data-flow` | `both` | `both`: the target is active while at least 10% of it is visible. `start`: once its top is above the bottom of the screen. `end`: while its bottom is below the top of the screen |
| `offset` | `data-offset` | `0` | extends the watched area above the screen by this many px |
| `into` | `data-into` | `0` | with `both`: the target's bottom must also be more than this many px below the top of the screen |

## Building the list yourself

Outside WordPress, collect the headings with a few lines of script, then turn on the scroll spy:

```js
const list = document.querySelector('.my-toc');

document.querySelectorAll('.content h2, .content h3').forEach((heading, index) => {
    heading.id ||= `section-${index}`;
    Phenix(list).insert('append', `<li><a href="#${heading.id}">${heading.textContent}</a></li>`);
});

Phenix('.my-toc').scrollSpy();
```

See [UI Effects](/design-system/javascript/ui-effects) for `smothScroll()` and the other scrolling helpers.
