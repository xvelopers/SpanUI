import { reactive } from "vue"

export const accents = {
  Black: "#171717",
  Blue: "#2563eb",
  Green: "#148546",
  Violet: "#7c3aed",
  Pink: "#e11d48",
  Orange: "#f97316",
  Yellow: "#facc15",
  Red: "#dc2626",
}
export const preferences = reactive({
  theme: "Light",
  skin: "Blue",
  color: accents.Black,
  language: "System default (English)",
  provider: "Built-in",
  model: "Gemma 3 1B",
  endpoint: "",
  remoteModel: "",
  temperature: 0.4,
  context: 14000,
  ocr: "English",
})
