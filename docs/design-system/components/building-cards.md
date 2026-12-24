---
title: "Building Cards"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/building-cards/
source_modified: 2025-01-10
---

# Building Cards

Phenix has no card component class. Cards are built from utilities (background, radius, shadow, spacing, typography), so each card can look different without new CSS. `.card-example` in the examples is only a name; it has no CSS.

## Standard card

An image, a title, a short text and a link.

```html live
<div class="card-example bg-white bx-shadow-dp-1 radius-md mb-30 w-max-320">
    <img src="https://design.phenixthemes.com/phenix/img/patterns/blog-1.svg" alt="" class="fluid radius-md radius-top">
    <div class="pdx-25 pdy-15 fs-15">
        <h4 class="fs-17 weight-strong">Card title</h4>
        <p class="mb-10">Some example text that makes up the bulk of the card's content.</p>
        <a href="#" class="display-block tx-align-end">Learn more</a>
    </div>
</div>
```

`.radius-md` with `.radius-top` rounds only the top corners of the image, so it fits the card. Use `.radius-bottom` when the image is at the bottom.

```html live
<div class="card-example bg-white bx-shadow-dp-1 radius-md mb-30 w-max-320">
    <div class="pdx-25 pdy-15 fs-15">
        <h4 class="fs-17 weight-strong">Card title</h4>
        <p class="mb-10">Some example text that makes up the bulk of the card's content.</p>
        <a href="#" class="btn primary small radius-sm">Go somewhere</a>
    </div>
    <img src="https://design.phenixthemes.com/phenix/img/patterns/blog-1.svg" alt="" class="fluid radius-md radius-bottom">
</div>
```

## Card with a header

```html live
<div class="card-example bg-white fs-15 mb-30 radius-md border-1 border-solid border-alpha-10">
    <h4 class="fs-16 weight-strong pdy-10 pdx-25 bg-alpha-05 divider-b mb-0 radius-md radius-top">Card title</h4>
    <div class="pdx-25 pdy-15">
        <p class="mb-10">Some example text that makes up the bulk of the card's content.</p>
        <div class="flexbox align-end-x align-center-y">
            <a href="#" class="pd-5 me-10 fs-14">Learn more</a>
            <a href="#" class="btn primary tiny radius-sm">Go somewhere</a>
        </div>
    </div>
</div>
```

For a coloured card, swap `bg-white` for a theme background (`bg-primary color-white`) and use a `dark` or `light` button.

## Horizontal card

The image and the text sit side by side from the medium breakpoint (768px) and stack on smaller screens.

```html live
<div class="card-example bg-white bx-shadow-dp-1 radius-md overflow-hidden mb-30 w-max-480">
    <div class="flexbox">
        <img src="https://design.phenixthemes.com/phenix/img/patterns/blog-1.svg" alt="" class="col-12 col-md-4">
        <div class="col-12 col-md-8 pdx-25 pdy-15 fs-15">
            <h4 class="fs-17 weight-strong">Card title</h4>
            <p class="mb-0">Some example text that makes up the bulk of the card's content.</p>
        </div>
    </div>
</div>
```

`overflow-hidden` on the card clips the image to the card's rounded corners.

Related: [Buttons](/design-system/components/buttons), [Borders](/design-system/utilities/borders), [Typography](/design-system/content/typography).
