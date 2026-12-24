import { readFile, writeFile, copyFile } from "node:fs/promises"
import { strToU8, zipSync } from "fflate"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import {
  CreditCard,
  Coffee,
  ShoppingBag,
  Plane,
  Music,
  ArrowUpRight,
  Wallet,
  Plus,
} from "lucide-react"
import {
  IconCreditCard,
  IconCoffee,
  IconShoppingBag,
  IconPlane,
  IconMusic,
  IconArrowUpRight,
  IconWallet,
  IconPlus,
} from "@tabler/icons-react"
import { componentIds } from "../components/catalog.ts"
import { layoutIds, splitFile, projectSuffix } from "../components/layouts.ts"
import {
  frameworkIds,
  frameworks,
  isAdapter,
} from "../components/frameworks.ts"
import { fonts, fontAsset } from "../src/lib/themes/tokens.ts"

// Fetch one archive on demand instead of making a request per component.
export async function publishCreate(dir) {
  for (const id of frameworkIds) {
    const files = {}
    if (isAdapter(id))
      files["icons.ts"] = await readFile(dir + "/" + id + "-icons.ts")
    for (const name of componentIds) {
      const suffix = isAdapter(id) ? projectSuffix(name) : ".txt"
      const code = await readFile(dir + "/" + id + "-" + name + suffix, "utf8")
      const source =
        id === "html"
          ? `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name} · SpanUI</title><link rel="stylesheet" href="../theme.css"></head>
<body>
${code}
</body></html>`
          : code
      files["components/" + name + "." + frameworks[id].extension] =
        strToU8(source)
    }
    await writeFile(dir + "/create-" + id + ".zip", zipSync(files))
    if (isAdapter(id)) {
      const extras = {}
      for (const slug of layoutIds) {
        const source = await readFile(
          dir + "/" + id + "-" + slug + "-modular.txt",
          "utf8"
        )
        extras[splitFile(slug) + "." + frameworks[id].extension] =
          strToU8(source)
      }
      await writeFile(dir + "/create-" + id + "-layouts.zip", zipSync(extras))
    }
  }
  for (const name of fonts.map(fontAsset).filter(Boolean)) {
    const from = "../node_modules/@fontsource-variable/" + name
    await copyFile(
      from + "/files/" + name + "-latin-wght-normal.woff2",
      dir + "/" + name + "-latin-wght-normal.woff2"
    )
    await copyFile(from + "/LICENSE", dir + "/" + name + "-license.txt")
  }
  const sets = {
    lucide: [
      CreditCard,
      Coffee,
      ShoppingBag,
      Plane,
      Music,
      ArrowUpRight,
      Wallet,
      Plus,
    ],
    tabler: [
      IconCreditCard,
      IconCoffee,
      IconShoppingBag,
      IconPlane,
      IconMusic,
      IconArrowUpRight,
      IconWallet,
      IconPlus,
    ],
  }
  const names = [
    "credit-card",
    "coffee",
    "shopping-bag",
    "plane",
    "music",
    "arrow-up-right",
    "wallet",
    "plus",
  ]
  for (const [name, icons] of Object.entries(sets)) {
    const files = {
      "icons/LICENSE.txt": await readFile("icons/" + name + "-LICENSE"),
    }
    icons.forEach((Icon, i) => {
      files["icons/" + names[i] + ".svg"] = strToU8(
        renderToStaticMarkup(createElement(Icon, { size: 24 }))
      )
    })
    await writeFile(dir + "/create-" + name + ".zip", zipSync(files))
  }
}
