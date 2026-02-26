import type { Metadata } from 'next';
import { Space_Grotesk } from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Nexus Swarm',
  description: 'An autonomous agent swarm for complex problem solving.',
};

import Header from '@/components/Header';
import SettingsPanel from '@/components/SettingsPanel';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${spaceGrotesk.className} bg-black text-gray-300`}>
        <div className="fixed top-0 left-0 w-full h-full bg-grid-cyan-500/[0.2] z-[-1]">
          <div className="absolute top-0 left-0 w-full h-full bg-black [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]"></div>
        </div>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-grow">
            {children}
          </main>
          <SettingsPanel />
        </div>
      </body>
    </html>
  );
}
