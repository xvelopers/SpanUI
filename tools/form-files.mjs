export const formModules = [
  "form-validation",
  "use-form",
  "validators",
  "field-array",
  "schema-adapter",
  "form-persistence",
]
export function formFile(framework, file) {
  const id = file.replace(/\.ts$/, "")
  if (!formModules.includes(id)) throw Error("Unknown form helper")
  return (id === "use-form" ? framework + "-" : "") + id + ".txt"
}
