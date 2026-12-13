import * as React from "react"

import { Avatar } from "./avatar"

const styles = /* CSS */ `
.people-demo {
  display: flex;
  align-items: center;
  gap: clamp(12px, 8vw, 48px);
  --badge-color: #00b747;
}
.people-demo > div {
  display: flex;
  padding-inline-start: 8px;
}
.people-demo > div > span {
  margin-inline-start: -8px;
  box-shadow: 0 0 0 2px var(--background, light-dark(white, #0a0a0a));
}
.people-demo img {
  filter: grayscale(1);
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
      <div className="people-demo">
        <Avatar alt="Alex" src="./one.jpeg" />
        <Avatar alt="Robin" src="./two.png" badge />
        <div>
          <Avatar alt="Alex" src="./one.jpeg" />
          <Avatar alt="Sam" src="./three.png" />
          <Avatar alt="Robin" src="./two.png" />
          <Avatar alt="Three more people" fallback="+3" />
        </div>
      </div>
    </div>
  )
}
