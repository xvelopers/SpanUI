import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"

const root = new URL("../components/", import.meta.url)
const read = (path) => readFile(new URL(path, root), "utf8")

// Ship the helper in the component itself, even in modular archives.
export async function componentSource(framework, file) {
  const source = await read(framework + "/" + file)
  if (!source.includes("../core/")) return source
  const match = source.match(
    /^import \{ (setup\w+) \} from "\.\.\/core\/([\w-]+)"\r?$/m
  )
  assert.ok(match, file + " has an unsupported behavior import")
  const [, name, id] = match
  const helper = await inlineBehavior(name, id)
  const code = source.replace(match[0], () => helper)
  assert.doesNotMatch(code, /\.\.\/core\//)
  return code
}

// Behaviors can compose another local behavior while keeping each export portable.
async function inlineBehavior(name, id, parents = []) {
  assert.ok(!parents.includes(id), "Circular behavior import: " + id)
  let source = (await read("core/" + id + ".ts")).trimEnd()
  const dependency = source.match(
    /^import \{ (setup\w+) \} from "\.\/([\w-]+)"\r?\n\s*/
  )
  if (dependency) source = source.slice(dependency[0].length)
  assert.ok(source.startsWith("export function " + name + "("))
  assert.doesNotMatch(source, /^import\b/m)
  const body = source.slice("export ".length)
  if (!dependency) return body
  const nested = await inlineBehavior(dependency[1], dependency[2], [
    ...parents,
    id,
  ])
  return nested + "\n\n" + body
}
