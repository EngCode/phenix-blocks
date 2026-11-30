---
title: "Tables Style"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/tables/
source_modified: 2025-01-08
---

# Tables

Table styles are opt-in, so tables in third-party widgets (calendars, date pickers) are not affected: add `.table` to a `<table>`. Core Table blocks (`.wp-block-table table`) get the same style.

```html
<table class="table">
    <thead>
        <tr><th>#</th><th>Name</th><th>Role</th></tr>
    </thead>
    <tbody>
        <tr><td>1</td><td>First person</td><td>Designer</td></tr>
        <tr><td>2</td><td>Second person</td><td>Developer</td></tr>
    </tbody>
</table>
```

A `.table` is full width with collapsed borders and a line under every row. Header cells keep the text alignment of the table.

## Variations

| Class | Look |
|---|---|
| `.striped` | every even row in `tbody` gets the `--table-striped` background |
| `.bordered` | borders around the table and every cell, no row lines |
| `.borderless` | no row lines |

```html
<table class="table striped bordered">…</table>
```

## Responsive tables

Wrap a wide table in `.table-responsive`: the table gets a fixed width and the wrapper scrolls sideways when the screen is narrower.

| Wrapper class | Table width | Applies |
|---|---|---|
| `.table-responsive` | 1100px | always |
| `.table-responsive-xl` | 1400px | up to 2560px wide screens |
| `.table-responsive-lg` | 1200px | below 1400px |
| `.table-responsive-md` | 1024px | below 1200px |
| `.table-responsive-sm` | 768px | below 768px |

```html
<div class="table-responsive-md">
    <table class="table">…</table>
</div>
```

## CSS variables

```css
.table {
    --table-striped: #f4f4f4;
    --table-border: 1px solid rgba(0,0,0,0.1);
    --table-padding: 0.9375rem;   /* side padding of the cells; vertical padding is derived from it */
}
```

`--table-background`, `--table-head-bg` and `--table-radius` are also declared but not used by any rule (tracked as PB-176).
