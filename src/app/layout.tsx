import type { Metadata } from "next"
import { Bricolage_Grotesque, Instrument_Sans, IBM_Plex_Mono } from "next/font/google"
import "./globals.css"
import "@/styles/island.css"
import { themeInitScript } from "@/lib/theme"
import VSCodeTabBar from "@/components/layout/VSCodeTabBar"
import Footer from "@/components/layout/Footer"
import { TransitionProvider } from "@/components/animations/TransitionContext"
import ExpandOverlay from "@/components/animations/ExpandOverlay"
import ScanlineOverlay from "@/components/animations/ScanlineOverlay"
import { TabProvider } from "@/context/TabContext"

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  // Variable font: omit `weight` so the full wght axis is served in one file
  variable: "--font-display",
})

const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
})

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "E10 Feng — AI Engineering Portfolio",
  description: "Explore the portfolio of E10 Feng, an AI and Systems Engineering intern. Specializing in Python, RAG architectures, and AI-driven solutions developed at NASA and beyond.",
  openGraph: {
    title: "E10 Feng — AI Engineering Portfolio",
    description: "Explore the portfolio of E10 Feng, an AI and Systems Engineering intern. Specializing in Python, RAG architectures, and AI-driven solutions.",
    url: "https://portfolio-e10.vercel.app",
    siteName: "E10 Feng Portfolio",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "E10 Feng Portfolio Preview" }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "E10 Feng — AI Engineering Portfolio",
    description: "AI and Systems Engineering intern portfolio featuring projects from NASA and RediMinds.",
    images: ["/og-image.png"],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="day"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <TabProvider>
          <TransitionProvider>
            <ScanlineOverlay />
            <ExpandOverlay />
            <VSCodeTabBar />
            {children}
            <Footer />
          </TransitionProvider>
        </TabProvider>
      </body>
    </html>
  )
}
