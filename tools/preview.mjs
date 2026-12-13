// Keep the preview environment identical without injecting demo styles into downloads.
export function previewHead(id, { layout = "", css = "" } = {}) {
  return `<style>
@font-face { font-family: Geist; font-weight: 100 900; src: url(geist-latin-wght-normal.woff2) format("woff2"); }
html.dark { color-scheme: dark; background: #0a0a0a; }
${["attachment", "message-scroller"].includes(id) ? "html, html.dark { background: light-dark(#f8f8f8, #101010); }" : ""}
body { margin: 0; color: light-dark(black, #fafafa); font: 1rem/1.5 Geist, system-ui, sans-serif; }
#app { min-height: 100dvh; display: grid; grid-template-columns: minmax(0,1fr); place-items: center; padding: 1rem; box-sizing: border-box; }
${layout}
${css}
</style>
<script>
const scheme = matchMedia("(prefers-color-scheme: dark)")
const applyTheme = () => document.documentElement.classList.toggle("dark", scheme.matches || location.search === "?dark")
applyTheme()
scheme.addEventListener("change", applyTheme)
</script>`
}
