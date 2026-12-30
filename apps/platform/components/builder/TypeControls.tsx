'use client';

/** Font, size, weight and the rest, for headlines, headings, text and buttons. */
import { FONTS, TYPE_CHOICES, TYPE_SIZES, TYPE_TARGETS, type TypeChoice, type TypeSet, type TypeTarget, type TypeValue } from '@website-platform/templates/dist/builder/type';

export function TypeControls({ value, onChange }: { value: TypeSet; onChange: (next: TypeSet) => void }) {
  const set = (target: TypeTarget, key: keyof TypeValue, next: string | number | null) => {
    const own: Record<string, unknown> = { ...value[target], [key]: next };
    if (next === '' || next === null) delete own[key];
    const all = { ...value, [target]: own as TypeValue };
    if (!Object.keys(own).length) delete all[target];
    onChange(all);
  };

  return (
    <div className="type-controls">
      {(Object.keys(TYPE_TARGETS) as TypeTarget[]).map((target) => {
        const own = value[target] ?? {};
        const name = TYPE_TARGETS[target];
        return (
          <details key={target}>
            <summary>{name}{value[target] ? ' •' : ''}</summary>
            <label>
              Font
              <select aria-label={`${name}: font`} value={own.font ?? ''} onChange={(e) => set(target, 'font', e.target.value)}>
                <option value="">Default</option>
                {Object.entries(FONTS).map(([key, f]) => <option key={key} value={key}>{f.label}</option>)}
              </select>
            </label>
            <label>
              Size (pixels)
              <input type="number" aria-label={`${name}: size`} min={TYPE_SIZES[target].min} max={TYPE_SIZES[target].max} placeholder="auto" value={own.size ?? ''} onChange={(e) => set(target, 'size', e.target.value === '' ? null : Math.min(TYPE_SIZES[target].max, Number(e.target.value)))} />
            </label>
            {(Object.keys(TYPE_CHOICES) as TypeChoice[]).map((key) => (
              <label key={key}>
                {TYPE_CHOICES[key].label}
                <select aria-label={`${name}: ${TYPE_CHOICES[key].label}`} value={own[key] ?? ''} onChange={(e) => set(target, key, e.target.value)}>
                  <option value="">Default</option>
                  {Object.entries(TYPE_CHOICES[key].options).map(([v, text]) => <option key={v} value={v}>{text}</option>)}
                </select>
              </label>
            ))}
          </details>
        );
      })}
    </div>
  );
}
