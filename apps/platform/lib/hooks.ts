'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from './api';

export function errorText(e: unknown): string {
  if (e instanceof ApiError) {
    const d = e.details?.map((x) => `${x.path ? x.path + ': ' : ''}${x.message}`).join('; ');
    return d ? `${e.message} — ${d}` : e.message;
  }
  return e instanceof Error ? e.message : 'Something went wrong';
}

/** GET a resource; `reload()` refetches. */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!!path);

  const reload = useCallback(async () => {
    if (!path) return;
    // `loading` starts true and is only cleared, never re-set: background reloads must not unmount the page they refresh.
    try {
      setData(await api<T>(path));
      setError(null);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, error, loading, reload, setData };
}

export const money = (amount: string | number, currency = 'USD') => {
  try {
    return new Intl.NumberFormat('en', { style: 'currency', currency }).format(Number(amount));
  } catch {
    return `${currency} ${amount}`;
  }
};

/** The currency of the owner's newest website; prices are stored without one. */
export function useCurrency(): string {
  const { data } = useApi<Array<{ configuration: { currency?: string } }>>('/websites');
  return data?.[0]?.configuration.currency ?? 'USD';
}
