---
title: "Time Counter"
verified: 2026-12-02
source: https://phenix-projects.test/blog/design-docs/time-counter/
source_modified: 2025-01-10
---

# Time Counter

`.timer()` counts down to a date and time, for offers and events, or counts up as a [stopwatch](#stopwatch). It writes the days, hours, minutes and seconds into the element every second and shows a message when the time is up. The timer has no CSS of its own: style it with utilities.

```html live
<div class="px-timer flexbox" data-date="2030-01-01" data-time="18:00" data-message="The event has started.">
    <span class="days pd-10 fs-24 weight-bold" data-label="days">00</span>
    <span class="hours pd-10 fs-24 weight-bold" data-label="hours">00</span>
    <span class="minutes pd-10 fs-24 weight-bold" data-label="minutes">00</span>
    <span class="seconds pd-10 fs-24 weight-bold" data-label="seconds">00</span>
</div>
```

```js
Phenix('.px-timer').timer();
```

In WordPress the plugin already runs `Phenix('.px-timer').timer()` on every page, so `.px-timer` elements need no extra code.

## Markup

The timer looks for elements with the classes `.days`, `.hours`, `.minutes` and `.seconds` inside it, and adds the missing ones (`<span data-label="…" class="…">00</span>`, appended in the order seconds, minutes, hours, days). Write them yourself to control the order and the labels:

```html live
<div class="px-timer flexbox align-center-x" data-date="2030-01-01" data-time="18:00">
    <span class="days pd-10 tx-align-center" data-label="days">00</span>
    <span class="hours pd-10 tx-align-center" data-label="hours">00</span>
    <span class="minutes pd-10 tx-align-center" data-label="minutes">00</span>
    <span class="seconds pd-10 tx-align-center" data-label="seconds">00</span>
</div>
```

When the time is up, the element's content is replaced with `<p class="timer-message reset-block">` holding the message, and the element gets the `px-timer-ended` class.

## Date and time

- `data-date`: `YYYY-MM-DD`. `DD-MM-YYYY` also works, and `MM-DD-YYYY` when the day is over 12 (`12-25-2027`); a date like `03-04-2027` is read as 3 April. Any separator works (`2027/10/15`).
- `data-time`: `hh:mm` or `hh:mm:ss`, 24-hour, in the visitor's local time zone (`9:5` is read as `09:05`). Default `00:00`.

## Stopwatch

With `data-type="stopwatch"` the timer counts **up** from zero, once a second, until it reaches `data-time`, then shows the message like a countdown does. No date is needed.

```html live
<div class="px-timer flexbox" data-type="stopwatch" data-time="01:30" data-message="Time is up.">
    <span class="minutes pd-10 fs-24 weight-bold" data-label="minutes">00</span>
    <span class="seconds pd-10 fs-24 weight-bold" data-label="seconds">00</span>
</div>
```

- The format of `data-time` picks the units shown: `hh:mm:ss` shows hours, minutes and seconds; `mm:ss` minutes and seconds; `ss` seconds only. The largest unit shown keeps counting past 59 (`ss` with 90 shows 90).
- Missing `.hours` / `.minutes` / `.seconds` elements are added for the units shown.
- With a time of zero (or no `data-time`), it counts up without stopping.

The stopwatch was dropped from the code in v1.3.0 (commit `5b29e5d2`) and is back in 2.0.0-alpha.2.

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
| `type` | `data-type` | `countdown` | `countdown` or `stopwatch` |
| `date` | `data-date` | | the target date, see above |
| `time` | `data-time` | `00:00` | countdown: the time of day on `date`; stopwatch: the time to count up to |
| `message` | `data-message` | `Time is up.` | shown when the time is up |
| `lazyloading` | `data-lazy` | off | start only when the element is within 100px of the viewport |
