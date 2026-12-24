---
title: "Build Your First Page"
verified: 2026-12-24
---

# Build Your First Page

Two ways to make a page with Phenix Blocks: start from a ready-made one, or build a section yourself. Try both; it takes a few minutes. [Install the plugin](./installation) first.

## Start from a ready-made page

1. Go to **Pages → Add New Page**. The **Choose a pattern** window opens.
2. Choose **Home Page**, **About Page**, **Services Page** or **Contact Page**.
3. Click any text to change it. To change a picture, select it and set its **Source**.
4. Click **Publish**.

![The four Phenix pages in the Choose a pattern window, under General Pages](/images/getting-started/choose-pattern.webp)

The other pages in that window come from your theme. If the window doesn't open, use the **+** button at the top left, then **Patterns → General Pages**. Single sections (hero, features, pricing, FAQ) are there too: see [Patterns](/editor/patterns).

To fill a new, empty site with all four pages, a blog and sample services, use **Design System → Data Manager → Import/Export → Install Demo Content**. It also changes the site's front page, so don't use it on a live site.

## Build a section yourself

A Phenix section is a set of blocks inside each other:

```
Container          keeps the content centered
└─ Grid Row        puts columns side by side
   └─ Grid Column  one column
      ├─ Text Element
      └─ Button
```

You will make two columns that stand side by side on a computer and stack on a phone. Start with an empty page: close the pattern window if it opens.

1. **Container.** Click the empty line under the title, type `/container` and choose **Container**. In the sidebar, set **Container Size** to **LG**.
2. **Grid Row.** Click the line *inside* the Container, type `/grid row` and choose **Grid Row**.
3. **Grid Column.** Click the line inside the Grid Row, type `/grid column` and choose **Grid Column**.
4. **Its width.** In the sidebar, under **Styling · Per Screen**:
   - on the **Mobile** tab, set the first **Column Size** to `12` (the whole row);
   - on the **Tablet** tab, set **Column Size** to `6` (half the row). It applies to larger screens too.
5. **A heading.** Click the line inside the column, type `/text` and choose **Text Element**. In the sidebar, set **Text Type** to **Headline**, then write your heading.
6. **A button.** Press Enter, type `/button` and choose **Button** (not **Buttons**, which is WordPress's own block).
7. **The second column.** Click **Grid Column** in the path at the bottom of the editor. In the block's toolbar, open **⋮** and choose **Duplicate**. Change the text of the copy.
8. Click **Publish** and open the page. Make the window narrow to see the columns stack.

![Two columns in the editor, with the path at the bottom and the column's options in the sidebar](/images/getting-started/two-columns.webp)

::: tip A block landed under the section, not inside it?
The **+** button at the top left adds a block *after* the selected one. To add a block inside another, click the empty line inside it, or the **+** in its corner. You can also drag blocks into place in the **Document Overview** list (top left).
:::

## Why 12 and 6?

A row is 12 parts wide, so a column of 6 takes half and a column of 4 takes a third. A size set for one screen also applies to every larger one, until you set another. That is how all Phenix options work per screen: see [Responsive](/design-system/getting-started/responsive) and [Columns](/design-system/grid/columns).

## Next

- [Which block do I need?](/blocks/#which-block-do-i-need)
- [Padding and margin](/editor/block-options/spacing-options) and [colors and backgrounds](/editor/block-options/style-options)
- [Fonts and icons](./general-settings#design-fonts)
- [Header, footer and templates](./theme-customizing)
