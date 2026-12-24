---
title: "Files Upload"
verified: 2026-12-01
source: https://phenix-projects.test/blog/design-docs/files-upload/
---

# Files Upload

`.px-uploader` turns a file input into a form control that shows the chosen file names. In WordPress the plugin runs `Phenix('.px-uploader').uploader()` on every page, so the markup is all you need.

## Standard

```html live
<label class="px-uploader" data-placeholder="No file chosen" data-btn="Browse">
    <input type="file" name="cv" />
</label>
```

- The wrapper looks like a [form control](./form-controls) (same height, padding and border). The real input sits on top of it, invisible, so a click or a drop anywhere on the wrapper opens the file picker.
- `data-placeholder` is the text shown before a file is chosen; after that it is replaced by the file names, separated by commas.
- `data-btn` is the text of the button on the end side, which uses the primary colour.
- Add `multiple` to the input to allow several files.

## Advanced

```html live
<div class="px-uploader" data-uploader="advanced" data-placeholder="Drag and drop your file to upload">
    <input type="file" name="photo" />
</div>
```

After the input, the script adds a `<span>` with the placeholder and a `<ul class="files">` that lists the chosen files. With a single file, it also previews it:

- An image becomes the wrapper's background, and the wrapper gets `image-mode`.
- A video is added as a `<video controls>` element, and the wrapper gets `video-mode`.
- While a file is dragged over it, the wrapper has `highlight`.

::: warning Known issue
Phenix has no styles for the advanced uploader beyond hiding an empty file list. The `image-mode`, `video-mode` and `highlight` classes have no CSS, so the theme has to style the drop area. The script is marked untested in the source (`src/scripts/components/uploader.ts`).
:::

## JavaScript

```js
Phenix('.my-uploader').uploader({ type: 'advanced' });
```

`type` (`standard` or `advanced`) is used only when the element has no `data-uploader`. An element is set up once: it gets `px-done`, and later calls skip it.

## WordPress media uploader (admin)

The plugin's admin screens use a different uploader: a button with `.uploader-btn` next to a hidden `.uploader-input` opens the WordPress media library, and the chosen file's URL is written to the input (`PxWpUploader` in `src/scripts/integration/wordpress.ts`). It is used in Data Manager meta boxes and the loading screen settings, not on the front end.
