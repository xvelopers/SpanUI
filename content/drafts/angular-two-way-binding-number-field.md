---
title: "Angular Two-Way Binding With Signals and a Number Field"
description: "Build a seat picker with an Angular model input, a writable signal and a computed total. Test keyboard controls, reset behavior and quantity limits."
slug: angular-two-way-binding-number-field
primary_query: "Angular two-way binding signals"
---

# Angular two-way binding with signals and a number field

A seat picker has a small but revealing test. Increase the quantity with the **+** button, then reset it from outside the component. Do the number in the field and the price underneath both go back to their starting values?

Angular two-way binding with signals can handle both directions. The parent owns a writable signal called `seats`. The child exposes a model called `value`. Bind them with `[(value)]="seats"` and derive the displayed price from the same signal.

## Build a seat picker for a team plan

This example uses an Angular 20+ standalone app and SpanUI’s [Angular Number Field](https://spanui.com/docs/components/angular/number-field). Copy the component into `src/spanui/components/number-field.ts`. Keep the existing app bootstrap and put the following code in `src/app/app.ts`. If your bootstrap imports a different root class, preserve that class name.

```ts
import { Component, computed, signal } from "@angular/core"
import { NumberField } from "../spanui/components/number-field"

@Component({
  selector: "app-root",
  standalone: true,
  imports: [NumberField],
  template: `<section aria-labelledby="plan">
    <h2 id="plan">Team plan</h2>
    <p>$12 per seat each month</p>
    <span-number-field
      name="seats"
      [min]="1"
      [max]="12"
      [step]="1"
      [(value)]="seats"
    >Seats</span-number-field>
    <p>Monthly total <output>{{ total() }}</output></p>
    <button type="button" (click)="seats.set(3)">Reset to 3</button>
  </section>`
})
export class App {
  readonly seats = signal(3)
  readonly total = computed(() => "$" + this.seats() * 12)
}
```

Start at three seats. The monthly total should be **$36**. Click **Increase** once to see four seats and **$48**. Reset the quantity and watch both values return to their starting point.

## Why the binding uses seats without parentheses

The two expressions in the template do different jobs.

| Expression | What Angular needs |
| --- | --- |
| `[(value)]="seats"` | A writable target the number field can update |
| `{{ total() }}` | The current text to display |
| `(click)="seats.set(3)"` | A parent action that changes the quantity |

Calling `seats()` returns the current number. That is useful when calculating a price, but a number cannot receive the next update. Angular’s [two-way binding guide](https://angular.dev/guide/templates/two-way-binding) shows how a component model communicates with its parent.

Open the copied Number Field and look for `model<number>`. That declaration is what allows the component to publish changes through `valueChange`. A read-only input alone would let you pass the starting quantity down without giving the child a matching way to update it.

## Why calculate the total instead of storing it?

If you store the total separately, every path that changes the quantity has to remember to update the total too. That includes keyboard input, both step buttons and the parent’s reset button. A [computed signal](https://angular.dev/guide/signals) expresses the relationship once.

For a real checkout, treat this number as a preview. The server should calculate the amount from the current plan and reject quantities outside the allowed range. Keep the server’s validation message near the field so a user can correct a rejected quantity.

## Test the cases a mouse misses

With focus in the number field, press **End** to go to twelve seats. The total should read **$144** and Increase should be disabled. Press **Home** for one seat and **$12**. Now type `6`, press Enter, and check for **$72**. Finally, use the reset button and confirm the field itself shows `3` again.

The final step checks the reverse direction of the binding. A working plus button only proves that a change can leave the child. Resetting from the parent proves the change can travel back.

If the user picks from a few named plans, try [Angular Select](https://spanui.com/docs/components/angular/select). Keep the selected plan ID in its own signal and derive the displayed total from the plan and the seat count.
