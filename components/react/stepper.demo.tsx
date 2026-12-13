import * as React from "react"
import { Stepper } from "./stepper"
const steps = [
  {
    title: "Address",
    description: "Add your address",
    icon: "M5 3h14v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 17h16M8 13a3 3 0 0 1 6 0M13 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  },
  {
    title: "Shipping",
    description: "Set your preferred",
    icon: "M2 5h12v13H8m-4 0H2V5Zm12 4h4l4 4v5h-2m-4 0h-2M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  },
  {
    title: "Payment",
    description: "Add any payment",
    icon: "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM2 10h20",
  },
  { title: "Checkout", description: "Confirm your order" },
]

export default function Example() {
  return (
    <div
      style={{
        width: "100%",
        minWidth: "0",
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr)",
        justifyItems: "center",
        gap: "12px",
        fontSize: "14px",
        lineHeight: "20px",
      }}
    >
      <Stepper steps={steps} />
    </div>
  )
}
