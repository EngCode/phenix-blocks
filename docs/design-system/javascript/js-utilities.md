---
title: "JS Utilities"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/js-utilities/
source_modified: 2025-01-07
---

# JS Utilities

## utilities()

`Phenix(document).utilities()` runs a set of page helpers. It runs on every page at start-up; call it again after adding markup that needs them.

```js
Phenix(document).utilities();                   // everything
Phenix(document).utilities({type: 'form, other'}); // only some groups
Phenix(document).utilities('form, other');         // the same, as a string
```

| Group | What it does |
|---|---|
| `form` | clears a field's placeholder while it has focus; the [form repeater](#form-repeater); `.px-rating` controls; the [`.px-form` wrapper](/design-system/forms/form-controls#form-wrapper) |
| `other` | the `.remove-item` [remove button](/design-system/components/alerts#dismissible-alerts); `.px-counter` [counters](/design-system/javascript/ui-effects#animated-counter); the `+`/`−` buttons of `.px-counter-input` number fields (`.increase-btn`, `.decrease-btn`, with `min`, `max` and `data-step`); gives the first content element the id `to-top-hook` |
| `icons` | copies `data-icon` of an `.icons-list` to its items ([Lists](/design-system/content/list-components#icon-lists)) |
| `seo` | adds a hidden `<h1>` with the page title if the page has none; gives images without `width` their parent's width and images without `alt` their file name; gives links and buttons without `title` / `aria-label` their text; builds the [table of content](/design-system/js-components/table-of-content) |
| `libraries` | loads a library from `assets/lib/` only when its markup is on the page (not in the admin or editor): `.px-masonry` (Masonry grid), `.typed-list` (typewriter text from the list items), `.px-marquee` / `.px-marquee-reverse` (scrolling marquee, `data-speed`, `data-hover="false"` to keep moving on hover), `.pds-range-slider` (noUiSlider range with `data-min` / `data-max` and `.range-min` / `.range-max` inputs) |
| `copyrights` | turns off right-click and text selection. Not part of the default run: only when asked for by name |

`type` is a string checked with "contains", so `'form, other'` runs both; with no `type` (or `'all'`) every group runs except `copyrights`. In WordPress, admin screens run `'form, other'` and the editor canvas runs `'form'`.

### Form repeater

```html live
<div class="px-form-repeater" data-fields-key="links">
    <div class="px-repeater-items">
        <div class="px-form-repeater-fields flexbox" data-item-key="0">
            <input name="label" placeholder="Label" class="form-control col">
            <input name="url" placeholder="Address" class="form-control col">
        </div>
    </div>
    <button type="button" class="px-repeater-add btn square primary fas fa-plus"></button>
</div>
```

The add button copies the first row with empty values; field names become `links[0][label]`, `links[1][label]` …; each new row gets a remove button.

## Other helpers

| Helper | Page |
|---|---|
| `lazyLoading()`, `import()`, `copyText()`, `toREM()`, `toBoolean()`, `viewport()`, `direction()`, `height()`, `getCSS()` | [DOM Manipulation](/design-system/javascript/dom-manipulation) |
| `inView()` | below |
| `mediaQuery()` | below |

### inView(options)

Calls `callback(element)` when each selected element comes into view (at least 10% visible), then stops watching unless `persistent` is `true`. It uses `IntersectionObserver`.

```js
Phenix('#stats').inView({
    callback: element => Phenix(element).addClass('is-visible'),
});
```

Options: `callback`, `offset` (px, extends the watched area above the screen), `into`, `flow` (`start`, `end`), `persistent`, and `feature` (a name, so the same element can have one watcher per feature).

### mediaQuery(breakpoint, callback, mobileFirst)

Runs `callback` now and on every resize while the window matches: with `mobileFirst` `true`, from the breakpoint up; otherwise up to it. `breakpoint` is `'xsmall'`, `'small'`, `'medium'`, `'large'`, `'xlarge'` or a width in px.

```js
Phenix(document).mediaQuery('medium', () => { /* 768px and up */ }, true);
```

The named breakpoints are the CSS ones: `small` 500px, `medium` 768px, `large` 1200px, `xlarge` 1400px (up to 499, 767, 1199 and 1399px without `mobileFirst`). The callback runs on every resize event, so keep it cheap or use `window.matchMedia()` instead.
