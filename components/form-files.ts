export function helperPath(framework: string, file: string, main?: string) {
  if (file === "icons.ts" && main)
    return "/standalone/" + framework + "-" + main + "-icons.txt"
  return (
    "/standalone/" +
    (file === "use-form.ts" ? framework + "-" : "") +
    file.replace(".ts", ".txt")
  )
}
