import { ChevronLeftIcon, ChevronRightIcon } from "./icons"
import * as React from "react"

import { Pagination } from "./pagination"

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
      <Pagination>
        <a href="?page=1" aria-label="Previous page">
          <ChevronLeftIcon />
          <span>Previous</span>
        </a>
        <a href="?page=1">1</a>
        <a href="?page=2" aria-current="page">
          2
        </a>
        <a href="?page=3">3</a>
        <span style={{ display: "grid", placeItems: "center", width: "32px" }}>
          •••
        </span>
        <a href="?page=3" aria-label="Next page">
          Next
          <ChevronRightIcon />
        </a>
      </Pagination>
    </div>
  )
}
