import {
  createApiClient,
  createAppEffector,
  define,
  effecting,
  guard,
  type AppError,
  type ApiClientOptions,
  type NavigationAdapter,
} from '@gost-kit/common';
import type { Paths } from '../shared/api/schema.ts';
import type { Page } from '../shared/navigation/contracts.ts';
import type { RootAction, RootEffect } from './contracts.ts';

const mapErrors = (body: unknown): AppError[] => {
  if (!guard.record(body) || !guard.array(body.errors)) return [];

  return body.errors.filter(
    (item): item is AppError =>
      guard.record(item) &&
      guard.string(item.code) &&
      guard.string(item.message) &&
      guard.array(item.path) &&
      item.path.every(guard.string),
  );
};
export const createRootEffector = (
  transport: typeof fetch,
  navigation: NavigationAdapter<Page>,
  onFailure?: ApiClientOptions['onFailure'],
  onAlert: (message: string) => void = (message) => console.info(message),
) => {
  const api = createApiClient<Paths>({
    baseUrl: 'https://api.example.invalid',
    fetch: transport,
    mapErrors,
    onFailure,
  });
  const sharedHandlers = createAppEffector<Paths, RootAction, Page>({ api, navigation });
  const customHandlers = define.effector<RootAction, Extract<RootEffect, { type: 'AlertEffect' }>>({
    AlertEffect: async ({ effect }) => { onAlert(effect.message); },
  });

  return effecting<
    RootAction,
    RootEffect,
    readonly [typeof sharedHandlers, typeof customHandlers]
  >(sharedHandlers, customHandlers);
};
