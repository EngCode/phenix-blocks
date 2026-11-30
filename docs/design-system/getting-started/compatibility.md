---
title: "Compatibility"
status: unverified
source: https://phenix-projects.test/blog/design-docs/compatibility/
source_modified: 2025-01-06
---

# Compatibility

::: warning Unverified
Imported from the original docs post [Compatibility](https://phenix-projects.test/blog/design-docs/compatibility/) (last modified 2025-01-06). Check it against the current code before relying on it.
:::

Learn about the browsers and devices, from modern to old, that are supported by Phenix CSS properties and JavaScript Behavior

## Overview

Phenix supports the latest, stable releases of all major browsers and platforms. Alternative browsers that use the latest version of WebKit, Blink, or Gecko, whether directly or via the platform’s web view API, are not explicitly supported. However, Phenix should (in most cases) display and function correctly in these browsers. More specific support information is provided below.

## Desktop Browsers

in the next table you can know the supported desktop Windows, Mac, and Linux browsers versions up to the newer versions of those browsers, also you can know the current usage statistics of all web browsers from here

<table class="has-fixed-layout"><tbody><tr><td><img loading="lazy" decoding="async" width="32" height="32" class="wp-image-1301" style="width: 32px;" src="https://phenix-projects.test/wp-content/uploads/2025/01/Explorer.svg" alt="Explorer"> <strong>Edge v84+</strong></td><td><img loading="lazy" decoding="async" width="32" height="33" class="wp-image-1302" style="width: 32px;" src="https://phenix-projects.test/wp-content/uploads/2025/01/Firefox.svg" alt="Firefox"> <strong>Firefox v63+</strong></td><td><img loading="lazy" decoding="async" width="32" height="32" class="wp-image-1303" style="width: 32px;" src="https://phenix-projects.test/wp-content/uploads/2025/01/Google-Chrome.svg" alt="Google Chrome"> <strong>Chrome v84+</strong></td><td><img loading="lazy" decoding="async" width="32" height="32" class="wp-image-1305" style="width: 32px;" src="https://phenix-projects.test/wp-content/uploads/2025/01/Safari.svg" alt="Safari"> <strong>Safari v12+</strong></td><td><img loading="lazy" decoding="async" width="32" height="32" class="wp-image-1304" style="width: 32px;" src="https://phenix-projects.test/wp-content/uploads/2025/01/Opera.svg" alt="Opera"> <strong>Opera v73+</strong></td></tr></tbody></table>

## Mobile Browsers

in the next table you can know the supported Smart Devices Android, and IOS browsers versions up to the newer versions of those browsers, you can know the current usage statistics of all web browsers from here

<table class="has-fixed-layout"><tbody><tr><td><img loading="lazy" decoding="async" width="32" height="32" class="wp-image-1307" style="width: 32px;" src="https://phenix-projects.test/wp-content/uploads/2025/01/android-webview-png.avif" alt="Android Webview"> <strong>Android v6+</strong></td><td><img loading="lazy" decoding="async" width="32" height="33" class="wp-image-1302" style="width: 32px;" src="https://phenix-projects.test/wp-content/uploads/2025/01/Firefox.svg" alt="Firefox"> <strong>Firefox v63+</strong></td><td><img loading="lazy" decoding="async" width="32" height="32" class="wp-image-1303" style="width: 32px;" src="https://phenix-projects.test/wp-content/uploads/2025/01/Google-Chrome.svg" alt="Google Chrome"> <strong>Chrome v84+</strong></td><td><img loading="lazy" decoding="async" width="32" height="32" class="wp-image-1305" style="width: 32px;" src="https://phenix-projects.test/wp-content/uploads/2025/01/Safari.svg" alt="Safari"> <strong>Safari v12+</strong></td><td><img loading="lazy" decoding="async" width="32" height="32" class="wp-image-1304" style="width: 32px;" src="https://phenix-projects.test/wp-content/uploads/2025/01/Opera.svg" alt="Opera"> <strong>Opera v64+</strong></td></tr></tbody></table>

## Typescript/JavaScript

the source code of phenix JavaScript plugins and modules writing with Typescript and compiled as ES2015+ Common JavaScript which means it may contain some features that don’t work on any browser that doesn’t support ES2015. You can change that in the source code phenix/src/scripts/tsconfig.json then you can compile phenix modules for older versions.

```js
[
    "last 5 major versions",
    "not dead",
    "Safari >= 12",
    "iOS >= 12",
    "Chrome >= 60",
    "Firefox >= 60",
    ">= 0.5%"
]
```
