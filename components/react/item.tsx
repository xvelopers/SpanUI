import * as React from "react"
import css from "../styles/item.css?raw"

type Props = (
  | ({ as?: "div" } & React.ComponentProps<"div">)
  | ({ as: "button" } & React.ComponentProps<"button">)
  | ({ as: "a" } & React.ComponentProps<"a">)
) & {
  variant?: "default" | "outline" | "muted"
  size?: "default" | "sm" | "xs"
}
export function Item({
  variant = "default",
  size = "default",
  className = "",
  ...props
}: Props) {
  const shared = {
    "data-variant": variant,
    "data-size": size,
    className: `ui-item ${className}`,
    "data-slot": "item",
  }
  const element = () => {
    if (props.as === "button") {
      const { as: Tag, ...attrs } = props
      return <Tag type="button" {...attrs} {...shared} />
    }
    if (props.as === "a") {
      const { as: Tag, ...attrs } = props
      return <Tag {...attrs} {...shared} />
    }
    const { as: Tag = "div", ...attrs } = props
    return <Tag {...attrs} {...shared} />
  }
  return (
    <>
      <style href="native-item" precedence="components">
        {css}
      </style>
      {element()}
    </>
  )
}
