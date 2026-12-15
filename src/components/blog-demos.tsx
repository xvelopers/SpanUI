import { Code } from "./standalone-source"
import { StandaloneExample } from "./standalone-preview"
import { snippets } from "@/lib/blog-snippets"
import { demos } from "@/lib/blog-examples"

export function BlogCode({ file }: { file: keyof typeof snippets }) {
  return (
    <div data-not-typeset>
      <Code path={"blog-" + file} file={file} code={snippets[file]} />
    </div>
  )
}

export function Experiment({ name }: { name: keyof typeof demos }) {
  return (
    <StandaloneExample
      highlight
      singleFile
      inline
      src={"/standalone/blog-" + name + ".html"}
      {...demos[name]}
    />
  )
}
