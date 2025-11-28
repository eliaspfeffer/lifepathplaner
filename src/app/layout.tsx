import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';

import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const planName = process.env.NEXT_PUBLIC_LIFE_PLAN_NAME;

if (!planName) {
  throw new Error('NEXT_PUBLIC_LIFE_PLAN_NAME is missing in environment config.');
}

export const metadata: Metadata = {
  title: planName,
  description:
    'Plan baseline lifepaths, add lifestyle changes as new branches, and visualize milestones for the whole family.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} bg-slate-50 antialiased`}>
        {children}
      </body>
    </html>
  );
}
