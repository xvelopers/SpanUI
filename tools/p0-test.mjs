import assert from "node:assert/strict"
import { chromium } from "playwright-core"
import { bundleFixture } from "./bundle-fixture.mjs"

// Exercise the files written by build.mjs, mixing a copied block with
// independently copied components as an application would.
async function bundle(fw, mode) {
  const react = fw === "react"
  const ext = react ? ".tsx" : ".vue"
  const single = mode === "standalone"
  const prefix = single ? "module-" : ""
  const app = `
 import {createForm} from "./${prefix}form-validation"
 import {useForm} from "./${prefix}use-form"
 import ${react ? "{Select}" : "Select"} from "./select${ext}"
 import ${react ? "{Combobox}" : "Combobox"} from "./combobox${ext}"
 import ${react ? "{Button}" : "Button"} from "./button${ext}"
 import Login from "../single-${fw}/block-login-01${ext}"
 import Dashboard from "../single-${fw}/block-dashboard-01${ext}"
 const el=document.querySelector("#root")
 const items=["Amsterdam","Berlin"].map(value=>({value,label:value}))
 const options={initialValues:{city:"Amsterdam"},onSubmit:v=>{window.sent=v.city}}
 const opts=window.opts
 window.events=[]
 document.addEventListener("item-select",e=>window.events.push(e.detail))
 import {mountFixture} from "../../test-apps/${react ? "react.jsx" : "vue.js"}"
 mountFixture({createForm,useForm,Select,Combobox,Button,Login,Dashboard,el,items,options,opts})
 `
  return bundleFixture(fw, mode, app)
}
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
const page = await browser.newPage()
const errors = []
page.on("pageerror", (error) => errors.push(error.message))
const settle = () =>
  page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
  )
const failures = []
function check(label, actual, expected) {
  try {
    assert.deepEqual(actual, expected)
  } catch {
    failures.push({ label, actual, expected })
  }
}
try {
  for (const fw of ["react", "vue"])
    for (const mode of ["standalone", "modular"]) {
      const { script, css } = await bundle(fw, mode)
      const label = fw + " " + mode + " "
      async function mount(names) {
        await page.evaluate((names) => window.mount(names), names)
        await settle()
      }
      async function load(name, opts = {}) {
        await page.goto("about:blank")
        await page.setContent("<style>" + css + '</style><div id="root"></div>')
        await page.evaluate((opts) => (window.opts = opts), opts)
        await page.addScriptTag({ content: script })
        await mount([name])
      }
      for (const api of ["createForm", "useForm"])
        for (const controlled of [false, true]) {
          await load("form", { api, controlled })
          async function sample(step, city) {
            await settle()
            const state = await page.evaluate(() => {
              const form = document.querySelector("form")
              const before = [
                document.querySelector(".ui-select").textContent.trim(),
                window.f.values.city,
                new FormData(form).get("city"),
              ]
              window.sent = null
              form.requestSubmit()
              return before
            })
            await settle()
            state.push(await page.evaluate(() => window.sent))
            check(
              label +
                api +
                (controlled ? " controlled " : " uncontrolled ") +
                step,
              state,
              Array(4).fill(city)
            )
          }
          const pick = async () => {
            await page.locator(".ui-select").click()
            await page.getByRole("option", { name: "Berlin" }).click()
          }
          await sample("initial", "Amsterdam")
          await pick()
          await sample("selection", "Berlin")
          await page.evaluate(() => window.f.setValue("city", "Amsterdam"))
          await sample("setValue", "Amsterdam")
          await pick()
          await page.evaluate(() => window.f.reset())
          await sample("reset", "Amsterdam")
          await pick()
          await page.evaluate(() => document.querySelector("form").reset())
          await sample("native reset", "Amsterdam")
        }
      const colors = () =>
        page
          .locator("#copy button")
          .evaluate((e) => [
            getComputedStyle(e).backgroundColor,
            getComputedStyle(e).color,
          ])
      await load("btn")
      const baseline = await colors()
      for (const order of [
        ["login", "btn"],
        ["btn", "login"],
        ["login", "second", "btn"],
        ["second", "login", "btn"],
      ]) {
        await load(order[0])
        for (let i = 2; i <= order.length; i++) await mount(order.slice(0, i))
        check(
          label + "button after " + order.join(", "),
          await colors(),
          baseline
        )
      }
      for (const kind of ["replace", "empty", "active"])
        for (const op of ["click", "keys", "filter"]) {
          await load("combo", { list: kind === "empty" ? [] : ["Apple"] })
          const input = page.locator("input")
          await input.click()
          if (kind === "active") await input.press("ArrowDown")
          await page.evaluate(
            (items) => window.set(items),
            op === "filter" ? ["Pear", "Plum"] : ["Pear"]
          )
          await settle()
          if (op === "click")
            await page.getByRole("option", { name: "Pear" }).click()
          else {
            if (op === "filter") {
              await input.fill("Pe")
              check(
                label + "filter " + kind,
                await page.getByRole("option").allTextContents(),
                ["Pear"]
              )
            } else {
              await input.press("ArrowDown")
              await input.press("ArrowUp")
            }
            await input.press("Enter")
          }
          check(
            label + "combobox " + kind + " " + op,
            [
              await input.inputValue(),
              await page.evaluate(() => window.events),
            ],
            ["Pear", ["Pear"]]
          )
        }
      console.log("Checked", fw, mode)
    }
} finally {
  await browser.close()
}
assert.deepEqual(errors, [])
if (failures.length) console.table(failures)
assert.equal(failures.length, 0, "P0 integration regressions")
