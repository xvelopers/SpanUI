import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import react from "@vitejs/plugin-react"
import { sitePaths, aliases } from "./src/lib/paths.ts"
import { localDesign } from "./scripts/design-local.mjs"

export default defineConfig({
  resolve: {
    alias: {
      "@spanui": fileURLToPath(new URL("./components", import.meta.url)),
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  plugins: [
    {
      name: "spanui-redirects",
      configureServer(server) {
        const routes = aliases()
        server.middlewares.use((request, response, next) => {
          const url = new URL(request.url || "/", "http://localhost")
          if (url.pathname === "/api/extract-theme") return void localDesign(request, response)
          const to = routes.get(url.pathname)
          if (!to) return next()
          response.writeHead(307, { Location: to + url.search })
          response.end()
        })
      },
    },
    tanstackStart({
      pages: sitePaths().map((path) => ({ path })),
      prerender: {
        enabled: true,
        autoStaticPathsDiscovery: false,
        crawlLinks: false,
        concurrency: 4,
        failOnError: true,
      },
    }),
    react(),
  ],
})
