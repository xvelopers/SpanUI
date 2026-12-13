import * as React from "react"

export function CodeBody({ path, code }: { path: string; code: string }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [html, setHtml] = React.useState("")
  React.useEffect(() => {
    const controller = new AbortController()
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      fetch(
        "/highlight/" + encodeURIComponent(path.split("/").pop()!) + ".json",
        { signal: controller.signal }
      )
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          if (!controller.signal.aborted && data?.html) setHtml(data.html)
        })
        .catch(() => {
          /* Plain source remains readable offline. */
        })
    })
    observer.observe(ref.current!)
    return () => {
      observer.disconnect()
      controller.abort()
    }
  }, [path])
  return (
    <div ref={ref} className="max-h-96 overflow-auto text-sm">
      {html ? (
        <div dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre className="m-0 overflow-auto bg-code p-4 text-[13px] leading-6">
          <code>
            {code.replace(
              /data:image\/(avif|jpeg|png);base64,[A-Za-z0-9+/=]+/g,
              "data:image/$1;base64,…"
            )}
          </code>
        </pre>
      )}
    </div>
  )
}
