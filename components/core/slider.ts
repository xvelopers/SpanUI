export function sliderFill(value: number, min: number, max: number) {
  const percent = (100 * (value - min)) / (max - min || 1)
  return Math.min(100, Math.max(0, percent)) + "%"
}
