import type { AiProvider } from '../ai.provider';

interface Opts {
  apiKey: string;
  model?: string;
  timeoutMs: number;
  fetchImpl?: typeof fetch;
}

async function postJson(fetchImpl: typeof fetch, url: string, headers: Record<string, string>, body: unknown, timeoutMs: number) {
  const res = await fetchImpl(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    // Deliberately exclude the response body: provider errors can echo request content.
    throw new Error(`AI provider responded with HTTP ${res.status}`);
  }
  return (await res.json()) as unknown;
}

export class AnthropicProvider implements AiProvider {
  readonly name = 'anthropic';
  constructor(private readonly o: Opts) {}

  async complete({ system, user, maxTokens }: { system: string; user: string; maxTokens: number }): Promise<string> {
    const json = (await postJson(
      this.o.fetchImpl ?? fetch,
      'https://api.anthropic.com/v1/messages',
      { 'x-api-key': this.o.apiKey, 'anthropic-version': '2023-06-01' },
      { model: this.o.model ?? 'claude-haiku-5-5', max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }] },
      this.o.timeoutMs,
    )) as { content?: Array<{ type: string; text?: string }> };
    return (json.content ?? []).filter((b) => b.type === 'text').map((b) => b.text ?? '').join('');
  }
}

export class OpenAiProvider implements AiProvider {
  readonly name = 'openai';
  constructor(private readonly o: Opts) {}

  async complete({ system, user, maxTokens }: { system: string; user: string; maxTokens: number }): Promise<string> {
    const json = (await postJson(
      this.o.fetchImpl ?? fetch,
      'https://api.openai.com/v1/chat/completions',
      { authorization: `Bearer ${this.o.apiKey}` },
      {
        model: this.o.model ?? 'gpt-4o-mini',
        max_tokens: maxTokens,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      },
      this.o.timeoutMs,
    )) as { choices?: Array<{ message?: { content?: string } }> };
    return json.choices?.[0]?.message?.content ?? '';
  }
}
