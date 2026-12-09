import { createStore } from '@gost-kit/svelte';
import { logger, type StoreError } from '@gost-kit/common';
import type { RootAction, RootEffect } from './contracts.ts';
import { rootState } from './state.ts';
import { rootReducer } from './reducer.ts';
import { createRootEffector } from './effector.ts';
import { createPageRouter, createApplicationNavigation } from './navigation.ts';

export const reportStoreError = (failure: StoreError<RootAction, RootEffect>): void => {
  if (failure.error instanceof Error) {
    logger.error(failure.error, { kind: failure.kind });
  } else {
    logger.error('Store execution failed', { kind: failure.kind, error: failure.error });
  }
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
