import assert from "node:assert/strict"
import { chromium, firefox, webkit } from "playwright-core"

import { bundleFixture } from "./bundle-fixture.mjs"

const target = process.env.BROWSER || "chrome"
const browser =
  target === "chrome"
    ? await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" })
    : await { firefox, webkit }[target].launch()
console.log(target, browser.version())
const page = await browser.newPage()
page.setDefaultTimeout(3000)
const errors = []
page.on("pageerror", (e) => errors.push(e.message))
const entry = (fw) =>
  `
import {collections} from "../../test-apps/collections.js"
const el=document.querySelector("main")
const initial={names:["Alpha","Beta"],disabled:[]}
window.selected=[]
document.addEventListener("item-select",e=>window.selected.push([e.target.id,e.detail]))
` +
  (fw === "react"
    ? `
import * as React from "react"
import {createRoot} from "react-dom/client"
import {Tabs} from "./tabs"
import {Command} from "./command"
function App(){
 const [state,set]=React.useState(initial)
 window.update=set
 return collections(React.createElement, Tabs, Command, state)
}
createRoot(el).render(<App/>)
`
    : `
import {createApp,h,ref} from "vue"
import Tabs from "./tabs.vue"
import Command from "./command.vue"
const state=ref(initial)
window.update=s=>state.value=s
const render=(type,props,children)=>h(type,props,typeof type==="string"?children:()=>children)
createApp({render:()=>collections(render,Tabs,Command,state.value)}).mount(el)
`)

async function update(names, disabled = [], nested = false) {
  await page.evaluate((state) => window.update(state), {
    names,
    disabled,
    nested,
  })
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
  )
}
const tab = (name) => page.getByRole("tab", { name, exact: true })
const field = page.locator("#commands > input")
const selected = () => page.evaluate(() => window.selected)
async function checkTabs() {
  await tab("Beta").click()
  await update(["Gamma", "Alpha", "Beta"])
  await tab("Gamma").click()
  assert.equal(
    await tab("Gamma").getAttribute("aria-selected"),
    "true",
    "new tab not selected"
  )
  await tab("Gamma").focus()
  await update(["Beta", "Alpha", "Gamma"])
  assert.ok(
    await tab("Gamma").evaluate((node) => node === document.activeElement),
    "reordered tab lost focus"
  )
  assert.equal(await tab("Gamma").getAttribute("aria-selected"), "true")
  await update(["Gamma", "Beta", "Alpha"])
  assert.ok(
    await tab("Gamma").evaluate((node) => node === document.activeElement),
    "promoted tab lost focus"
  )
  await update(["Beta", "Gamma", "Alpha"], ["Beta"])
  await tab("Gamma").press("ArrowLeft")
  assert.equal(await page.locator(":focus").innerText(), "Alpha")
  await update(["Beta", "Gamma"], ["Beta"])
  assert.equal(
    await page.locator(":focus").innerText(),
    "Gamma",
    "removed focus must move to an enabled tab"
  )
  await update(["Beta", "Gamma"], ["Gamma"])
  assert.equal(await tab("Beta").getAttribute("aria-selected"), "true")
  await field.focus()
  await update(["Gamma"])
  assert.ok(await field.evaluate((node) => node === document.activeElement))
  await update(["Beta", "Gamma"], ["Beta", "Gamma"])
  assert.equal(await page.getByRole("tabpanel").count(), 0)
  await update(["Alpha", "Beta"], [], true)
  // React installs the nested instance in a passive effect after commit.
  await page.locator("#inner-tabs [aria-selected=true]").waitFor()
  await tab("One").press("End")
  assert.equal(await tab("Two").getAttribute("aria-selected"), "true")
  assert.equal(await tab("Alpha").getAttribute("aria-selected"), "true")
  assert.equal(await page.locator("#tabs > [role=tabpanel]:visible").count(), 1)
  await tab("Alpha").press("End")
  assert.equal(await tab("Beta").getAttribute("aria-selected"), "true")
  const ids = await page
    .locator("#tabs [id]")
    .evaluateAll((nodes) => nodes.map((n) => n.id))
  assert.equal(new Set(ids).size, ids.length)
  assert.ok(
    await page
      .locator("[role=tab]")
      .evaluateAll((tabs) =>
        tabs.every(
          (t) =>
            document
              .getElementById(t.getAttribute("aria-controls"))
              ?.getAttribute("aria-labelledby") === t.id
        )
      )
  )
}
async function checkCommand() {
  await field.fill("pe")
  await update(["Apple", "Pear", "Peach"], ["Peach"])
  await field.press("Enter")
  assert.deepEqual(
    await selected(),
    [["commands", "Pear"]],
    "new option missing from filtered selection"
  )
  await field.fill("")
  await update(["Pear", "Apple", "Peach"], ["Apple"])
  await field.press("ArrowDown")
  await field.press("Enter")
  assert.equal((await selected()).at(-1)[1], "Peach")
  await update(["Apple", "Pear"], ["Apple"])
  await field.press("Enter")
  assert.equal((await selected()).at(-1)[1], "Pear")
  await update([])
  assert.equal(await field.getAttribute("aria-activedescendant"), null)
  await field.press("Enter")
  assert.equal((await selected()).length, 3)
  await update(["Alpha", "Beta"], ["Alpha"], true)
  await page
    .locator("#commands > [role=listbox] > [role=group] span")
    .last()
    .click()
  assert.equal((await selected()).length, 4, "duplicate or missing click")
  await page.locator("#inner-commands input[aria-activedescendant]").waitFor()
  await page.locator("#inner-commands input").press("ArrowDown")
  await page.locator("#inner-commands input").press("Enter")
  assert.deepEqual((await selected()).slice(3), [
    ["commands", "Beta"],
    ["inner-commands", "Second"],
  ])
  await field.fill("Second")
  assert.equal(await field.getAttribute("aria-activedescendant"), null)
  assert.equal(
    await page.locator("#inner-commands [role=option]:visible").count(),
    2
  )
}
try {
  for (const fw of ["react", "vue"])
    for (const mode of ["standalone", "modular"]) {
      const { script, css } = await bundleFixture(fw, mode, entry(fw))
      for (const test of [checkTabs, checkCommand]) {
        const label = [fw, mode, test.name].join(" ")
        await page.goto("about:blank")
        await page.setContent("<style>" + css + "</style><main></main>")
        await page.addScriptTag({ content: script })
        await page.locator("#tabs [aria-selected=true]").waitFor()
        try {
          await test()
          console.log("PASS", label)
        } catch (e) {
          errors.push([label, e.stack.slice(0, 350)])
        }
      }
    }
} finally {
  await browser.close()
}
assert.deepEqual(errors, [])
