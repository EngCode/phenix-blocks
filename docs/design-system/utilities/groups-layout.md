---
title: "Groups Layout"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/groups-layout/
source_modified: 2025-01-10
---

# Groups Layout

Documentation and examples on how to group a series of elements together to build a panel of [buttons](/design-system/components/buttons) and [form controls](/design-system/forms/form-controls) on a single line or stack them in a vertical column.

## Overview

in this documentation we will use `.px-group` **opt-in** style class name and `.radius-{size}` to group a [form controls](/design-system/forms/form-controls) with each other attached like on panel or [buttons](/design-system/components/buttons) to create a tabs panel and extend with our modifiers classes and [CSS Variables](/design-system/) to make different style out of it

## Buttons Group

in the next example we will use `.px-group` to make the group of buttons stacked to each other.

    

```html
<!-- Buttons Group -->
<div class="px-group radius-md">
    <button class="btn fs-14 primary">Primary</button>
    <button class="btn fs-14 secondary">Secondary</button>
    <button class="btn fs-14 dark">Dark button</button>
    <button class="btn fs-14 info">Informative</button>
    <button class="btn fs-14 success">Success button</button>
</div>
<!-- // Buttons Group -->
```

## Vertical Stack

in the next example we will use `.px-group-v` to make the group layout a columns above each other.

    

   

```html
<!-- Buttons Group -->
<div class="px-group px-group-v radius-md mb-30 w-max-120">
    <button class="btn large fs-14 primary">Primary</button>
    <button class="btn large fs-14 secondary">Secondary</button>
    <button class="btn large fs-14 dark">Dark button</button>
    <button class="btn large fs-14 info">Informative</button>
    <button class="btn large fs-14 success">Success button</button>
</div>
<!-- // Buttons Group -->
```

## Form Controls

in the next example we will use `.px-group` and `.px-group-v` to make the group of controllers stacked to each other.

   

```html
<!-- Controllers Group -->
<div class="px-group radius-md mb-30">
    <!-- input -->
    <input type="text" placeholder="input controller example" class="form-control col-4">
    <!-- input -->
    <select class="form-control col-4">
        <option value="">-- Select Example --></option>
    </select>
    <!-- input -->
    <input type="number" placeholder="Numbers" class="form-control col-2">
    <!-- input -->
    <button class="btn info col-2">BooM</button>
</div>
<!-- // Controllers Group -->
```


## Classes

- `.px-group`: puts its children next to each other with no gap and rounds only the outer corners (use it with a `.radius-*` class).
- `.px-group-v`: with `.px-group`, stacks the children vertically.
