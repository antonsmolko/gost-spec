import { createStore } from '@gost-kit/svelte';
import { logger, type StoreError } from '@gost-kit/common';
import type { RootAction, RootEffect } from './contracts.ts';
import { rootState } from './state.ts';
import { rootReducer } from './reducer.ts';
import { createRootEffector } from './effector.ts';
import { createPageRouter, createApplicationNavigation } from './navigation.ts';

export const reportStoreError = (failure: StoreError<RootAction, RootEffect>): void => {
  // The store supplies a closed set of stages. Keep the original error internal.
  logger.error('[store] Execution failed', { kind: failure.kind });
};
export const createApplicationStore = (
  transport: typeof fetch,
  onError: (failure: StoreError<RootAction, RootEffect>) => void = reportStoreError,
) => {
  const bridge = createPageRouter();
  const navigation = createApplicationNavigation(bridge.router, window.location);
  const store = createStore({
    initState: rootState,
    reducer: rootReducer,
    effector: createRootEffector(transport, navigation),
    onError,
  });

  bridge.bind(store.dispatch);

  return store;
};
