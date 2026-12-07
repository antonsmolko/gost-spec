import { createContext } from 'svelte';
import type { createStore } from './factory';

export type RootStore = ReturnType<typeof createStore>;

export const [useStore, provideStore] = createContext<RootStore>();
