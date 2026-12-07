import { createStore as createShellStore } from '@gost-kit/svelte';
import { rootState } from './fc/state';
import type { RootAction } from './fc/action';
import type { RootEffect } from './fc/effect';
import type { RootState } from './fc/state';

export const createStore = () => {
  return createShellStore<RootState, RootAction, RootEffect>({
    initState: rootState,
    reducer: (state) => {
      return { state, effects: [] };
    },
    effector: async () => {},
  });
};
