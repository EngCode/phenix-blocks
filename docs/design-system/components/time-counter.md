---
title: "Time Counter"
verified: 2026-11-30
source: https://phenix-projects.test/blog/design-docs/time-counter/
source_modified: 2025-01-10
---

# Time Counter

`.timer()` counts down to a date and time, for offers and events. It writes the days, hours, minutes and seconds into the element every second and shows a message when the time is up. The timer has no CSS of its own: style it with utilities.

```html
<div class="px-timer" data-date="2027-10-15" data-time="18:00" data-message="The event has started."></div>
```

```js
Phenix('.px-timer').timer();
```

In WordPress the plugin already runs `Phenix('.px-timer').timer()` on every page, so `.px-timer` elements need no extra code.

## Markup

The timer looks for elements with the classes `.days`, `.hours`, `.minutes` and `.seconds` inside it, and adds the missing ones (`<span data-label="…" class="…">00</span>`, appended in the order seconds, minutes, hours, days). Write them yourself to control the order and the labels:

```html
<div class="px-timer flexbox align-center-x" data-date="2027-10-15" data-time="18:00">
    <span class="days pd-10 tx-align-center" data-label="days">00</span>
    <span class="hours pd-10 tx-align-center" data-label="hours">00</span>
    <span class="minutes pd-10 tx-align-center" data-label="minutes">00</span>
    <span class="seconds pd-10 tx-align-center" data-label="seconds">00</span>
</div>
```

When the time is up, the element's content is replaced with `<p class="timer-message reset-block">` holding the message, and the element gets the `px-timer-ended` class.

## Date and time

- `data-date`: `YYYY-MM-DD`. `DD-MM-YYYY` also works (it is reversed into `YYYY-MM-DD`). `MM-DD-YYYY` and dates with `/` are **not** understood and give an invalid date.
- `data-time`: `hh:mm` or `hh:mm:ss`, 24-hour, in the visitor's local time zone. Default `00:00`.

## Events

The element fires `timerStart` (200ms after the timer starts) and `timerEnd` (when the time is up).

```js
Phenix('.px-timer').on('timerEnd', event => {
    console.log('Time is up');
});
```

## Options

Each option can be set in the `timer()` call or as an attribute; the attribute wins.

| Option | Attribute | Default | Description |
|---|---|---|---|
| `date` | `data-date` | | the target date, see above |
| `time` | `data-time` | `00:00` | the target time |
| `message` | `data-message` | `Time is up.` | shown when the time is up |
| `lazyloading` | `data-lazy` | off | start only when the element is within 100px of the viewport |

::: warning Not implemented
The old docs described a `stopwatch` type (`data-type="stopwatch"` counting down a duration such as `00:01:50`). The code reads `type` but never uses it: every timer counts down to `data-date` + `data-time`, and without a date it shows invalid numbers.

Tracked as PB-157.
:::
