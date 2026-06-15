import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '실시간 투표',
  description: '조직 의사결정을 위한 실시간 투표 서비스',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  )
}
