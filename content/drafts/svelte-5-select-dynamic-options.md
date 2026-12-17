---
title: "Svelte 5 Select With Dynamic Options and bind:value"
description: "Build a Svelte 5 select that keeps a valid choice when a filter changes the options, clears unavailable items and submits the right value."
slug: svelte-5-select-dynamic-options
primary_query: "Svelte 5 select dynamic options"
---

# How to keep a Svelte 5 select in sync with dynamic options

A shopper chooses **Peach** and turns on **In stock only**. Peach disappears from the menu. What should the form submit?

A Svelte 5 select with dynamic options needs a rule for that moment. In this example, a choice survives if it is still available. If the filter removes it, the field returns to its placeholder and the shopper must choose again. We never silently substitute the first item in the list.

## Start with a value that survives filtering

Keep a short ID in `$state` and display the label from the options list. The label might change when you translate the page. The ID can stay the same. In Svelte, [`bind:value`](https://svelte.dev/docs/svelte/bind) lets a child update its parent when the user makes a choice.

This example uses SpanUI’s [Svelte Select](https://spanui.com/docs/components/svelte/select), which exposes a [bindable](https://svelte.dev/docs/svelte/$bindable) string value. Copy the file to `src/spanui/components/select.svelte` in a Svelte 5.20+ project.

## Build the fruit picker

Save the following as `src/App.svelte`. The fruit list stays in one place. A derived array determines which items appear, and the change handler decides whether to keep the current selection.

```svelte
<script lang="ts">
  import Select from "./spanui/components/select.svelte"

  const fruit = [
    { value: "apple", label: "Apple", available: true },
    { value: "peach", label: "Peach", available: false },
    { value: "plum", label: "Plum", available: true }
  ]

  let inStock = $state(false)
  let choice = $state("peach")
  let receipt = $state("")

  const items = $derived([
    { value: "", label: "Choose fruit" },
    ...fruit.filter(item => !inStock || item.available)
  ])

  function changeFilter(checked: boolean) {
    inStock = checked
    if (!items.some(item => item.value === choice)) {
      choice = ""
    }
    receipt = ""
  }

  function submit(event: SubmitEvent) {
    event.preventDefault()
    const form = event.currentTarget as HTMLFormElement
    receipt = String(new FormData(form).get("fruit"))
  }
</script>

<form onsubmit={submit}>
  <label>
    <input type="checkbox" checked={inStock}
      onchange={event => changeFilter(event.currentTarget.checked)} />
    In stock only
  </label>
  <Select label="Fruit" name="fruit" {items} bind:value={choice} />
  <button type="submit" disabled={!choice}>Check selection</button>
  <output>{receipt ? "Last submitted " + receipt : "No submission yet"}</output>
</form>
```

The placeholder has an empty value. That gives the component an explicit option for the cleared state. The submit button checks the same value, so the interface and the form agree.

## Test both branches of the filter

1. Start with **Peach** selected. Choose **Check selection** and look for `peach` in the output.
2. Turn on **In stock only**. The control should say **Choose fruit**. The submit button should be disabled.
3. Pick **Plum**. Turn the filter off and on again. Plum should remain selected both times.
4. Submit again. The result should be `plum`, even though its position in the menu changed.

The last step catches a subtle mistake. If you store the position of an option, removing Peach shifts Plum into a different position. Keeping `"plum"` in state avoids that dependency.

## What if options come from a server?

Run the same membership check when you accept the new list. If the user changes filters quickly, an earlier response can arrive after a later one. Cancel the previous request or ignore responses for an outdated filter before replacing the list.

Keep temporary loading and a genuinely empty result separate. Clearing a still-valid choice every time a refresh starts makes the user repeat work. Wait for the replacement list before deciding the old value is gone.

For a simpler picker that uses the operating system’s menu, see [Svelte Native Select](https://spanui.com/docs/components/svelte/native-select). The same rule for keeping or clearing a choice applies there too.
