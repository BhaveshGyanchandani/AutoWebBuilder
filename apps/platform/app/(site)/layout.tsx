import type { ReactNode } from 'react';
import { DESIGNS, GROUPS } from '../../components/site/catalogue';
import { Motion } from '../../components/site/Motion';
import { SiteFooter } from '../../components/site/SiteFooter';
import { SiteHeader } from '../../components/site/SiteHeader';
import './site.css';

/** The public website around the dashboard. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mk">
      <a className="mk-skip" href="#content">Skip to content</a>
      <SiteHeader designs={DESIGNS} groups={GROUPS} />
      <main id="content">{children}</main>
      <SiteFooter groups={GROUPS} />
      <Motion />
    </div>
  );
}
