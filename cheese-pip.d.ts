/// <reference types="navigation-api-types" />
/// <reference types="vite-plugin-svgr/client" />

interface HTMLVideoElement {
  captureStream?(): MediaStream
  mozCaptureStream?(): MediaStream
}
