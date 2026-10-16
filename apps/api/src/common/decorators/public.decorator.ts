import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
/** Opt a route out of the global AuthGuard. Routes are authenticated by default. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
