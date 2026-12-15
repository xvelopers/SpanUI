import { layout } from "../core/chart.ts"

export function mount(root: HTMLElement) {
  function drawChart() {
    const data = root.dataset.points
      ? JSON.parse(root.dataset.points)
      : [
          { label: "Jan", value: 128 },
          { label: "Feb", value: 183 },
          { label: "Mar", value: 147 },
          { label: "Apr", value: 290 },
          { label: "May", value: 215 },
          { label: "Jun", value: 332 },
        ]
    const plot = layout(data)
    const svg = root.querySelector("svg")!
    svg.replaceChildren()
    const hint = root.querySelector("output")!
    function draw(
      parent: Element,
      tag: string,
      attributes: Record<string, string | number>
    ) {
      const node = document.createElementNS(svg.namespaceURI, tag)
      for (const [key, value] of Object.entries(attributes))
        node.setAttribute(key, String(value))
      parent.append(node)
      return node
    }
    for (const y of [24, 54, 84, 114, 144])
      draw(svg, "line", { x1: 0, x2: 320, y1: y, y2: y })
    for (const { label, value, x, y } of plot.points) {
      const group = draw(svg, "g", {
        role: "img",
        tabindex: 0,
        "aria-label": label + " " + value,
        fill: "var(--chart-1, #2563eb)",
      })
      draw(group, "rect", {
        x: x - plot.width / 2,
        y: Math.min(y, plot.zero),
        rx: 4,
        width: plot.width,
        height: Math.abs(plot.zero - y),
      })
      draw(group, "text", { x, y: 164, "text-anchor": "middle" }).textContent =
        label
      function show() {
        hint.value = label + " · " + value
      }
      function hide() {
        hint.value = ""
      }
      group.addEventListener("pointerenter", show)
      group.addEventListener("pointerleave", hide)
      group.addEventListener("focus", show)
      group.addEventListener("blur", hide)
    }
  }
  root.addEventListener("spanui-sync", drawChart)
  drawChart()
}
