import { Card } from "@spanui/react/card"
import { CardContent } from "@spanui/react/card-content"
import { CardHeader } from "@spanui/react/card-header"
import { CardTitle } from "@spanui/react/card-title"
import { CardDescription } from "@spanui/react/card-description"

const qrCells = [
  "1111111011000100101111111",
  "1000001000000000101000001",
  "1011101010011111001011101",
  "1011101011010000001011101",
  "1011101011110111101011101",
  "1000001001001010001000001",
  "1111111010101010101111111",
  "0000000001010111000000000",
  "1111001010000110110011101",
  "0011010011000000110100010",
  "0110011100000010010100000",
  "1000100010011111000101100",
  "1010111011010000011110111",
  "0011010000110101011110001",
  "0100001100001010000010110",
  "1010000010101101011110001",
  "0010111100110001111111111",
  "0000000010001100100010101",
  "1111111000011000101010111",
  "1000001001001001100010011",
  "1011101000111100111111000",
  "1011101010101110011011111",
  "1011101011011101011010110",
  "1000001011100001011010100",
  "1111111010001010000111111",
]

// QR version 2 for https://spanui.com. Draw one path to keep the static HTML small.
const qrPath = qrCells
  .map((row, y) =>
    Array.from(
      row.matchAll(/1+/g),
      (run) => `M${run.index} ${y}h${run[0].length}v1H${run.index}Z`
    ).join("")
  )
  .join("")

export function QrConnect() {
  return (
    <Card>
      <CardContent className="flex justify-center pt-6">
        <a href="https://spanui.com" className="rounded-xl border bg-white p-4">
          <svg
            viewBox="0 0 25 25"
            className="size-40 text-black"
            role="img"
            aria-label="QR code for https://spanui.com"
            shapeRendering="crispEdges"
          >
            <rect width="25" height="25" fill="white" />
            <path d={qrPath} fill="currentColor" />
          </svg>
        </a>
      </CardContent>
      <CardHeader className="text-center">
        <CardTitle>Scan to open SpanUI on your phone</CardTitle>
        <CardDescription className="text-balance">
          Open your camera and scan this code to explore SpanUI on your device.
        </CardDescription>
      </CardHeader>
    </Card>
  )
}
