import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  title: 'Morzen Industries — The right connection. At every scale.',
  description: 'Industrial fasteners, hydraulic and stainless steel fittings, high-pressure quick-connectors, and FRP cable systems. Sourced with care in Vadodara, India.',
  metadataBase: new URL('https://morzen-three.vercel.app'),
  openGraph: {
    title: 'Morzen Industries — Industrial supply, made dependable',
    description: 'Four specialist divisions. One straightforward way to source the right industrial components.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#f3f5f1',
  colorScheme: 'light',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className="bg-background"><body className={`${geist.variable} ${geistMono.variable}`}>{children}</body></html>
}
