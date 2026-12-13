import { avatar, button, col, demo, hint, row, surface } from "./shared.mjs"

const copy = '<button type="button" data-copy="">Copy</button>'
const lines = (...rows) => rows.map((s) => "<span>" + s + "</span>").join("")
const example = lines("const value = 42", "console.log(value)")
const long = lines(
  ...Array.from({ length: 12 }, (_, i) => "const item" + (i + 1) + " = " + i)
)
const block = (
  content = example,
  caption = "",
  attrs = "",
  pre = "",
  code = ""
) =>
  '<CodeBlock style="max-width:26rem;position:relative" ' +
  attrs +
  ">" +
  (caption ? "<figcaption>" + caption + "</figcaption>" : "") +
  "<pre " +
  pre +
  "><code " +
  code +
  ">" +
  content +
  "</code></pre></CodeBlock>"
const more = (scroll) =>
  demo(
    block(
      long,
      "config.ts" + button("Show more"),
      "",
      'style="max-height:80px;overflow-y:' + (scroll ? "auto" : "hidden") + '"'
    ),
    'const btn=root.querySelector("button")!,pre=root.querySelector("pre")!;btn.addEventListener("click",()=>{const open=pre.style.maxHeight==="80px";pre.style.maxHeight=open?"none":"80px";btn.textContent=open?"Show less":"Show more"},{signal})',
    410
  )
const tabs = (labels, values) =>
  demo(
    block(
      lines(values[0]),
      row(
        ...labels.map((t, i) => button(t, 'aria-pressed="' + (i === 0) + '"'))
      ) + copy
    ),
    "const snippets=" +
      JSON.stringify(values) +
      ';const tabs=root.querySelectorAll("button[aria-pressed]");tabs.forEach((tab,i)=>{tab.addEventListener("click",()=>{tabs.forEach(other=>other.setAttribute("aria-pressed",String(other===tab)));root.querySelector("code")!.textContent=snippets[i]},{signal})})'
  )
const syntax = lines(
  '<b style="color:light-dark(#7e22ce,#d8b4fe)">const</b> greeting = <i style="color:light-dark(#047857,#6ee7b7)">"Hello"</i>',
  "console.log(greeting)"
)
export default {
  "code-block": {
    basic: block(lines("npm run dev")),
    header: block(example, "index.ts"),
    actions: block(example, "example.js" + copy),
    "floating-actions": block().replace(
      "</CodeBlock>",
      '<div style="position:absolute;right:4px;top:4px">' +
        copy +
        "</div></CodeBlock>"
    ),
    "line-numbers": block(example, "", 'data-numbered=""'),
    "start-line": block(
      example,
      "",
      'data-numbered=""',
      "",
      'style="counter-reset:line 19"'
    ),
    wrap: block(
      lines(
        'const message = "Long lines wrap inside the code block so that the reader can see the full string."'
      ),
      "",
      "",
      'style="white-space:pre-wrap;overflow-wrap:anywhere"'
    ),
    "highlighted-lines": block(
      lines("const a = 1", "const b = 2", "console.log(a + b)").replace(
        "<span>const b",
        '<span style="background:' + surface + '">const b'
      ),
      "sum.ts",
      'data-numbered=""'
    ),
    diff: block(
      '<span data-remove="">- const debug = true</span><span data-add="">+ const debug = false</span>',
      "config.ts"
    ),
    height: block(long, "", 'data-numbered=""', 'style="max-height:110px"'),
    "show-more": more(false),
    "show-more-scroll": more(true),
    size: block(example, "", "", 'style="font-size:16px;line-height:28px"'),
    destructive: block(
      lines("Error: Missing configuration", "  at readConfig (config.ts:7)"),
      "Build failed",
      "",
      'style="color:light-dark(#b91c1c,#fca5a5)"'
    ),
    trace:
      '<details open style="width:min(100%,26rem)"><summary>Ran build</summary>' +
      block(lines("$ npm run build", "Compiled successfully.")) +
      "</details>",
    tabs: tabs(
      ["npm", "pnpm", "yarn"],
      ["npm run dev", "pnpm dev", "yarn dev"]
    ),
    chat: col(
      row(avatar("AI"), "Try running this command."),
      block(lines("npm run test"), "Terminal" + copy)
    ),
    typeset: col(
      "<strong>Print a value</strong>",
      "Log a variable to the console.",
      block(),
      hint("The console displays 42.")
    ),
    highlighting: block(syntax, "greeting.js" + copy),
    languages: tabs(
      ["JavaScript", "Python", "Ruby"],
      ['console.log("Hello")', 'print("Hello")', 'puts "Hello"']
    ),
    ansi: block(
      lines(
        '<b style="color:light-dark(#15803d,#86efac)">✓</b> Build passed',
        '<b style="color:light-dark(#a16207,#fde047)">!</b> 1 warning'
      ),
      "Terminal"
    ),
    streaming: demo(
      block(lines("npm run build"), "Terminal" + button("Run")),
      'const btn=root.querySelector("button")!;btn.addEventListener("click",()=>{const code=root.querySelector("code")!;code.textContent="$ npm run build";btn.disabled=true;const steps=["Compiling…","Checking types…","Build complete."];const timer=setInterval(()=>{const line=document.createElement("span");line.textContent=steps.shift()!;code.append(line);if(!steps.length){clearInterval(timer);btn.disabled=false}},600);signal.addEventListener("abort",()=>clearInterval(timer))},{signal})'
    ),
    markdown: block(
      lines(
        "# Getting started",
        "",
        "Run **npm install** to install packages.",
        "- Start the server",
        "- Open the preview"
      ),
      "README.md" + copy
    ),
  },
}
