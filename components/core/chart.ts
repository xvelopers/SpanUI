export type Props = {
  data: { label: string; value: number }[]
  label: string
  type?: "bar" | "line" | "area"
  color?: string
  domainMax?: number
}
export function layout(data: Props["data"], domainMax = 0) {
  const max = Math.max(1, domainMax, ...data.map((d) => d.value))
  const min = Math.min(0, ...data.map((d) => d.value))
  const y = (n: number) => 144 - ((n - min) / (max - min)) * 120
  const step = 320 / Math.max(data.length, 1)
  const points = data.map((d, i) => ({
    ...d,
    x: (i + 0.5) * step,
    y: y(d.value),
  }))
  const line = points.map((d) => d.x + "," + d.y).join(" ")
  return {
    points,
    line,
    width: step * (data.length > 15 ? 0.8 : 0.68),
    zero: y(0),
    area: points.length
      ? points[0].x +
        "," +
        y(0) +
        " " +
        line +
        " " +
        points[points.length - 1].x +
        "," +
        y(0)
      : "",
  }
}
