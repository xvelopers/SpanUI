import assert from "node:assert/strict"
import { colorHex, fromHSV, toHSV } from "../components/core/color-math.ts"
import { syncDialog } from "../components/core/dialog.ts"
import { otpPattern, otpValue } from "../components/core/input-otp.ts"
import { sliderFill } from "../components/core/slider.ts"
import { place } from "../components/core/placement.ts"

assert.equal(otpValue("9a 1-3B40", 4), "9134")
assert.equal(otpValue("9a 1-3B40", 4, true), "9a13")
assert.equal(otpPattern(6), "[0-9]{6}")
assert.equal(otpPattern(4, true), "[a-zA-Z0-9]{4}")
assert.equal(sliderFill(30, 20, 40), "50%")
assert.equal(sliderFill(50, 20, 40), "100%")
assert.equal(sliderFill(5, 20, 40), "0%")
assert.equal(sliderFill(5, 5, 5), "0%")

assert.equal(colorHex("  #AbC  "), "#aabbcc")
assert.equal(colorHex("abcd"), "#aabbccdd")
assert.equal(colorHex("#abcdefFF"), "#abcdef")
assert.equal(colorHex("not a color"), undefined)
for (const hex of [
  "#000000",
  "#ffffff",
  "#ff0000",
  "#00ff00",
  "#0000ff",
  "#135790cc",
  "#fdbd4100",
  "#7c3aed",
]) {
  assert.equal(fromHSV(toHSV(hex)), hex)
}
const black = toHSV("#000000", toHSV("#0000ff"))
assert.equal(fromHSV({ ...black, v: 1 }), "#0000ff")
assert.equal(toHSV("#808080", black).h, 240)

const calls = []
const dialog = {
  returnValue: "cancel",
  showModal: () => calls.push("modal"),
  show: () => calls.push("show"),
  close: () => calls.push("close"),
}
syncDialog(null, true)
syncDialog(dialog, undefined)
assert.equal(dialog.returnValue, "cancel")
syncDialog(dialog, true)
assert.equal(dialog.returnValue, "")
syncDialog(dialog, false)
syncDialog(dialog, true, false)
assert.deepEqual(calls, ["modal", "close", "show"])

// Hover cards and tooltips share positioning but use different defaults.
globalThis.innerWidth = 640
globalThis.innerHeight = 480
const rect = { top: 100, bottom: 130, left: 200, right: 240 }
const button = { getBoundingClientRect: () => rect, closest: () => null }
const popup = { offsetWidth: 80, offsetHeight: 40, dataset: {}, style: {} }
place(button, popup)
assert.equal(popup.style.top, "134px")
place(button, popup, undefined, "top", 6)
assert.equal(popup.style.top, "54px")
place(button, popup, { x: 638, y: 465 })
assert.equal(popup.dataset.side, "top")
assert.equal(popup.style.left, "554px")
assert.equal(popup.style.top, "425px")
console.log("PASS shared color math, dialog, OTP, slider and popup behavior")
