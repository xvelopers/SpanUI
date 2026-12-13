export function colorHex(value: string) {
  let hex = value.trim().replace(/^#/, "").toLowerCase()
  if (/^[a-f0-9]{3,4}$/.test(hex)) hex = hex.replace(/./g, "$&$&")
  if (/^[a-f0-9]{6}([a-f0-9]{2})?$/.test(hex))
    return (
      "#" + (hex.length === 8 && hex.endsWith("ff") ? hex.slice(0, 6) : hex)
    )
}

export function toHSV(hex: string, previous?: { h: number; s: number }) {
  const [r, g, b] = [1, 3, 5].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255
  )
  const v = Math.max(r, g, b)
  const d = v - Math.min(r, g, b)
  // Remember the chosen hue through gray, and saturation through black.
  const sector = v === r ? g - b : v === g ? b - r + 2 * d : r - g + 4 * d
  const h = d ? ((sector / d) * 60 + 360) % 360 : (previous?.h ?? 0)
  return {
    h,
    s: v ? d / v : (previous?.s ?? 0),
    v,
    a: parseInt(hex.slice(7) || "ff", 16),
  }
}

export function byteHex(value: number) {
  return Math.round(value).toString(16).padStart(2, "0")
}

export function fromHSV({ h, s, v, a }: ReturnType<typeof toHSV>) {
  const rgb = [5, 3, 1].map((n) => {
    const k = (n + h / 60) % 6
    return byteHex(255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1))))
  })
  return "#" + rgb.join("") + (a === 255 ? "" : byteHex(a))
}
