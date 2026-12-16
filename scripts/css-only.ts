import { readFile, writeFile } from "node:fs/promises"
import { transform } from "esbuild"

// Use the same control styles as the framework adapters without requiring
// component classes on the native HTML inside .span-ui.
const controls = {
  input:
    'input:not([type="hidden"], [type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="button"], [type="submit"], [type="reset"], [type="image"])',
  "native-select": "select",
  button:
    ':is(button, input[type="button"], input[type="submit"], input[type="reset"])',
}

export async function generateCssOnly() {
  const base = await readFile("components/css-only.css", "utf8")
  const rules = []
  for (const [component, selector] of Object.entries(controls)) {
    const source = await readFile(`components/styles/${component}.css`, "utf8")
    // Framework adapters set the default variant on behalf of the caller.
    const css = source
      .replaceAll(
        '.ui-button[data-variant="default"]',
        '.ui-button:is(:not([data-variant]), [data-variant="default"])'
      )
      .replaceAll(
        '[aria-invalid="true"]',
        ':is([aria-invalid="true"], :user-invalid)'
      )
      .replaceAll(".ui-" + component, "&")
    rules.push(`:where(.span-ui ${selector}) { ${css} }`)
  }
  // Flatten nesting before jsDelivr minifies the checked-in stylesheet.
  const sheet = await transform(
    `${base}\n@layer spanui { ${rules.join("\n")} }`,
    {
      loader: "css",
      supported: { nesting: false },
    }
  )
  await writeFile(
    "components/spanui.css",
    "/* Generated from css-only.css and shared controls by npm run generate. */\n" +
      sheet.code
  )
  const minified = await transform(sheet.code, { loader: "css", minify: true })
  await writeFile("public/spanui.min.css", minified.code)
}
