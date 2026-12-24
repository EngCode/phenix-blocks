---
title: "Patterns"
verified: 2026-12-18
---

# Patterns

Phenix Blocks adds ready-made sections and pages built from Phenix blocks. They work with any theme, and their colours come from the theme's palette (`primary`, `primary-dark`, `secondary` and the rest; see [Theme customizing](/getting-started/theme-customizing)).

## Where to find them

- **Pages:** when you add a new page, the **Choose a pattern** window lists Home Page, About Page, Services Page and Contact Page. They are also in the inserter under **Patterns → General Pages**.
- **Sections:** in the inserter under **Patterns → Sections** and **Patterns → Phenix**.

The page patterns are lists of these sections, so each section of a page can be moved, changed or removed on its own.

**Demo content:** Data Manager → Import/Export → **Install Demo Content** builds a demo site from these pages, with a Services post type and sample posts; see [Data Manager](./data-manager/#import-export).

## Sections

Each one below is the real pattern. Try it at the three screen sizes, or copy its blocks and paste them into the editor.

### Hero: Text and Image

A heading, text, two buttons and an image.

```html live example=pattern-hero-split title="Hero: Text and Image" view=desktop
```

### Features: Six Cards

A section head and six icon cards.

```html live example=pattern-features-grid title="Features: Six Cards" view=desktop
```

### About: Image and Checklist

An image beside a heading, text, a checklist and a button.

```html live example=pattern-about-split title="About: Image and Checklist" view=desktop
```

### Stats: Four Numbers

Four counters that count up when they scroll into view.

```html live example=pattern-stats title="Stats: Four Numbers" view=desktop animate
```

### Services: Three Cards

Three service cards with an icon and a button.

```html live example=pattern-services-cards title="Services: Three Cards" view=desktop
```

### Process: Four Steps

Four numbered steps.

```html live example=pattern-process-steps title="Process: Four Steps" view=desktop
```

### Pricing: Three Plans

Three plans, the middle one highlighted.

```html live example=pattern-pricing title="Pricing: Three Plans" view=desktop
```

### Testimonials: Three Quotes

Three quotes with names and avatars.

```html live example=pattern-testimonials title="Testimonials: Three Quotes" view=desktop
```

### Team: Four Members

Four people with a photo, name and role.

```html live example=pattern-team-grid title="Team: Four Members" view=desktop
```

### FAQ: Accordion

Questions that open on click.

```html live example=pattern-faq title="FAQ: Accordion" view=desktop
```

### Call to Action: Band

A gradient band with a heading, text and a button.

```html live example=pattern-cta-band title="Call to Action: Band" view=desktop
```

### Posts: Latest Three

The three latest posts: a Posts Query with a Card.

```html live example=pattern-latest-posts title="Posts: Latest Three" view=desktop
```

### Contact: Three Cards

Email, phone and address.

```html live example=pattern-contact-info title="Contact: Three Cards" view=desktop
```

### Page Head: Title and Breadcrumb

The title of the page being viewed and a breadcrumb.

```html live example=pattern-page-head title="Page Head: Title and Breadcrumb" view=desktop
```

## Notes

- **Text** is in English. Replace it with your own after you insert a pattern. On a site in another language, a pattern uses that language only if the plugin has a translation for its text.
- **Links** in the buttons point to `/about/`, `/services/` and `/contact/` on your site. Change them after you insert the pattern.
- **Images** (the hero, about and avatar pictures) are illustrations shipped with the plugin in `assets/img/patterns/`. Replace them with your own pictures from the block's Source setting.
- **Full width:** each section is a Phenix Container that sets its own width. The block has the `alignfull` class in the editor only, so in a block theme put the page patterns in a template whose post content has the **default** layout (not constrained).

## For developers

The patterns are registered in `inc/pds-patterns.php` with the slugs `pds-blocks/<name>`. Their markup is generated from block trees in `scripts/patterns/` by `npm run patterns`; see the [Blocks](https://github.com/EngCode/phenix-blocks/wiki/Blocks#patterns) wiki page.
