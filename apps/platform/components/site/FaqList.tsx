'use client';

import { useState } from 'react';
import { useDebounced } from '../../lib/debounce';

export function FaqList({ questions, search }: { questions: ReadonlyArray<readonly [string, string]>; search?: boolean }) {
  const [text, setText] = useState('');
  const query = useDebounced(text.trim().toLowerCase());
  const shown = questions.filter(([q, a]) => `${q} ${a}`.toLowerCase().includes(query));
  return (
    <div className="mk-faq">
      {search && <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search the questions" aria-label="Search the questions" />}
      {shown.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      {!shown.length && <p className="mk-empty" role="status">No question matches. Ask us on the contact page.</p>}
    </div>
  );
}
