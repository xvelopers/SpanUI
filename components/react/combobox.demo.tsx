import * as React from "react"

import { Combobox } from "./combobox"

export default function Example() {
  return (
    <Combobox>
      <input
        type="text"
        autoComplete="off"
        role="combobox"
        aria-label="Framework"
        placeholder="Select a framework"
        name="framework"
      />
      <div role="listbox" aria-label="Frameworks" popover="auto">
        <div role="option">Next.js</div>
        <div role="option">SvelteKit</div>
        <div role="option">Nuxt</div>
        <div role="option">Remix</div>
        <div role="option">Astro</div>
        <div data-empty="" hidden>
          No results found.
        </div>
      </div>
    </Combobox>
  )
}
