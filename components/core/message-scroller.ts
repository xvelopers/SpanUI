export function setup(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  let follow = root.dataset.start !== "top"
  let first = root.firstElementChild
  let height = root.scrollHeight
  if (follow) root.scrollTop = height
  root.addEventListener(
    "scroll",
    () => {
      follow = root.scrollHeight - root.clientHeight - root.scrollTop < 3
    },
    { signal }
  )
  const observer = new MutationObserver(() => {
    const prepended =
      first && root.firstElementChild !== first && root.contains(first)
    if (prepended) root.scrollTop += root.scrollHeight - height
    else if (follow) root.scrollTop = root.scrollHeight
    height = root.scrollHeight
    first = root.firstElementChild
  })
  observer.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
  })
  signal.addEventListener("abort", () => observer.disconnect())
  return () => controller.abort()
}
