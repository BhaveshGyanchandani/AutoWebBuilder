'use client';

/** A section's colour style, chosen from swatches showing the shop's own colours. */
import { useEffect, useState } from 'react';

const TONES: Array<[string, string]> = [['plain', 'Plain'], ['soft', 'Soft'], ['brand', 'Brand'], ['dark', 'Dark'], ['own1', 'Set A'], ['own2', 'Set B'], ['own3', 'Set C']];

type Colours = Record<string, { bg: string; text: string }>;

/** Asks the canvas what each style really looks like, so Style changes show here too. */
function readColours(): Colours {
  const page = document.querySelector<HTMLIFrameElement>('.builder-canvas iframe:not([sandbox])')?.contentDocument;
  const view = page?.defaultView;
  if (!page || !view) return {};
  const behind = view.getComputedStyle(page.body);
  return Object.fromEntries(
    TONES.map(([tone]) => {
      const probe = page.createElement('div');
      probe.className = `tone-${tone}`;
      page.body.appendChild(probe);
      const style = view.getComputedStyle(probe);
      const clear = style.backgroundColor === 'rgba(0, 0, 0, 0)';
      const colours = { bg: clear ? behind.backgroundColor : style.backgroundColor, text: style.color };
      probe.remove();
      return [tone, colours];
    }),
  );
}

export function ToneField({ value, onChange }: { value?: string; onChange: (tone: string) => void }) {
  const [colours, setColours] = useState<Colours>({});
  useEffect(() => setColours(readColours()), [value]);
  return (
    <div className="builder-image">
      <span id="tone-label">Colour style</span>
      <div className="tone-swatches" role="group" aria-labelledby="tone-label">
        {TONES.map(([tone, name]) => (
          <button key={tone} type="button" aria-pressed={(value || 'plain') === tone} onClick={() => onChange(tone)}>
            <span className="tone-sample" style={{ background: colours[tone]?.bg, color: colours[tone]?.text }}>Aa</span>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
