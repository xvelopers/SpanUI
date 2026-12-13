import { createFileRoute } from "@tanstack/react-router"
import { pageHead } from "@/lib/head"
import { frameworkOfParam } from "@/lib/framework"
import { StandaloneExamples } from "@/components/standalone-examples"
import { readFileFromRoot } from "@/lib/read-file"
type Entries = React.ComponentProps<typeof StandaloneExamples>["entries"]
export const Route = createFileRoute("/standalone/$framework/examples/")({
  loader: async ({ params }) => {
    const framework = frameworkOfParam(params.framework)
    const entries: Entries = JSON.parse(
      await readFileFromRoot(
        "public/standalone/" + framework + "-examples-index.json"
      )
    )
    return { framework, entries }
  },
  head: ({ params }) =>
    pageHead(
      "/standalone/" + params.framework + "/examples",
      (params.framework === "vue" ? "Vue" : "React") + " examples"
    ),
  component: Examples,
})
function Examples() {
  const { framework, entries } = Route.useLoaderData()
  return (
    <div className="container-wrapper flex-1">
      <div className="container py-10 md:py-14">
        <StandaloneExamples framework={framework} entries={entries} />
      </div>
    </div>
  )
}
