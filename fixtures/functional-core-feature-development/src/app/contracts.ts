import type { ApiEffect as CommonApiEffect, AppEffect as CommonAppEffect, NavigationRouter, NavigationLocation, ScopedActions } from '@gost-kit/common';
import type { Paths } from './api.js';

// Existing synthetic application contracts; inputs to the skill evaluation.
// The effect itself is the real published library contract.
export type { AppError as ApiError } from '@gost-kit/common';
export type StaffMember = { id: string; name: string };
export type Dependencies = {
  fetch: typeof globalThis.fetch;
  router: NavigationRouter;
  location: NavigationLocation;
};
export type AppState = { preferences: { theme: string }; audit: { marker: string } };
export type AppAction = ScopedActions<{
  root: { type: 'SetThemeAction'; payload: { theme: string } };
}>;
export type ApiEffect = CommonApiEffect<Paths, AppAction>;
export type AppEffect = CommonAppEffect<Paths, AppAction, 'home'> | { type: 'AlertEffect'; message: string };
