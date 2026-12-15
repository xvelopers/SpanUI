import { compile } from "svelte/compiler"
export default {
  resolve: { conditions: ["svelte", "browser", "module"] },
  plugins: [
    {
      name: "template-svelte",
      transform(source, filename) {
        if (!filename.endsWith(".svelte")) return
        return compile(source, { filename, generate: "client" }).js
      },
    },
  ],
}
