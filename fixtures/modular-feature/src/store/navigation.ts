import { createNavigationAdapter, type Dispatch, type NavigationLocation, type NavigationRouter } from '@gost-kit/common';
import { enterList } from '../features/users/list/index.ts';
import { enterCreate } from '../features/users/create/index.ts';
import type { RootAction } from './contracts.ts';

export const routes = {
  list: { path: '/users' },
  create: { path: '/users/create' },
};

// Per-instance bridge for this synthetic page switcher, not a real URL router.
export const createPageRouter = () => {
  let dispatch: Dispatch<RootAction> | undefined;
  const open = async (path: string) => {
    if (!dispatch) throw new Error('Page router is not bound to a store');

    const page = path === routes.list.path ? 'list' : path === routes.create.path ? 'create' : undefined;

    if (!page) throw new Error(`Unknown page path: ${path}`);
    await dispatch('app/PageOpenedAction', { page });

    await dispatch(page === 'list' ? enterList() : enterCreate());
  };

  return {
    router: { push: open, replace: open } satisfies NavigationRouter,
    bind(value: Dispatch<RootAction>) {
      if (dispatch) throw new Error('Page router is already bound');
      dispatch = value;
    },
  };
};

export const createApplicationNavigation = (
  router: NavigationRouter,
  location: NavigationLocation,
  allowedDocumentUrls: readonly string[] = [],
) => createNavigationAdapter({ routes, router, location, allowedDocumentUrls });
