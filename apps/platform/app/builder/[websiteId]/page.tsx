'use client';

import dynamic from 'next/dynamic';
import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '../../../lib/auth';

// The drag-and-drop editor only works in the browser.
const PageBuilder = dynamic(() => import('../../../components/builder/PageBuilder').then((m) => m.PageBuilder), { ssr: false });

export default function BuilderPage() {
  const { websiteId } = useParams<{ websiteId: string }>();
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading || !user) return <main className="auth"><p className="muted">Loading…</p></main>;
  return <PageBuilder websiteId={websiteId} />;
}
