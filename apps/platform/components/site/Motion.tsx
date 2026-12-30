'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Fades in anything marked data-reveal as it is scrolled to. Without scripts, everything is simply there. */
export function Motion() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.remove('mk-wait');
        seen.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    for (const el of document.querySelectorAll('[data-reveal]')) {
      // Only what is still below the screen is hidden, so nothing already visible blinks.
      if (el.getBoundingClientRect().top > innerHeight * 0.92) {
        el.classList.add('mk-wait');
        seen.observe(el);
      }
    }
    return () => seen.disconnect();
  }, [path]);
  return null;
}
