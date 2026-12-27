import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import { ProgressProvider } from '@/components/progress/progress-provider'
import { AlgorithmCompletionBar } from '@/components/progress/algorithm-completion-bar'
import { VoiceProvider } from '@/components/voice/voice-provider'
import { VoicePlayer } from '@/components/voice/voice-player'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})
const jakarta = Plus_Jakarta_Sans({
  variable: '--font-heading',
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
})

export const metadata: Metadata = {
  title: 'DSA Visualizer — Learn Data Structures & Algorithms Visually',
  description:
    'Master DSA concepts through beautiful interactive animations. Visualize sorting, graphs, trees, stacks, queues and arrays step-by-step.',
  generator: 'v0.app',
  icons: {
    icon: '/icon.png',
    shortcut: '/icon.png',
    apple: '/icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f1e8c7',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${jakarta.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        <ProgressProvider>
          <VoiceProvider>
            {children}
            <VoicePlayer />
            <AlgorithmCompletionBar />
          </VoiceProvider>
        </ProgressProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
