import type { ContentUpdate, PageSchemaDefinition } from '@website-platform/template-contract';
import { validateContentUpdates } from '@website-platform/validation';

/** Extract a JSON object from model text (tolerates ```json fences and leading/trailing prose). */
export function parseJsonObject(text: string): Record<string, unknown> | null {
  const trimmed = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    const parsed: unknown = JSON.parse(trimmed.slice(start, end + 1));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** AI output is untrusted: strip markup and control characters from every string, recursively. */
export function sanitizeValue(v: unknown): unknown {
  if (typeof v === 'string') {
    // eslint-disable-next-line no-control-regex
    return v.replace(/<[^>]*>/g, '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  }
  if (Array.isArray(v)) return v.map(sanitizeValue);
  if (v && typeof v === 'object') {
    return Object.fromEntries(
      Object.entries(v as Record<string, unknown>)
        .filter(([k]) => k !== '__proto__' && k !== 'constructor' && k !== 'prototype')
        .map(([k, val]) => [k, sanitizeValue(val)]),
    );
  }
  return v;
}

/**
 * Turn `{ section: { field: value } }` into updates restricted to `allowed` (section -> fields),
 * dropping anything unknown or invalid individually so one bad field doesn't discard the rest.
 */
export function toValidUpdates(
  raw: Record<string, unknown>,
  schema: PageSchemaDefinition,
  allowed: Record<string, string[]>,
): ContentUpdate[] {
  const out: ContentUpdate[] = [];
  for (const [section, fields] of Object.entries(allowed)) {
    const block = Object.hasOwn(raw, section) ? raw[section] : undefined;
    if (!block || typeof block !== 'object' || Array.isArray(block)) continue;
    for (const field of fields) {
      if (!Object.hasOwn(block, field)) continue;
      const update = { section, field, value: sanitizeValue((block as Record<string, unknown>)[field]) };
      if (validateContentUpdates(schema, [update]).length === 0) out.push(update);
    }
  }
  return out;
}
