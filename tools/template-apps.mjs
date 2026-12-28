import { mkdir, readFile, writeFile } from "node:fs/promises"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { build } from "vite"
import { zipSync } from "fflate"
import { frameworks } from "../components/frameworks.ts"

const project = fileURLToPath(new URL("../", import.meta.url))
const output = join(project, "public/standalone")
const source = (name) => readFile(join(project, "templates/apps", name), "utf8")
const json = (object) => JSON.stringify(object, null, 2) + "\n"

async function fixture(name, files) {
  const root = join(project, "tools/fixtures", name)
  for (const [file, contents] of Object.entries(files)) {
    await mkdir(dirname(join(root, file)), { recursive: true })
    await writeFile(join(root, file), contents)
  }
  return root
}

// The light DOM host keeps the original theme, popovers and Teleport targets.
// Include the same shell CSS and sidebar behavior used by the Vue export.
async function widgets(slug, vue, pick) {
  const files = {}
  for (const [name, bytes] of Object.entries(vue)) {
    if (name === "App.vue" || name === "main.ts") continue
    if (name === "spanui/theme.css" || name.startsWith("spanui/fonts/")) {
      files[name] = bytes
      continue
    }
    if (/\.(vue|ts)$/.test(name) || name.startsWith("licenses/")) {
      files[name] = bytes
        .toString()
        .replaceAll(".pl-shell > .rail", ".pl-shell > span-widget > .rail")
        .replaceAll(
          ".pl-shell > .titlebar",
          ".pl-shell > span-widget > .titlebar"
        )
        .replaceAll("> main > .pl-page", "> main > span-widget > .pl-page")
    }
  }
  const layout = (name) =>
    readFile(join(project, "tools/layouts", name), "utf8")
  // Widget shells render the sidebar one level below the framework host.
  const provider = !!files["spanui/layouts/sidebar-provider.vue"]
  const controller = await layout(
    provider ? "sidebar-provider.ts" : "app-shell.ts"
  )
  files["shell.ts"] =
    controller
      .replace(
        ":scope > [data-shell-nav]",
        ":scope > span-widget > [data-shell-nav]"
      )
      .replace(":scope > .ui-sidebar", ":scope > span-widget > .ui-sidebar") +
    (provider
      ? "\nexport { mountSidebar as mountShell }\n"
      : "\nexport { mountShell }\n")
  const layouts = [
    "app-shell",
    "dashboard-layout",
    "sidebar-inset",
    "page-header",
    "page-content",
  ]
  const css = (
    await Promise.all(
      layouts
        .filter((id) => files["spanui/layouts/" + id + ".vue"])
        .map((id) => layout(id + ".css"))
    )
  ).join("\n")
  files["layout.css"] =
    "span-widget { display: contents }\n" +
    css
      .replaceAll("> [data-shell-nav]", "> span-widget > [data-shell-nav]")
      .replaceAll(
        "> :is(header, main, footer, .pl-sidebar-inset)",
        "> span-widget > :is(header, main, footer, .pl-sidebar-inset)"
      )
      .replaceAll(".pl-shell > header", ".pl-shell > span-widget > header")
      .replaceAll(
        ".pl-shell[data-compact] > header",
        ".pl-shell[data-compact] > span-widget > header"
      )
  files["elements.ts"] = await source("widgets/elements.ts")
  files["index.ts"] = await source("widgets/" + slug + ".ts")
  files["tsconfig.json"] = json({
    ...JSON.parse(vue["tsconfig.json"].toString()),
    include: ["*.vue", "*.ts", "spanui"],
  })
  files["vite.config.js"] = await source("widgets/vite.config.js")
  files["package.json"] = json({
    name: slug + "-widgets",
    type: "module",
    private: true,
    scripts: { build: "vue-tsc --noEmit && vite build" },
    dependencies: JSON.parse(vue["package.json"].toString()).dependencies,
    devDependencies: pick(
      "vite",
      "@vitejs/plugin-vue",
      "typescript",
      "vue-tsc"
    ),
  })
  const root = await fixture(slug + "-widgets", files)
  const builds = await build({
    root,
    logLevel: "error",
    build: { write: false, lib: { entry: join(root, "index.ts") } },
  })
  const assets = Object.fromEntries(
    [builds]
      .flat()
      .flatMap((result) => result.output)
      .map((item) => [
        item.fileName,
        item.type === "chunk" ? item.code : item.source,
      ])
  )
  return { files, assets }
}

function inline(html, js, css) {
  return html
    .replace("</head>", () => "<style>" + css + "</style></head>")
    .replace(
      /<script[^>]*><\/script>/,
      () => "<script>" + js.replaceAll("</script", "<\\/script") + "</script>"
    )
}

const packages = {
  react: ["react", "react-dom"],
  angular: [
    "@angular/common",
    "@angular/core",
    "@angular/compiler",
    "@angular/platform-browser",
    "rxjs",
    "tslib",
  ],
  svelte: ["svelte"],
  html: [],
}

export async function publishApps(slug, vue, pick) {
  const { files: sources, assets } = await widgets(slug, vue, pick)
  for (const [framework, packagesForApp] of Object.entries(packages)) {
    const name = framework + "-" + slug
    const { extension, label } = frameworks[framework]
    const app = (file) => source(framework + "/" + file)
    const html = framework === "html"
    const entry = framework === "react" ? "main.tsx" : "main.ts"
    const files = {
      "LICENSE.md": vue["LICENSE.md"],
      "widgets.css": assets["widgets.css"],
      "style.css": vue["style.css"],
      "shell.css": vue["shell.css"]
        .toString()
        .replace(
          ".workspace > :is(header, nav)",
          ".workspace > span-widget > :is(header.titlebar, nav.rail)"
        ),
    }
    for (const [path, content] of Object.entries(sources))
      files["widgets-src/" + path] = content
    const index = vue["index.html"].toString()
    const first = vue["README.md"].toString().split(/\r?\n/)[0]
    files["README.md"] =
      first +
      " · " +
      label +
      "\n\n" +
      (html
        ? "Open index.html directly in a browser. Edit the markup, main.js and the stylesheets, then reload."
        : "Run npm install with Node.js 24, then npm run dev. Use npm run build to create dist for static hosting. Edit App." +
          extension +
          (framework === "angular" ? " and App.html" : "") +
          " for the shell and screen selection.") +
      "\n\nOpen preview.html for a self-contained snapshot. Changes to the app do not update this snapshot.\n\n" +
      "The app uses local span-widget custom elements. Their JavaScript includes the Vue runtime. The app needs no separate Vue installation. " +
      "To customize a screen, edit its Vue source or sample records in widgets-src, then run npm install and npm run build inside widgets-src. This rebuilds the widget scripts and styles in the parent folder. Use style.css and shell.css for the theme and layout.\n\n" +
      vue["README.md"]
        .toString()
        .split(/\r?\n/)
        .slice(1)
        .filter(
          (line) =>
            !/^(For development|App.vue|Open preview.html offline)/.test(line)
        )
        .join("\n")
        .trim()
        .replace(/\n{3,}/g, "\n\n") +
      "\n"
    let preview
    if (html) {
      files["main.js"] = await app(slug + ".js")
      files["widgets.global.js"] = assets["widgets.global.js"]
      const markup = index.replace(
        '<div id="app"></div>',
        '<div id="app">' + (await app(slug + ".html")) + "</div>"
      )
      files["index.html"] = markup
        .replace(
          "</head>",
          '<link rel="stylesheet" href="./widgets.css">\n<link rel="stylesheet" href="./style.css">\n<link rel="stylesheet" href="./shell.css">\n</head>'
        )
        .replace(
          '<script type="module" src="./main.ts"></script>',
          '<script src="./widgets.global.js"></script>\n<script src="./main.js"></script>'
        )
      preview = inline(
        markup,
        files["widgets.global.js"] + "\n;" + files["main.js"],
        ["widgets.css", "style.css", "shell.css"]
          .map((file) => files[file])
          .join("\n")
      )
    } else {
      files["widgets.js"] = assets["widgets.js"]
      files["widgets.d.ts"] = await source("widgets/" + slug + ".d.ts")
      files["index.html"] = index.replace("./main.ts", "./" + entry)
      files[entry] = await app(entry)
      files["App." + extension] = await app(slug + "." + extension)
      if (framework === "angular") files["App.html"] = await app(slug + ".html")
      if (framework === "svelte")
        files["vite.config.js"] = await app("vite.config.js")
      const dev =
        framework === "react"
          ? ["@types/react", "@types/react-dom"]
          : framework === "svelte"
            ? ["svelte-check"]
            : []
      files["package.json"] = json({
        name: "spanui-" + name,
        version: "1.0.0",
        private: true,
        type: "module",
        scripts: {
          dev: "vite",
          build:
            (framework === "svelte"
              ? "svelte-check --tsconfig ./tsconfig.json"
              : "tsc --noEmit") + " && vite build",
          preview: "vite preview",
        },
        dependencies: pick(...packagesForApp),
        devDependencies: pick("typescript", "vite", ...dev),
      })
      for (const dep of packagesForApp) {
        const path = join(project, "node_modules", dep)
        for (const file of [
          "LICENSE",
          "LICENSE.md",
          "LICENSE.txt",
          "LICENSE-MIT",
          "LICENSE.txt.md",
          "CopyrightNotice.txt",
        ]) {
          try {
            files["licenses/" + dep.replace("/", "-") + ".txt"] =
              await readFile(join(path, file))
            break
          } catch (error) {
            if (error.code !== "ENOENT") throw error
          }
        }
      }
      files["tsconfig.json"] = json({
        compilerOptions: {
          target: "ES2022",
          module: "ESNext",
          moduleResolution: "Bundler",
          strict: true,
          skipLibCheck: true,
          types: ["vite/client"],
          jsx: "react-jsx",
          experimentalDecorators: true,
          isolatedModules: true,
        },
        include: ["*.ts", "*.tsx", "*.svelte"],
      })
      const root = await fixture(name, files)
      const builds = await build({
        root,
        configFile:
          framework === "svelte" ? join(root, "vite.config.js") : false,
        logLevel: "error",
        define: { "process.env.NODE_ENV": JSON.stringify("production") },
        build: {
          write: false,
          lib: {
            entry: join(root, entry),
            formats: ["iife"],
            name: "TemplateApp",
          },
        },
      })
      const built = [builds].flat().flatMap((result) => result.output)
      preview = inline(
        files["index.html"],
        built.find((item) => item.type === "chunk").code,
        built.find((item) => item.fileName.endsWith(".css")).source
      )
    }
    files["preview.html"] = preview
    if (html) await fixture(name, files)
    const zip = zipSync(
      Object.fromEntries(
        Object.entries(files).map(([path, value]) => [path, Buffer.from(value)])
      )
    )
    await writeFile(join(output, name + ".html"), preview)
    await writeFile(join(output, name + ".zip"), zip)
  }
}
