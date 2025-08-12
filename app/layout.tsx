import type React from "react"
import "./globals.css"
import Script from "next/script";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <Script
          src="/libs/mediapipe/face_mesh.js"
          crossOrigin="anonymous"
          strategy="beforeInteractive"
        />
        <Script
          src="/libs/mediapipe/camera_utils.js"
          crossOrigin="anonymous"
          strategy="beforeInteractive"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}

export const metadata = {
      generator: 'v0.dev'
    };
