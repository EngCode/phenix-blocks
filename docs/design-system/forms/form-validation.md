---
title: "Form Validation"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/form-validation/
source_modified: 2025-01-10
---

# Form Validation

Phenix builds on the browser's own validation (`required`, `type="email"`, `pattern`, `min`/`max`, `minlength`/`maxlength`). It adds the status colours of [form controls](/design-system/forms/form-controls) and, with `.validation()`, error messages written under the fields.

## Status classes

`.error`, `.success` and `.warning` colour a `.form-control` (and a `.control-icon` wrapper); write the message yourself:

```html live
<input type="text" class="form-control error" name="name" placeholder="Your name">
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

`data-message` on a field replaces the message for all its problems. `data-pos="before"` puts the message before the field. Inside a `.control-icon` wrapper the message goes before or after the wrapper. Messages are written as text.

The `defaults` option replaces the default messages for a whole form: `validation({defaults: {valueMissing: '…', typeMismatch: '…', tooLong: '…', tooShort: '…'}})`. `data-message` on a field still wins.

```html live title="Press Send with an empty field"
<form id="contact" class="px-form-validation" novalidate>
    <input type="email" name="email" placeholder="Your email" class="form-control" required data-message="We need your email to reply.">
    <button type="submit" class="btn primary">Send</button>
</form>
```

`novalidate` keeps the browser from showing its own message first, and the button needs `type="submit"`: without it, Phenix makes it a plain button and nothing is sent.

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

`pattern` is a `RegExp` (as above) or a string (`'^[0-9]+$'`).

## Browser validation API

For custom checks, use the browser's constraint validation API: `input.validity`, `input.checkValidity()`, `input.reportValidity()` and `input.setCustomValidity('message')`. See [MDN: Client-side form validation](https://developer.mozilla.org/en-US/docs/Learn/Forms/Form_validation).

