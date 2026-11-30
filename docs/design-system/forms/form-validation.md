---
title: "Form Validation"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/form-validation/
source_modified: 2025-01-10
---

# Form Validation

Phenix builds on the browser's own validation (`required`, `type="email"`, `pattern`, `min`/`max`, `minlength`/`maxlength`). It adds the status colours of [form controls](/design-system/forms/form-controls) and, with `.validation()`, error messages written under the fields.

## Status classes

`.error`, `.success` and `.warning` colour a `.form-control` (and a `.control-icon` wrapper); write the message yourself:

```html
<input type="text" class="form-control error" name="name">
<p class="fs-12 color-danger mt-5">Please enter your name.</p>
```

To colour the fields by the browser's state instead, add `.was-validated` to the form (usually after the first submit): valid controls turn green and invalid ones red. Remove the class to reset the look, for example after an AJAX submit.

```js
const form = document.querySelector('#contact');
form.addEventListener('submit', () => form.classList.add('was-validated'));
```

## `validation()`

```js
Phenix('#contact').validation();
```

In WordPress the plugin already runs it on every Contact Form 7 form (`.wpcf7-form`) and on any element with `.px-form-validation`.

- **On a `<form>`:** nothing is checked until the form is submitted. Then each `input` (except checkboxes, radios and buttons), `textarea`, `select` and `.required` element is checked. A field with a problem gets `.error`, a `<div class="px-validation color-danger">` with the message after it, and the submit is stopped. While the user edits a field it is checked again and the message is removed once it is valid.
- **On a single control:** it is checked at once and again on every change.

### Messages

The checks run in this order, with these built-in messages (in Arabic on RTL pages):

| Problem | Message |
|---|---|
| a `.required` checkbox not checked | Must check to continue |
| `required` and empty | This field is required! |
| wrong type, bad input or `pattern` mismatch | Please correct your value. (email: Please enter a valid E-Mail!) |
| email without a `name@domain.tld` shape | Please enter a valid e-mail! |
| too long or above `max` | You have exceeded the maximum number. |
| too short, below `min` or off `step` | Your value is less than the minimum. |

`data-message` on a field replaces the message for all its problems. `data-pos="before"` is meant to put the message before the field.

```html
<form id="contact" class="px-form-validation">
    <input type="email" name="email" class="form-control" required data-message="We need your email to reply.">
    <button class="btn primary">Send</button>
</form>
```

### Patterns

`patterns` adds a regular expression check to named fields, run as the user types. A match gives the field `.success`; a mismatch shows the message.

```js
Phenix('#signup').validation({
    patterns: [
        {name: 'username', pattern: /^[a-z0-9_-]{3,16}$/, message: '3–16 letters, numbers, - or _'},
        {name: 'phone',    pattern: /^\+?[0-9 ]{7,15}$/,  message: 'Please enter a phone number'},
    ],
});
```

`pattern` must be a `RegExp` (as above), not a string.

## Browser validation API

For custom checks, use the browser's constraint validation API: `input.validity`, `input.checkValidity()`, `input.reportValidity()` and `input.setCustomValidity('message')`. See [MDN: Client-side form validation](https://developer.mozilla.org/en-US/docs/Learn/Forms/Form_validation).

::: warning Known issues
- The `defaults` option (custom default messages) has no effect; use `data-message` on the fields.
- `data-pos="before"` doesn't move the message: it is always written after the field.
- Inside a `.control-icon` wrapper the message is written inside the wrapper, right after the input.
- Each submit adds another set of input listeners to the fields.

Tracked as PB-157.
:::
