import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { AuthProvider } from "@/context/AuthContext"

const geistSans = Geist({ subsets: ["latin"] })
const geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Fractal Ledger Dashboard",
  description: "Sistema Nacional de Trazabilidad de Obras Públicas",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== "undefined") {
                // Prevent Monaco Editor worker warnings
                if (!window.MonacoEnvironment) {
                  window.MonacoEnvironment = { getWorkerUrl: () => "" };
                }
                // Silence WebGPU warnings on unsupported platforms
                if (!("gpu" in navigator)) {
                  console.warn("[Fractal Ledger] WebGPU not available on this platform");
                }
              }
            `,
          }}
        />
      </head>
      <body className={geistSans.variable + " " + geistMono.variable}>
        <AuthProvider>{children}</AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
