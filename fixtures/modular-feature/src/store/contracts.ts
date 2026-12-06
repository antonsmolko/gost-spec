import type { Paths } from '../shared/api/schema.ts';
import type { AppEffect, ScopedActions } from '@gost-kit/common';
import type { ListState, ListAction } from '../features/users/list/index.ts';
import type {
  CreateState,
  CreateAction,
} from '../features/users/create/index.ts';
import type { Page } from '../shared/navigation/contracts.ts';

export type RootState = {
  'users-list': ListState;
  'users-create': CreateState;
  navigation: { page: Page };
  preferences: { theme: 'dark' | 'light' };
};
export type AppAction =
  | { type: 'NavigateAction'; payload: { to: Page } }
  | { type: 'PageOpenedAction'; payload: { page: Page } }
  | { type: 'SetThemeAction'; payload: { theme: 'dark' | 'light' } };
export type RootAction = ScopedActions<{
  directory: ListAction;
  registration: CreateAction;
  app: AppAction;
}>;
export type RootEffect =
  AppEffect<Paths, RootAction, Page> | { type: 'AlertEffect'; message: string };
