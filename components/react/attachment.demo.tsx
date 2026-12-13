"use client"

import { FileCodeIcon, LoaderCircleIcon, XIcon } from "./icons"

import * as React from "react"

import { Attachment } from "./attachment"

const images = [
  {
    name: "workspace.png",
    meta: "PNG · 820 KB",
    alt: "Workspace",
    src: "./workspace.avif",
  },
  {
    name: "desk-reference.jpg",
    meta: "JPG · 1.1 MB",
    alt: "Desk",
    src: "./desk.avif",
  },
  {
    name: "office-reference.jpg",
    meta: "JPG · 940 KB",
    alt: "Office",
    src: "./office.avif",
  },
]
export default function Example() {
  const [showUpload, setShowUpload] = React.useState(true)
  const [showCode, setShowCode] = React.useState(true)
  return (
    <div style={{ width: "min(100%,24rem)", display: "grid", gap: 12 }}>
      <div
        className="ui-attachment-group"
        tabIndex={0}
        role="group"
        aria-label="Attached images"
      >
        {images.map((image) => (
          <Attachment key={image.name} orientation="vertical">
            <img src={image.src} alt={image.alt} />
            <div>
              <strong title={image.name}>{image.name}</strong>
              <small>{image.meta}</small>
            </div>
          </Attachment>
        ))}
      </div>
      {showUpload && (
        <Attachment state="uploading" style={{ width: "100%" }}>
          <span data-media="">
            <LoaderCircleIcon data-spinner="" />
          </span>
          <div>
            <strong>sales-dashboard.pdf</strong>
            <small>Uploading · 64%</small>
          </div>
          <div data-actions="">
            <button
              type="button"
              aria-label="Cancel upload"
              onClick={() => setShowUpload(false)}
            >
              <XIcon />
            </button>
          </div>
        </Attachment>
      )}
      {showCode && (
        <Attachment state="done" style={{ width: "100%" }}>
          <span data-media="">
            <FileCodeIcon />
          </span>
          <div>
            <strong>message-renderer.tsx</strong>
            <small>TypeScript · 12 KB</small>
          </div>
          <div data-actions="">
            <button
              type="button"
              aria-label="Remove message-renderer.tsx"
              onClick={() => setShowCode(false)}
            >
              <XIcon />
            </button>
          </div>
        </Attachment>
      )}
    </div>
  )
}
