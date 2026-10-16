import { z } from 'zod';
import {
  FIELD_TYPES,
  type ContentUpdate,
  type FieldType,
  type PageSchemaDefinition,
} from '@website-platform/template-contract';

// ---- Limits (content is untrusted: manual edits today, AI output in Step 7) ----
const MAX_STRING = 5000;
const MAX_JSON_CHARS = 20_000;
const MAX_JSON_DEPTH = 4;
const MAX_URL = 2048;
export const MAX_UPDATES_PER_REQUEST = 50;

const identifier = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/;

/** Structural schema definition stored in page_schemas.schema. */
export const pageSchemaDefinitionSchema = z.object({
  page: z.string().regex(identifier),
  sections: z.record(z.string().regex(identifier), z.record(z.string().regex(identifier), z.enum(FIELD_TYPES))),
});

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

function checkJson(value: unknown, depth: number): string | null {
  if (depth > MAX_JSON_DEPTH) return 'is nested too deeply';
  if (value === null || typeof value === 'boolean') return null;
  if (typeof value === 'number') return Number.isFinite(value) ? null : 'must be a finite number';
  if (typeof value === 'string') {
    if (value.length > MAX_STRING) return `contains text longer than ${MAX_STRING} characters`;
    return CONTROL_CHARS.test(value) ? 'contains control characters' : null;
  }
  if (Array.isArray(value)) {
    for (const v of value) {
      const err = checkJson(v, depth + 1);
      if (err) return err;
    }
    return null;
  }
  if (typeof value === 'object') {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return 'contains a forbidden key';
      const err = checkJson(v, depth + 1);
      if (err) return err;
    }
    return null;
  }
  return 'contains an unsupported value';
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Returns an error message, or null if `value` is acceptable for `type`. */
export function validateFieldValue(type: FieldType, value: unknown): string | null {
  switch (type) {
    case 'string':
      if (typeof value !== 'string') return 'must be a string';
      return checkJson(value, 0);
    case 'number':
      return typeof value === 'number' && Number.isFinite(value) ? null : 'must be a number';
    case 'boolean':
      return typeof value === 'boolean' ? null : 'must be a boolean';
    case 'media': {
      if (!isPlainObject(value)) return 'must be an object like { url, alt? }';
      const keys = Object.keys(value);
      if (keys.some((k) => k !== 'url' && k !== 'alt')) return 'may only contain url and alt';
      const { url, alt } = value;
      if (typeof url !== 'string' || url.length === 0 || url.length > MAX_URL) return 'url must be a non-empty string';
      // Only http(s) or site-relative URLs: never javascript:, data: (Base64 images), etc.
      if (!/^(https?:\/\/|\/(?!\/))/i.test(url) || CONTROL_CHARS.test(url) || /\s/.test(url)) {
        return 'url must be an http(s) or relative URL';
      }
      if (alt !== undefined && (typeof alt !== 'string' || alt.length > 300)) return 'alt must be a string up to 300 characters';
      return null;
    }
    case 'array':
    case 'object': {
      if (type === 'array' ? !Array.isArray(value) : !isPlainObject(value)) return `must be ${type === 'array' ? 'an array' : 'an object'}`;
      if (Array.isArray(value) && value.length > 50) return 'may contain at most 50 items';
      const err = checkJson(value, 0);
      if (err) return err;
      return JSON.stringify(value).length > MAX_JSON_CHARS ? 'is too large' : null;
    }
    default:
      return 'has an unsupported field type';
  }
}

export interface ContentIssue {
  path: string;
  message: string;
}

/** Validates updates against a page schema. Unknown sections/fields are rejected, never ignored. */
export function validateContentUpdates(schema: PageSchemaDefinition, updates: ContentUpdate[]): ContentIssue[] {
  const issues: ContentIssue[] = [];
  updates.forEach((u, i) => {
    const path = `updates.${i}`;
    const fields = Object.hasOwn(schema.sections, u.section) ? schema.sections[u.section] : undefined;
    if (!fields) {
      issues.push({ path: `${path}.section`, message: `Unknown section "${u.section}"` });
      return;
    }
    const type = Object.hasOwn(fields, u.field) ? fields[u.field] : undefined;
    if (!type) {
      issues.push({ path: `${path}.field`, message: `Unknown field "${u.section}.${u.field}"` });
      return;
    }
    const err = validateFieldValue(type, u.value);
    if (err) issues.push({ path: `${path}.value`, message: `${u.section}.${u.field} ${err}` });
  });
  return issues;
}

// ---- Request body for PATCH /websites/:id/pages/:pageId/content ----
const key = z.string().regex(identifier);

const sectionLevel = z
  .object({ section: key, updates: z.record(key, z.unknown()) })
  .strict()
  .transform((b): ContentUpdate[] =>
    Object.entries(b.updates).map(([field, value]) => ({ section: b.section, field, value })),
  );

const fieldLevel = z
  .object({ section: key, field: key, value: z.unknown() })
  .strict()
  .refine((b) => Object.hasOwn(b, 'value'), 'value is required')
  .transform((b): ContentUpdate[] => [{ section: b.section, field: b.field, value: b.value }]);

/** Accepts the section-level or field-level shape from docs/DATABASE.md sections 9-10; yields ContentUpdate[]. */
export const contentPatchSchema = z
  .union([sectionLevel, fieldLevel])
  .refine((u) => u.length > 0, 'No updates provided')
  .refine((u) => u.length <= MAX_UPDATES_PER_REQUEST, `At most ${MAX_UPDATES_PER_REQUEST} updates per request`);
