import { strToU8, unzipSync, zipSync } from "fflate"
import { isAdapter, frameworks, type Framework } from "@spanui/frameworks"
import { components } from "@spanui/navigation"
import {
  fontAsset,
  fontPath,
  themeCSS,
  themeFonts,
  type Preset,
} from "./create-theme"
import { appFile, buttonExample, themeSetup } from "./theme-setup"

async function asset(path: string) {
  const response = await fetch(path)
  if (
    !response.ok ||
    response.headers.get("content-type")?.includes("text/html")
  )
    throw Error("Unavailable: " + path)
  return new Uint8Array(await response.arrayBuffer())
}

export async function download(
  p: Preset,
  framework: Framework,
  url: string,
  includeLayouts = true
) {
  const withLayouts = includeLayouts && isAdapter(framework)
  const [library, icons, license, layouts] = await Promise.all([
    asset("/standalone/create-" + framework + ".zip"),
    asset("/standalone/create-" + p.icons.toLowerCase() + ".zip"),
    asset("/license.txt"),
    withLayouts
      ? asset("/standalone/create-" + framework + "-layouts.zip")
      : null,
  ])
  const files: Record<string, Uint8Array> = {
    ...unzipSync(library),
    ...unzipSync(icons),
    ...(layouts ? unzipSync(layouts) : {}),
  }
  const fontUrl = (font: Preset["font"]) =>
    "fonts/" + fontAsset(font) + ".woff2"
  await Promise.all(
    themeFonts(p).map(async (font, index) => {
      const name = fontAsset(font)
      const licenseName = index ? name + "-license.txt" : "LICENSE.txt"
      files[fontUrl(font)] = await asset(fontPath(font))
      files["fonts/" + licenseName] = await asset(
        "/standalone/" + name + "-license.txt"
      )
    })
  )
  files["theme.css"] = strToU8(themeCSS(p, ":root", fontUrl))
  for (const [path, data] of Object.entries(files)) {
    files["spanui/" + path] = data
    delete files[path]
  }
  files["LICENSE.md"] = license
  files["preset.json"] = strToU8(
    JSON.stringify({ framework, ...p, url }, null, 2)
  )
  if (framework === "html") {
    files["index.html"] = strToU8(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>SpanUI components</title><link href="./spanui/theme.css" rel="stylesheet">
<style>body{margin:2rem}ul{columns:14rem;line-height:2}a{color:inherit}</style></head>
<body><h1>SpanUI components</h1><ul>${components.map(({ name, title }) => '<li><a href="spanui/components/' + name + '.html">' + title + "</a></li>").join("")}</ul></body></html>`)
  }
  const { entry, code } = themeSetup[framework]
  const instructions = withLayouts
    ? `Copy spanui/ into src/ and keep components/, layouts/, icons.ts, icons/, fonts/ (if present) and theme.css together. Add this line at the top of ${entry}.

    import "./spanui/theme.css"

Try this in ${appFile(framework)}.

${
  framework === "react"
    ? `    import { Grid } from "./spanui/layouts/grid"
    import { Button } from "./spanui/components/button"

    export default function App() {
      return <Grid columns={2} responsive><Button>Save</Button><Button>Cancel</Button></Grid>
    }`
    : `    <script setup lang="ts">
    import Grid from "./spanui/layouts/grid.vue"
    import Button from "./spanui/components/button.vue"
    </script>

    <template>
      <Grid :columns="2" responsive><Button>Save</Button><Button>Cancel</Button></Grid>
    </template>`
}

New CLI installs use these folders by default. If you have spanui.json, check its destination before adding files.`
    : framework === "html"
      ? `Open index.html to browse all components offline. Each example links to theme.css. Keep each script directly after its markup.

For an existing page, put the spanui/ folder beside the HTML file. Add this line inside the head.

    ${code}`
      : `Copy spanui/ into src/ in your ${frameworks[framework].label} ${frameworks[framework].version} project. Add this line at the top of ${entry}.

    ${code}

Keep existing local edits when copying files. Try the button in ${appFile(framework)}.

${buttonExample(framework).replace(/^/gm, "    ")}`
  files["README.md"] = strToU8(`# SpanUI for ${frameworks[framework].label}

${instructions}

The icons folder contains the ${p.icons} SVGs from the dashboard. Use them wherever you need an icon. Built-in control glyphs stay with their components.

[Edit this preset](${url})
`)
  const zip = zipSync(files)
  const link = document.createElement("a")
  link.href = URL.createObjectURL(
    new Blob([new Uint8Array(zip)], { type: "application/zip" })
  )
  link.download = "spanui-" + framework + ".zip"
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
