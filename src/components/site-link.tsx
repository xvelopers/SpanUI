import { Link } from "@tanstack/react-router"
import type { ComponentProps } from "react"

// Leave downloads, external URLs and query-bearing gallery links to the browser.
export default function SiteLink({
  href,
  ...props
}: ComponentProps<"a"> & { href: string }) {
  if (
    !href.startsWith("/") ||
    href.includes("?") ||
    props.target ||
    props.download ||
    /\.(html|zip|txt|json)$/.test(href)
  )
    return <a href={href} {...props} />
  const [to, hash] = href.split("#")
  return <Link to={to} hash={hash} activeOptions={{ exact: true }} {...props} />
}
