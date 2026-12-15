import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { strFromU8, unzipSync } from "fflate"
import { build } from "esbuild"
import { compile } from "svelte/compiler"
import { chromium } from "playwright-core"
import { nativeIds, frameworks } from "../components/frameworks.ts"
import { componentIds } from "../components/catalog.ts"
import { fileURLToPath } from "node:url"

// Exercise public bindings with a parent that replaces its options and model.
// The AOT build has already compiled the exact Angular files in the archives.
const root = new URL("../public/standalone/", import.meta.url)
const read = (file) => readFile(new URL(file, root))
async function checkArchives(fw) {
  const sources = new Map()
  const ext = "." + frameworks[fw].extension
  for (const id of componentIds) {
    const key = fw + "-" + id
    const code = strFromU8(await read(key + ".txt"))
    const demo = unzipSync(await read(key + "-demo.zip"))
    const file = id + ext
    assert.equal(strFromU8(demo[file]), code)
    assert.equal(
      strFromU8(demo[id + ".demo" + ext]),
      strFromU8(await read(key + "-demo.txt"))
    )
    const fixture = new URL(
      "./fixtures/native/" + fw + "/" + file,
      import.meta.url
    )
    assert.equal(await readFile(fixture, "utf8"), code)
    sources.set(file, code)
  }
  return sources
}
const svelte = `<script>
  import Select from "./select.svelte"
  import Button from "./button.svelte"
  import Dialog from "./dialog.svelte"
  import Input from "./input.svelte"
  let value = $state("one")
  let open = $state(false)
  let items = $state([{value:"one",label:"One"},{value:"two",label:"Two"}])
  function replace() {
    items = [{value:"new",label:"New option"},{value:"two",label:"Second"}]
    value = "new"
  }
</script>
<Select bind:value {items} label="Choices" />
<output>{value}</output>
<Button onclick={replace}>Replace options</Button>
<Input type="text" bind:value />
<Dialog bind:open trigger="Show"><button onclick={() => open = false}>Close panel</button></Dialog>
<output>{open ? "open":"closed"}</output>`

// Use real input signals, output subscriptions and projected nodes. Import the
// compiler for Angular's partially compiled platform modules in this test only.
const angular = `import "@angular/compiler"
import { createComponent, provideZonelessChangeDetection } from "@angular/core"
import { createApplication } from "@angular/platform-browser"
import { Button } from "./compiled/button.js"
import { Select } from "./compiled/select.js"
import { Dialog } from "./compiled/dialog.js"
import { Input } from "./compiled/input.js"

const app = await createApplication({providers:[provideZonelessChangeDetection()]})
function mount(component, content) {
  const ref = createComponent(component, {environmentInjector:app.injector,projectableNodes:content?[[content]]:[]})
  app.attachView(ref.hostView)
  document.body.append(ref.location.nativeElement)
  return ref
}
const select=mount(Select)
const status=document.createElement("output")
document.body.append(status)
const button=mount(Button,document.createTextNode("Replace options"))
const input=mount(Input)
input.setInput("type","text")
function update(value){
  status.textContent=value
  select.setInput("value",value)
  input.setInput("value",value)
}
select.setInput("items",[{value:"one",label:"One"},{value:"two",label:"Two"}])
select.setInput("label","Choices")
update("one")
select.instance.value.subscribe(update)
input.instance.value.subscribe(update)
button.location.nativeElement.addEventListener("click",()=>{
  select.setInput("items",[{value:"new",label:"New option"},{value:"two",label:"Second"}])
  update("new")
})
const close=document.createElement("button")
close.textContent="Close panel"
const dialog=mount(Dialog, close)
const state=document.createElement("output")
document.body.append(state)
dialog.setInput("trigger","Show")
dialog.instance.open.subscribe(open=>state.textContent=open?"open":"closed")
close.onclick=()=>{dialog.setInput("open",false);state.textContent="closed"}
app.tick()`

async function consumer(fw, sources) {
  const sfc = fw === "svelte"
  const contents = sfc
    ? 'import { mount } from "svelte"; import App from "./parent.svelte"; mount(App,{target:document.body})'
    : angular
  const { outputFiles } = await build({
    stdin: {
      contents,
      resolveDir: fileURLToPath(new URL("./fixtures/native/", import.meta.url)),
    },
    platform: "browser",
    bundle: true,
    format: "esm",
    write: false,
    plugins: [
      {
        name: "consumer",
        setup(builder) {
          builder.onResolve({ filter: /\.svelte$/ }, (args) => ({
            path: args.path.slice(2),
            namespace: "svelte",
          }))
          builder.onLoad({ filter: /.*/, namespace: "svelte" }, (args) => {
            const code =
              args.path === "parent.svelte" ? svelte : sources.get(args.path)
            const { js } = compile(code, {
              filename: args.path,
              generate: "client",
              css: "injected",
            })
            return { contents: js.code, resolveDir: process.cwd() }
          })
        },
      },
    ],
  })
  return outputFiles[0].text
}

const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
try {
  for (const fw of nativeIds) {
    const code = await consumer(fw, await checkArchives(fw))
    const page = await browser.newPage({ reducedMotion: "reduce" })
    const errors = []
    page.on("pageerror", (error) => {
      errors.push(error.message)
      console.error(error.message)
    })
    page.setDefaultTimeout(5000)
    await page.addScriptTag({ type: "module", content: code })
    const select = page.getByRole("combobox", { name: "Choices" })
    await select.getByText("One", { exact: true }).waitFor()
    await select.click()
    await page.getByRole("option", { name: "Two" }).click()
    await page.locator("output").filter({ hasText: /^two$/ }).waitFor()
    await page.waitForFunction(
      () => document.querySelector('input[type="text"]')?.value === "two"
    )
    await page.getByRole("button", { name: "Replace options" }).click()
    await select.getByText("New option", { exact: true }).waitFor()
    await select.click()
    await page.getByRole("option", { name: "Second" }).click()
    await select.getByText("Second", { exact: true }).waitFor()
    await page.waitForFunction(
      () => document.querySelector('input[type="text"]')?.value === "two"
    )
    await page.getByRole("textbox").fill("new")
    await select.getByText("New option", { exact: true }).waitFor()
    await page.getByRole("button", { name: "Show" }).click()
    await page
      .locator("output")
      .filter({ hasText: /^open$/ })
      .waitFor()
    await page.getByRole("button", { name: "Close panel" }).click()
    await page.getByRole("dialog").waitFor({ state: "hidden" })
    await page
      .locator("output")
      .filter({ hasText: /^closed$/ })
      .waitFor()
    assert.deepEqual(errors, [])
    await page.close()
    console.log(
      "PASS",
      fw,
      componentIds.length,
      "demo ZIPs, bindings, dynamic options, projection and dialog state"
    )
  }
} finally {
  await browser.close()
}
