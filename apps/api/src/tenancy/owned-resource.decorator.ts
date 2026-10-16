import { SetMetadata } from '@nestjs/common';

export const OWNED_RESOURCE_KEY = 'ownedResource';

/** Resource types TenantGuard knows how to ownership-check. Add a model here when it gets routes. */
export type OwnedModel = 'website' | 'page' | 'product' | 'category' | 'media' | 'order' | 'importJob' | 'deployment';

export interface OwnedResourceMeta {
  model: OwnedModel;
  /** Name of the route param holding the resource id. */
  param: string;
}

/**
 * Declares that a route param identifies a tenant-owned record. TenantGuard loads it from the DB
 * and answers 404 unless it belongs to the caller's tenant (404, not 403, so ids of other
 * tenants' records can't be probed). Stack several for nested routes.
 */
export const OwnedResource = (model: OwnedModel, param: string) => (
  target: object,
  key?: string | symbol,
  descriptor?: PropertyDescriptor,
) => {
  const holder = descriptor?.value ?? target;
  const existing: OwnedResourceMeta[] = Reflect.getMetadata(OWNED_RESOURCE_KEY, holder) ?? [];
  SetMetadata(OWNED_RESOURCE_KEY, [...existing, { model, param }])(
    target,
    key as string | symbol,
    descriptor as PropertyDescriptor,
  );
};
