import { Container } from "@/generated/layouts/container"
import { SpanUISidebar } from "@/components/spanui-nav"

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Container size="full" className="docs-layout">
      <SpanUISidebar />
      <div className="docs-content">{children}</div>
    </Container>
  )
}
