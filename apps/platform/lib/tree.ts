/** Parent site -> branch (kind of shop) -> leaf (template), as served by GET /api/catalog/tree. */
export interface Branch {
  id: string;
  label: string;
  description: string;
  templates: Array<{ id: string; name: string; description: string }>;
}
