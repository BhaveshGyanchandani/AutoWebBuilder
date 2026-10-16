// The contract between page schemas (stored in page_schemas.schema), the API that validates
// content against them, and the templates that render it. See docs/DATABASE.md sections 6, 14.

export const FIELD_TYPES = ['string', 'number', 'boolean', 'media', 'array', 'object'] as const;
export type FieldType = (typeof FIELD_TYPES)[number];

/** `{ page: "home", sections: { hero: { title: "string", image: "media" } } }` */
export interface PageSchemaDefinition {
  page: string;
  sections: Record<string, Record<string, FieldType>>;
}

/** One field-level change. Section-level updates are just several of these. */
export interface ContentUpdate {
  section: string;
  field: string;
  value: unknown;
}

/** Image reference. `url` points at object storage (never Base64, DECISIONS 005). */
export interface MediaValue {
  url: string;
  alt?: string;
}

/** Section -> field -> value, i.e. the shape templates render from. */
export type PageContentMap = Record<string, Record<string, unknown>>;
