import * as React from "react"

import { AspectRatio } from "./aspect-ratio"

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
      <AspectRatio
        ratio={16 / 9}
        style={{ maxWidth: "24rem", borderRadius: "10px" }}
      >
        <img
          src="./cover.png"
          alt="Soft gradient"
          style={{ filter: "grayscale(1)" }}
        />
      </AspectRatio>
    </div>
  )
}
