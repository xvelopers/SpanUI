import { ChevronLeftIcon, ChevronRightIcon } from "./icons"
import * as React from "react"

import { Carousel } from "./carousel"
import { Button } from "./button"

const styles = /* CSS */ `
.number-slide {
  display: grid;
  place-items: center;
  aspect-ratio: 310/344;
  font-size: 36px;
  font-weight: 600;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: 14px;
}
`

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
      <style>{styles}</style>
      <Carousel
        aria-label="Examples"
        style={{
          width: "min(100%,416px)",
          gridTemplateColumns: "28px minmax(0,1fr) 28px",
          gap: "clamp(8px,4vw,25px)",
        }}
      >
        <Button
          variant="outline"
          size="icon"
          data-prev=""
          type="button"
          aria-label="Previous slide"
        >
          <ChevronLeftIcon />
        </Button>
        <div data-track="">
          <div className="number-slide">1</div>
          <div className="number-slide">2</div>
          <div className="number-slide">3</div>
          <div className="number-slide">4</div>
          <div className="number-slide">5</div>
        </div>
        <Button size="icon" data-next="" type="button" aria-label="Next slide">
          <ChevronRightIcon />
        </Button>
      </Carousel>
    </div>
  )
}
