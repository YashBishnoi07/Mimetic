import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Mimetic — AI Interface Guide',
  description:
    'Create custom AI video personas and get real-time, screen-aware spoken guidance through complex UIs like the AWS Console.',
  keywords: ['AI guide', 'screen sharing', 'video persona', 'Tavus', 'RAG', 'AWS guide'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="h-screen overflow-hidden bg-[#fdfbf7] text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
