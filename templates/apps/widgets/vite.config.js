import vue from "@vitejs/plugin-vue"
export default {
  plugins: [vue()],
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: "..",
    emptyOutDir: false,
    lib: {
      entry: "index.ts",
      name: "SpanUI",
      formats: ["es", "iife"],
      fileName: (format) =>
        format === "es" ? "widgets.js" : "widgets.global.js",
      cssFileName: "widgets",
    },
  },
}
