'use client';

import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { errorText } from '../lib/hooks';

declare global {
  interface Window {
    google?: {
      accounts: { id: { initialize(o: { client_id: string; callback: (r: { credential: string }) => void }): void; renderButton(el: HTMLElement, o: Record<string, unknown>): void } };
    };
  }
}

/** Google's own sign-in button. The ID token it returns is verified by the API. */
export function GoogleButton({ onSignedIn }: { onSignedIn?: () => void }) {
  const { loginWithGoogle } = useAuth();
  const box = useRef<HTMLDivElement>(null);
  const [clientId, setClientId] = useState<string | null | undefined>(undefined);
  const [error, setError] = useState('');

  useEffect(() => {
    api<{ clientId: string | null }>('/auth/google/config').then((c) => setClientId(c.clientId)).catch(() => setError('Google sign-in is not available right now.'));
  }, []);

  useEffect(() => {
    if (!clientId) return;
    const render = () => {
      if (!window.google || !box.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (r) => {
          setError('');
          loginWithGoogle(r.credential).then(onSignedIn).catch((e) => setError(errorText(e)));
        },
      });
      window.google.accounts.id.renderButton(box.current, { theme: 'outline', size: 'large', text: 'continue_with', width: 320 });
    };
    if (window.google) return render();
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = render;
    script.onerror = () => setError('Could not load Google sign-in.');
    document.head.appendChild(script);
  }, [clientId, loginWithGoogle, onSignedIn]);

  return (
    <div>
      <div ref={box} />
      {clientId === null && <p className="muted">Google sign-in is not set up yet (add GOOGLE_CLIENT_ID to .env).</p>}
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  );
}
