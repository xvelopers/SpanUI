export function siteOrigin(value: string | undefined) {
  const url = new URL(value || "http://127.0.0.1:4000")
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "VITE_SITE_URL must be an HTTP or HTTPS origin without a path."
    )
  }
  return url.origin
}
