import type { ReactNode } from 'react';
import { AuthProvider } from '../lib/auth';
import './globals.css';

export const metadata = { title: 'Website Platform', description: 'Build and run your business website' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
