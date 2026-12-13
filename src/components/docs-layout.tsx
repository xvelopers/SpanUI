import { PureSidebar } from "@/components/pureui-nav"

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="container-wrapper flex-1 px-2 [--top-spacing:0px] lg:grid lg:grid-cols-[var(--sidebar-width)_minmax(0,1fr)] lg:[--top-spacing:1rem]">
      <PureSidebar />
      <div className="min-w-0">{children}</div>
    </div>
  )
}
