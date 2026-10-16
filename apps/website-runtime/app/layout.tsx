import type { ReactNode } from 'react';

export const metadata = { title: 'Website runtime', robots: { index: false, follow: false } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui', margin: 0, padding: 32 }}>{children}</body>
    </html>
  );
}
