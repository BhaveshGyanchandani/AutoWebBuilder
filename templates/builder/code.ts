/**
 * Owner-written CSS for one block. Full rules are accepted, but every selector is rewritten to sit
 * under that block's class and every value is re-checked, so the code cannot restyle the rest of the
 * site, load a file or close the <style> tag. The output is rebuilt from the accepted pieces only.
 * Browser-safe.
 */
import { safeDeclarations } from './design';

export const CODE_LIMIT = 12_000;

/** Splits on commas that are not inside brackets or quotes; null if those do not pair up. */
export function selectorList(text: string): string[] | null {
  const parts: string[] = [];
  const open: string[] = [];
  let quote = '';
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '(' || c === '[') open.push(c === '(' ? ')' : ']');
    else if (c === ')' || c === ']') {
      if (open.pop() !== c) return null;
    } else if (c === ',' && !open.length) {
      parts.push(text.slice(from, i));
      from = i + 1;
    }
  }
  return quote || open.length ? null : [...parts, text.slice(from)].map((p) => p.trim());
}

/** True when the first step away from the block goes to a neighbour, which is outside it. */
function leavesBlock(rest: string): boolean {
  let depth = 0;
  let quote = '';
  for (let i = 0; i < rest.length; i++) {
    const c = rest[i]!;
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (!depth && /[\s>+~]/.test(c)) return /^\s*[+~]/.test(rest.slice(i));
  }
  return false;
}

/** `&` is the block itself; anything else is looked for inside the block. */
function scoped(selector: string, scope: string): string | null {
  if (!/^[\w\s.#:>+~*()[\]="',&^$|-]+$/.test(selector) || /^[+~]/.test(selector) || selector.indexOf('&', 1) !== -1) return null;
  if (selector.startsWith('&') && !/^&($|[\s.#:[>+~])/.test(selector)) return null;
  const rest = selector.startsWith('&') ? selector.slice(1) : ` ${selector}`;
  return leavesBlock(rest) ? null : `${scope}${rest}`;
}

export function scopeCss(code: unknown, scope: string): { css: string; skipped: string[] } {
  const skipped: string[] = [];
  const short = (text: string) => (text.length > 60 ? `${text.slice(0, 60)}…` : text);

  function rules(source: string, nested: boolean): string {
    let out = '';
    let at = 0;
    while (at < source.length) {
      const brace = source.indexOf('{', at);
      if (brace === -1) {
        const left = source.slice(at).trim();
        if (left) skipped.push(`${short(left)} (needs { and })`);
        break;
      }
      let depth = 1;
      let end = brace + 1;
      for (; end < source.length && depth; end++) depth += source[end] === '{' ? 1 : source[end] === '}' ? -1 : 0;
      let head = source.slice(at, brace).trim();
      const body = source.slice(brace + 1, depth ? end : end - 1);
      at = end;
      // Statements such as @import end in a semicolon before the next rule.
      const semi = head.lastIndexOf(';');
      if (semi !== -1) {
        skipped.push(short(head.slice(0, semi + 1).trim()));
        head = head.slice(semi + 1).trim();
      }
      if (head.startsWith('@')) {
        if (!nested && /^@media[\s\w():,.-]+$/i.test(head)) {
          const inner = rules(body, true);
          if (inner) out += `${head}{${inner}}`;
        } else skipped.push(`${short(head)} (only @media is allowed)`);
        continue;
      }
      const selectors = (selectorList(head) ?? []).map((s) => scoped(s, scope));
      if (!selectors.length || selectors.some((s) => s === null)) {
        skipped.push(`${short(head)} (selector not allowed)`);
        continue;
      }
      const declarations = safeDeclarations(body, CODE_LIMIT);
      for (const d of body.split(';').map((x) => x.trim()).filter(Boolean)) {
        if (!safeDeclarations(d)) skipped.push(short(d));
      }
      if (declarations) out += `${selectors.join(',')}{${declarations}}`;
    }
    return out;
  }

  const source = typeof code === 'string' ? code.slice(0, CODE_LIMIT).replace(/\/\*[\s\S]*?(\*\/|$)/g, ' ') : '';
  return { css: rules(source, false), skipped };
}
