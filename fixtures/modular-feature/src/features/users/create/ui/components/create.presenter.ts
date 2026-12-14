import { appErrors } from '@gost-kit/common';
import type { CreateState } from '../../domain/fc/state.ts';

export type CreateView = {
  name: string;
  disabled: boolean;
  failed: boolean;
  error: string;
  nameError: string;
  formError: string;
  button: string;
};
export const createPresenter = ({ input }: { input: CreateState }): CreateView => ({
  name: input.name,
  disabled: input.status === 'loading',
  failed: input.status === 'error',
  error: appErrors
    .getMessages({
      errors: input.errors,
      path: [],
      match: 'prefix',
    })
    .join('; '),
  nameError:
    appErrors.getMessage({
      errors: input.errors,
      path: ['name'],
    }) ?? '',
  formError:
    appErrors.getMessage({
      errors: input.errors,
      path: [],
    }) ?? '',
  button: input.status === 'loading' ? 'Saving' : 'Save user',
});
