import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Payroll Management System',
  description: 'Generate payslips with Indian Tax System',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
