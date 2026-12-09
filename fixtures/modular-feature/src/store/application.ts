// Non-Svelte integration harness: real common dispatch + existing app handlers.
import { createDispatch, type ApiClientOptions } from '@gost-kit/common';
import { rootState } from './state.ts';
import { rootReducer } from './reducer.ts';
import { createRootEffector } from './effector.ts';
import type { RootState } from './contracts.ts';
import { createPageRouter, createApplicationNavigation } from './navigation.ts';

export const createApplication = (
  transport: typeof fetch,
  onFailure?: ApiClientOptions['onFailure'],
) => {
  let state = rootState();
  const errors: unknown[] = [];
  const alerts: string[] = [];
  const bridge = createPageRouter();
  const navigation = createApplicationNavigation(bridge.router, {
    origin: 'https://app.example.invalid',
    assign: () => { throw new Error('Unexpected document navigation'); },
    replace: () => { throw new Error('Unexpected document navigation'); },
  });
  const dispatch = createDispatch({
    readState: () => state,
    writeState: (next: RootState) => {
      state = next;
    },
    reducer: rootReducer,
    effector: createRootEffector(transport, navigation, onFailure, (message) => alerts.push(message)),
    onError: (error) => {
      errors.push(error);
    },
  });

  bridge.bind(dispatch);

  return {
    get state() {
      return state;
    },
    dispatch,
    errors,
    alerts,
  };
};
