import { createNavigationAdapter } from '@gost-kit/common';
import type { Dependencies } from './contracts.js';

export const createApplicationNavigation = ({ router, location }: Dependencies) =>
  createNavigationAdapter({
    routes: { home: { path: '/' } },
    router,
    location,
  });
