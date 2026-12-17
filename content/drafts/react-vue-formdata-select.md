---
title: "Why FormData Misses Your Select in React and Vue"
description: "Read a native select with FormData in React 19 and Vue 3. Learn why a visible choice can submit null, an empty string or only the first selected value."
slug: react-vue-formdata-select
primary_query: "FormData select value React Vue"
---

# Why FormData misses your select in React and Vue

You choose **In progress** in a project form. The label changes, the dropdown closes, and the request sends `null`. Before adding another state variable, inspect the form in the browser.

`new FormData(form).get("status")` looks for a successful form control named `status`. It cannot infer a field name from the text above a dropdown, the component’s name or a variable in your application.

The quickest way to find the problem is to build the same small form in React or Vue and compare the visible choice with the value the browser collects.

## Pick the value your API expects

Give each option a display label and a stable value. A user can choose **In progress** while your application sends `active`. You can later translate the label without changing the value stored in the database.

Both examples below use SpanUI’s Native Select, which renders a browser `<select>` and includes its CSS. You can substitute a standard `<select>` in both examples if you only want to test the form behavior.

## React 19 with an uncontrolled select

Copy [Native Select for React](https://spanui.com/docs/components/react/native-select) into `src/spanui/components/native-select.tsx`. You can also add it from the project root.

```bash
npx spanui@latest add native-select -f react
```

Save the following in `src/App.tsx`. The browser manages the current selection. React only stores the value from the most recent submission.

```tsx
import { useState } from "react"
import { NativeSelect } from "./spanui/components/native-select"

export default function App() {
  const [submitted, setSubmitted] = useState("No submission yet")

  return (
    <form onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      setSubmitted(String(data.get("status")))
    }}>
      <label htmlFor="status">Project status</label>
      <NativeSelect id="status" name="status" defaultValue="planned">
        <option value="planned">Planned</option>
        <option value="active">In progress</option>
        <option value="done">Complete</option>
      </NativeSelect>
      <button type="submit">Check submission</button>
      <output>{submitted}</output>
    </form>
  )
}
```

Use `defaultValue` when the selection only matters at submit time. If the rest of the screen needs to react immediately, switch to a controlled value and update it from `onChange`. The [React select reference](https://react.dev/reference/react-dom/components/select) explains both patterns.

## Vue 3.5 with a live selection

Copy [Native Select for Vue](https://spanui.com/docs/components/vue/native-select) into `src/spanui/components/native-select.vue`, or run the Vue command.

```bash
npx spanui@latest add native-select -f vue
```

In `src/App.vue`, show both the current choice and the last submission. These two lines make it easy to tell a binding problem from a form problem.

```vue
<script setup lang="ts">
import { ref } from "vue"
import NativeSelect from "./spanui/components/native-select.vue"

const status = ref("planned")
const submitted = ref("No submission yet")

function submit(event: Event) {
  const form = event.currentTarget as HTMLFormElement
  submitted.value = String(new FormData(form).get("status"))
}
</script>

<template>
  <form @submit.prevent="submit">
    <label for="status">Project status</label>
    <NativeSelect id="status" name="status" v-model="status">
      <option value="planned">Planned</option>
      <option value="active">In progress</option>
      <option value="done">Complete</option>
    </NativeSelect>
    <p>Current choice is {{ status }}</p>
    <button type="submit">Check submission</button>
    <output>{{ submitted }}</output>
  </form>
</template>
```

Select **In progress** and submit. Both readouts show `active`. Now choose **Complete**. The first readout changes to `done`, while the submitted result stays at `active` until you submit again. [Vue’s form binding guide](https://vuejs.org/guide/essentials/forms.html) covers how `v-model` keeps the first readout up to date.

## Diagnose the result in your own form

Open the browser’s Elements panel and inspect the rendered control. Check which element carries the `name` attribute, especially when your component renders a styled button alongside a hidden input.

| What you see | First thing to check |
| --- | --- |
| `null` | Is the control named `status`, enabled and associated with this form? |
| An empty string | Does the selected placeholder have `value=""`? |
| `In progress` instead of `active` | Did the option omit its explicit `value`? |
| Only one of several selections | Use `data.getAll("status")` for repeated entries. |
| Two copies of the same value | Check whether a hidden input and a native select share the same name. |

One subtle failure happens when a submit handler disables the controls to show a loading state. Build the [FormData object](https://developer.mozilla.org/en-US/docs/Web/API/FormData/FormData) first. Disabled fields are omitted when the browser collects the values.

If the browser’s built-in option picker suits the job, Native Select keeps the form easy to inspect. For a custom menu, try [Select in React](https://spanui.com/docs/components/react/select) or [Select in Vue](https://spanui.com/docs/components/vue/select) and repeat the same submission check.
