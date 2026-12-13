import fs from "node:fs"
import { fileURLToPath } from "node:url"
import { build } from "esbuild"

import { vueModule } from "./exports.mjs"

// Resolve all imports from the isolated copies emitted by the generator.
export async function bundleFixture(fw, mode, app) {
  const single = mode === "standalone"
  const local = fileURLToPath(
    new URL(
      "./fixtures/" + (single ? "single-" : "") + fw + "/",
      import.meta.url
    )
  )
  const css = []
  const { outputFiles } = await build({
    stdin: { contents: app, resolveDir: local, loader: "tsx" },
    bundle: true,
    format: "iife",
    write: false,
    define: {
      "process.env.NODE_ENV": '"production"',
      __VUE_OPTIONS_API__: "true",
      __VUE_PROD_DEVTOOLS__: "false",
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false",
    },
    plugins: [
      {
        name: "vue",
        setup(b) {
          b.onLoad({ filter: /\.vue$/ }, (a) => {
            const m = vueModule(fs.readFileSync(a.path, "utf8"), a.path)
            css.push(...m.styles)
            return { loader: "ts", contents: m.script }
          })
        },
      },
    ],
  })

  return { script: outputFiles[0].text, css: css.join("\n") }
}
