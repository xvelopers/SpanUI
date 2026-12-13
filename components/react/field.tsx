import * as React from "react"

const css = /* CSS */ `
.ui-field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 8px;
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-field[data-orientation="horizontal"] {
  flex-direction: row;
  align-items: center;
}
.ui-field label:where(:not(.ui-field-label)),
.ui-field legend {
  font-weight: 500;
  line-height: 1.375;
}
.ui-field[data-orientation="vertical"] > [role="combobox"] {
  width: 100%;
}
.ui-field p:where(:not([role="alert"],.ui-field-description)) {
  font-size: 0.8125rem;
  overflow-wrap: anywhere;
  margin: 0;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  line-height: 1.5;
}
.ui-field [role="alert"]:where(:not(.ui-field-error)),
.ui-field:has([aria-invalid="true"]) label {
  color: var(--destructive, light-dark(#dc2626, #ff6467));
}
.ui-field:has(:disabled) {
  opacity: 0.5;
}
.ui-field > :is(input:not([type="checkbox"], [type="radio"]), select, textarea) {
  min-width: 0;
  flex: auto;
}
@media (min-width: 48rem) {
  .ui-field[data-orientation="responsive"] {
    flex-direction: row;
    align-items: center;
  }
}
`
type Props = React.ComponentProps<"div"> & {
  orientation?: "vertical" | "horizontal" | "responsive"
}
export function Field({
  orientation = "vertical",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-field" precedence="components">
        {css}
      </style>
      <div
        role="group"
        data-orientation={orientation}
        {...props}
        className={`ui-field ${className}`}
        data-slot="field"
      />
    </>
  )
}
