import { createDispatch, define, reducing } from '@gost-kit/common';
import type { AppAction, AppEffect, AppState, Dependencies } from './app/contracts.js';
import { createApplicationEffector } from './app/effector.js';
import { rootState } from './app/state.js';

const handlers = define.reducer<AppState, AppAction, AppEffect>()({
  SetThemeAction: ({ state, action }) => ({
    state: {
      ...state,
      preferences: { theme: action.payload.theme },
    },
  }),
});
export const reducer = reducing<AppState, AppAction, AppEffect>({ root: handlers });

export const createApplication = (dependencies: Dependencies) => {
  let state = rootState();
  const alerts: string[] = [];
  const errors: unknown[] = [];
  const effector = createApplicationEffector(dependencies, alerts);
  const dispatch = createDispatch({
    readState: () => state,
    writeState: (next: AppState) => {
      state = next;
    },
    reducer,
    effector,
    onError: (error) => {
      errors.push(error);
    },
  });

  return {
    readState: () => state,
    dispatch,
    alerts,
    errors,
  };
};
