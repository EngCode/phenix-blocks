---
title: "DOM Traversing"
status: unverified
source: https://phenix-projects.test/blog/design-docs/dom-traversing/
source_modified: 2025-01-07
---

# DOM Traversing

::: warning Unverified
Imported from the original docs post [DOM Traversing](https://phenix-projects.test/blog/design-docs/dom-traversing/) (last modified 2025-01-07). Check it against the current code before relying on it.
:::

Learn how to work around with Phenix Query DOM Traversing to move from one element to another related as siblings, parents, ancestors, etc.

## What is Phenix Query

-   **Phenix Query** is JavaScript Objects Query Creator with Prototypes functionality that lets you [traverse](https://phenixthemes.com/pds-docs/dom-traversing/) and [manipulate](https://phenixthemes.com/pds-docs/dom-manipulation/), [event handling](https://phenixthemes.com/pds-docs/dom-events/) HTML Elements and create interactive components like [slideshow](https://phenixthemes.com/pds-docs/carousel-slider/), [tabbing panels](https://phenixthemes.com/pds-docs/tabs-panels/), etc. kind of like [jQuery](https://jquery.com/) but with Typescript and Plain JS . (ES-Next)
-   **Phenix is an** Elements Selector you can use to select HTML elements with CSS Selectors or JS Object and play with it, and it will always return itself which is an object  of HTML Elements. (array)
-   **Phenix** has its collection of plugins and modules to create an amazing user interface, it almost has everything you will ever need to build a creative web app.
-   **Phenix JavaScript** can be used individually without the CSS/SASS files as a completely self-independent JavaScript Library.
-   **Phenix JavaScript** can be merged and work side by side with any other JavaScript framework like `vue, react, angular`, etc.

## Get Ancestor

with Phenix .ancestor(target) you can select the current element parent or any of its ancestor that matches your target selector, it will loop through the element ancestors tree and check for each item when it matches your target will return it, you can learn how to use in the example below.

```js
//====> Get The Direct Parent of Element <====//
Phenix(element).ancestor();

//====> Get The Ancestor starting with Parent Until it Matches the selector <====//
Phenix(element).ancestor('.target-name');
```

## Get Siblings

with Phenix .siblings(target) you can select the current element siblings that match your target selector, it will loop through the element siblings and check all of them for a matched element, and it returns an Array of HTML Elements, you can learn how to use it in the example below.

```js
//====> Get All Siblings of Element <====//
Phenix(element).siblings();

//====> Get All Siblings of Element that matches .target-name <====//
Phenix(element).siblings('.target-name');
```

## Get Next Siblings

with Phenix .next(target, all) you can select the current element, and the next siblings that match your target selector, it will loop through the element’s next siblings and check all of them for a matched element, and you can learn how to use it in the example below.

```js
//====> Get the Next Sibling of Element <====//
Phenix(element).next();

//====> Get All the Next Sibling of Element <====//
Phenix(element).next('all');

//====> Get the Next Sibling of Element that matches .target-name <====//
Phenix(element).next('.target-name');

//====> Get All the Next Sibling of Element that matches .target-name <====//
Phenix(element).next('.target-name', true);
```

## Get Previous Siblings

with Phenix .prev(target, all) you can select the current element siblings that match your target selector, it will loop through the element siblings and check all of them for a matched element, and it returns an Array of HTML Elements, you can learn how to use it in the example below.

```js
//====> Get the Previous Sibling of Element <====//
Phenix(element).prev();

//====> Get All the Previous Sibling of Element <====//
Phenix(element).prev('all');

//====> Get the Previous Sibling of Element that matches .target-name <====//
Phenix(element).prev('.target-name');

//====> Get All the Previous Sibling of Element that matches .target-name <====//
Phenix(element).prev('.target-name', true);
```

## Get Children’s

with Phenix .child(target) you can select the current element direct children that matches your target selector, it will loop through the element children’s and check all of them for a matched element, and it returns an Array of HTML Elements, you can learn how to use it in the example below.

```js
//====> Get the Direct Children's of Element <====//
Phenix(element).child();

//====> Get the Direct Children's of Element that matches .target-name <====//
Phenix(element).child('.target-name');
```
