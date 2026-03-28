import './globals.css'
import type { Metadata } from 'next'
import { ToastProvider } from './components/Toast'

export const metadata: Metadata = {
  title: 'VidMetrics — YouTube Competitor Analysis',
  description: 'Analyze any YouTube channel and discover their top performing videos instantly. Get engagement rates, upload frequency insights, and performance trends.',
  keywords: ['YouTube', 'analytics', 'competitor analysis', 'video metrics', 'engagement rate'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#09090b" />
      </head>
      <body>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  )
}
