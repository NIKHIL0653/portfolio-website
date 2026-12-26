import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import "./globals.css"
import "../styles/blog-article.css"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import { Analytics } from '@vercel/analytics/react'

export const metadata: Metadata = {
  title: "Nikhil Choudhary - Portfolio",
  description: "Full-stack developer portfolio showcasing skills in React, Next.js, and cutting-edge web technologies",
  icons: {
    icon: "/favicon.png",
  },
}

const geistSans = GeistSans

const geistMono = GeistMono

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased dark`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var k='portfolio-theme';var t=localStorage.getItem(k)||'dark';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.classList.remove('light','dark');r.classList.add(d?'dark':'light');}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-background text-foreground font-sans">
        <ThemeProvider defaultTheme="dark" storageKey="portfolio-theme">
          <SiteHeader />
          <div>{children}</div>
          <Toaster />
          <Analytics />
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  )
}


