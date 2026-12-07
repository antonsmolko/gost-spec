import { createStore } from './factory';
import { provideStore } from './provider';

export const bootstrapStore = () => {
  return provideStore(createStore());
};
