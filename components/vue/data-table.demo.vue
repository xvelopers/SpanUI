<script setup lang="ts">
import { ChevronDownIcon } from "./icons"
import DataTable from "./data-table.vue"
import Button from "./button.vue"
import Checkbox from "./checkbox.vue"
import Input from "./input.vue"
import Label from "./label.vue"
import Table from "./table.vue"

import { ref, onMounted, onUnmounted } from "vue"
function mount(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const dialog = root.querySelector("dialog")!
  root.querySelectorAll<HTMLInputElement>("[data-column]").forEach((box) =>
    box.addEventListener(
      "change",
      () => {
        root
          .querySelectorAll<HTMLElement>(
            "tr > :nth-child(" + box.dataset.column + ")"
          )
          .forEach((cell) => (cell.hidden = !box.checked))
      },
      { signal }
    )
  )
  root.querySelectorAll<HTMLButtonElement>("[data-payment]").forEach((b) =>
    b.addEventListener(
      "click",
      () => {
        dialog.querySelector("p")!.textContent = Array.from(
          b.closest("tr")!.cells
        )
          .slice(1, 4)
          .map((c) => c.textContent)
          .join(" · ")
        dialog.showModal()
      },
      { signal }
    )
  )
  dialog
    .querySelector("button")!
    .addEventListener("click", () => dialog.close(), { signal })
  return () => controller.abort()
}
const host = ref<HTMLDivElement>()
let dispose: (() => void) | undefined
onMounted(() => {
  dispose = mount(host.value!)
})
onUnmounted(() => dispose?.())
</script>
<template>
  <div
    style="
      width: 100%;
      min-width: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
      gap: 12px;
      font-size: 14px;
      line-height: 20px;
    "
    ref="host"
  >
    <DataTable
      data-selection-summary=""
      class="payments-demo"
      style="max-width: 574px; gap: 16px"
    >
      <header>
        <Input
          aria-label="Filter emails"
          type="search"
          placeholder="Filter emails..."
        />
        <details>
          <summary
            style="
              font: inherit;
              font-weight: 500;
              display: inline-flex;
              align-items: center;
              justify-content: center;
              gap: 6px;
              border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
              border-radius: 8px;
              color: inherit;
              background: var(--background, light-dark(white, #0a0a0a));
              padding: 0 10px;
              height: 32px;
              cursor: pointer;
              box-sizing: border-box;
            "
          >
            Columns
            <ChevronDownIcon />
          </summary>
          <div>
            <Label>
              <Checkbox data-column="2" checked />
              Status
            </Label>
            <Label>
              <Checkbox data-column="3" checked />
              Email
            </Label>
            <Label>
              <Checkbox data-column="4" checked />
              Amount
            </Label>
          </div>
        </details>
      </header>
      <Table>
        <table>
          <thead>
            <tr>
              <th><Checkbox aria-label="Select page" /></th>
              <th>Status</th>
              <th>
                <Button variant="ghost" size="sm" type="button">Email</Button>
              </th>
              <th>Amount</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><Checkbox aria-label="Select ken99" /></td>
              <td>Success</td>
              <td>ken99@example.com</td>
              <td>$316.00</td>
              <td>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  type="button"
                  data-payment="ken99"
                  aria-label="Actions for ken99"
                >
                  ···
                </Button>
              </td>
            </tr>
            <tr>
              <td><Checkbox aria-label="Select abe45" /></td>
              <td>Success</td>
              <td>abe45@example.com</td>
              <td>$242.00</td>
              <td>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  type="button"
                  data-payment="abe45"
                  aria-label="Actions for abe45"
                >
                  ···
                </Button>
              </td>
            </tr>
            <tr>
              <td><Checkbox aria-label="Select monserrat44" /></td>
              <td>Processing</td>
              <td>monserrat44@example.com</td>
              <td>$837.00</td>
              <td>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  type="button"
                  data-payment="monserrat44"
                  aria-label="Actions for monserrat44"
                >
                  ···
                </Button>
              </td>
            </tr>
            <tr>
              <td><Checkbox aria-label="Select silas22" /></td>
              <td>Success</td>
              <td>silas22@example.com</td>
              <td>$874.00</td>
              <td>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  type="button"
                  data-payment="silas22"
                  aria-label="Actions for silas22"
                >
                  ···
                </Button>
              </td>
            </tr>
            <tr>
              <td><Checkbox aria-label="Select carmella" /></td>
              <td>Failed</td>
              <td>carmella@example.com</td>
              <td>$721.00</td>
              <td>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  type="button"
                  data-payment="carmella"
                  aria-label="Actions for carmella"
                >
                  ···
                </Button>
              </td>
            </tr>
          </tbody>
        </table>
      </Table>
      <footer>
        <output />
        <Button variant="outline" size="sm" type="button" data-prev="">
          Previous
        </Button>
        <Button variant="outline" size="sm" type="button" data-next="">
          Next
        </Button>
      </footer>
      <dialog>
        <p />
        <Button variant="ghost" size="sm" type="button">Close</Button>
      </dialog>
    </DataTable>
  </div>
</template>

<style>
.payments-demo header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.payments-demo input[type="search"] {
  width: min(384px, 100%);
}
.payments-demo details {
  position: relative;
}
.payments-demo summary {
  list-style: none;
}
.payments-demo details div,
.payments-demo dialog {
  background: var(--card, light-dark(white, #171717));
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: 10px;
  padding: 12px;
  box-shadow: 0 4px 12px #0001;
}
.payments-demo details div {
  position: absolute;
  z-index: 1;
  inset-inline-end: 0;
  top: calc(100% + 4px);
  display: grid;
  min-width: 8rem;
  padding: 4px;
}
.payments-demo details label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border-radius: 6px;
  cursor: pointer;
}
.payments-demo details label:hover {
  background: var(--accent, light-dark(#f5f5f5, #262626));
}
.payments-demo tr {
  height: 41px;
}
.payments-demo tr > :first-child {
  width: 16px;
}
.payments-demo tr > :nth-child(2) {
  width: 102px;
}
.payments-demo tr > :nth-child(4) {
  text-align: end;
  font-weight: 500;
}
.payments-demo tr > :last-child {
  width: 32px;
}
.payments-demo td button {
  height: 24px;
  padding: 0;
}
.payments-demo output {
  font-size: 14px;
}
</style>
