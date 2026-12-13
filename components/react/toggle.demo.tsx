"use client"
import { BookmarkIcon } from "./icons"

import * as React from "react"

import { Toggle } from "./toggle"

export default function Example() {
  const [bookmarked, setBookmarked] = React.useState(false)
  return (
    <Toggle
      aria-label="Toggle bookmark"
      size="sm"
      variant="outline"
      pressed={bookmarked}
      onPressedChange={setBookmarked}
    >
      <BookmarkIcon fill={bookmarked ? "currentColor" : "none"} />
      Bookmark
    </Toggle>
  )
}
