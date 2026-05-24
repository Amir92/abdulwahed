import React from "react"
import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { getCartBadgeAction } from '@/app/actions/cart'
import { CartSessionProvider } from '@/components/cart/cart-session-provider'
import { ThemeSwitcher } from '@/components/theme-switcher'
import { readCustomerProfile } from '@/lib/session/read-customer-profile'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Abdulwahed - Online Shopping KSA',
  description: 'Shop electronics, cameras, home appliances, personal care, and more with fast delivery across Saudi Arabia',
  generator: 'v0.app',
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
    viewportFit: 'cover',
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const [{ count: initialCartCount }, customer] = await Promise.all([
    getCartBadgeAction(),
    readCustomerProfile(),
  ])

  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className={`font-sans antialiased min-h-screen`} style={{ paddingLeft: 'env(safe-area-inset-left)', paddingRight: 'env(safe-area-inset-right)', paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <CartSessionProvider initialCartCount={initialCartCount} customer={customer}>
          {children}
        </CartSessionProvider>
        <ThemeSwitcher />
        <Analytics />
      </body>
    </html>
  )
}
