import type { Metadata } from "next"
import { Bricolage_Grotesque, Instrument_Sans, IBM_Plex_Mono } from "next/font/google"
import "./globals.css"
import "@/styles/island.css"
import { themeInitScript } from "@/lib/theme"

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  // Variable font: omit `weight` so the full wght axis is served in one file
  variable: "--font-bricolage",
})

const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
})

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
})

const portfolioDescription = "Ethan Feng is a computational biologist and AI engineer who builds retrieval systems and agents for healthcare. Incoming Forward Deployed AI Analyst at Makai Labs.";

export const metadata: Metadata = {
  metadataBase: new URL("https://e10portfolio.vercel.app"),
  title: "E10 Feng — AI Engineering Portfolio",
  description: portfolioDescription,
  openGraph: {
    title: "E10 Feng — AI Engineering Portfolio",
    description: portfolioDescription,
    url: "https://e10portfolio.vercel.app",
    siteName: "E10 Feng Portfolio",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "E10 Feng Portfolio Preview" }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "E10 Feng — AI Engineering Portfolio",
    description: portfolioDescription,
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
        {children}
      </body>
    </html>
  )
}
