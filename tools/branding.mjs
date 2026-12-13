import assert from "node:assert/strict"

const upstreamName = /shadcn/i
const creditLink = '<a href="https://ui.shadcn.com/">shadcn/ui</a>'

// Require the attribution in the Introduction and keep it out of UI branding.
export function checkBranding(text, path) {
  if (path === "/docs") {
    const credit = text.match(/<p id="credits">([\s\S]*?)<\/p>/)?.[1]
    assert.ok(credit?.includes(creditLink), "Missing shadcn/ui credit")
    assert.ok(credit.includes('<a href="/license.txt">MIT license</a>'))
    text = text.replace(credit, credit.replace(creditLink, ""))
  } else if (
    path.startsWith("/assets/") &&
    path.endsWith(".js") &&
    text.includes("/license.txt") &&
    text.includes("credits")
  ) {
    // The hydrated guide bundle contains the same link as separate strings.
    text = text.replace("https://ui.shadcn.com/", "").replace("shadcn/ui", "")
  }
  assert.ok(!upstreamName.test(text), path + " contains upstream branding")
}
