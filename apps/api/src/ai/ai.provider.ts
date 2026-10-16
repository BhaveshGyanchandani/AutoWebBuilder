/** Provider-independent text-completion port. The AI only ever returns text we then parse + validate. */
export interface AiProvider {
  readonly name: string;
  /** Returns the model's raw text reply. Throws on transport/API errors. */
  complete(input: { system: string; user: string; maxTokens: number }): Promise<string>;
}

/** DI token; the value is `null` when no AI key is configured (AI features degrade, nothing breaks). */
export const AI_PROVIDER = Symbol('AI_PROVIDER');
