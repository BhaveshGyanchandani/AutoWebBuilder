import type { PageContentMap } from './schema';

export interface ThemeConfig {
  primaryColor?: string;
  accentColor?: string;
  fontFamily?: string;
}

/** Business information collected by the builder form; stored in websites.configuration. */
export interface WebsiteSettings {
  companyName: string;
  businessType: string;
  whatTheySell?: string;
  businessGoal?: string;
  logo?: string | null;
  /** ISO 4217 code used for new orders. Defaults to USD. */
  currency?: string;
  theme: ThemeConfig;
}

/** The one object every template receives (docs/TEMPLATES.md). No customer data is hardcoded in templates. */
export interface WebsiteConfig extends WebsiteSettings {
  templateId: string;
  /** page slug -> section -> field -> value */
  content: Record<string, PageContentMap>;
}

export interface TemplateProps {
  config: WebsiteConfig;
}

export interface TemplateMetadata {
  id: string;
  name: string;
  category: 'ecommerce' | 'business' | 'restaurant' | 'portfolio';
  version: string;
  description: string;
  features: string[];
}
