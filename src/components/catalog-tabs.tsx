import Link from "./site-link"

export function CatalogTabs({
  framework,
  suffix,
}: {
  framework: string
  suffix: string
}) {
  return (
    <nav aria-label="Framework" className="catalog-tabs">
      {(["react", "vue"] as const).map((item) => (
        <Link
          key={item}
          href={"/standalone/" + item + suffix}
          aria-current={framework === item ? "page" : undefined}
          className="catalog-tab"
        >
          {item === "vue" ? "Vue" : "React"}
        </Link>
      ))}
    </nav>
  )
}
