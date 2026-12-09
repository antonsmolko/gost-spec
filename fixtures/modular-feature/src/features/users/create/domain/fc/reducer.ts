import { createApiEffect, define } from '@gost-kit/common';
import type { RootEffect, RootState } from '../../../../../store/contracts.ts';
import { createUser } from '../../data/api/create-user.ts';
import type { CreateAction } from './action.ts';
import { createState, type CreateState } from './state.ts';

export const createReducer = define.reducer<
  CreateState,
  CreateAction,
  RootEffect,
  RootState
>()({
  EnterAction: () => ({ state: createState() }),
  NameChangedAction: ({ state, action }) => ({
    state: {
      ...state,
      name: action.payload.name,
    },
  }),
  SubmitAction: ({ state }) => {
    const name = state.name.trim();

    if (!name)
      return {
        state: {
          ...state,
          status: 'error',
          errors: [
            {
              code: 'NAME_REQUIRED',
              message: 'Name is required',
              path: ['name'],
            },
          ],
        },
      };

    return {
      state: {
        ...state,
        status: 'loading',
        errors: [],
      },
      effects: createApiEffect(createUser, {
        body: { name },
        defaultError: {
          code: 'CREATE_FAILED',
          message: 'Could not create user',
          path: [],
        },
        onSuccess: (user) => ({
          action: 'registration/CreatedAction',
          payload: { user },
        }),
        onError: (errors) => ({
          action: 'registration/FailedAction',
          payload: { errors },
        }),
      }),
    };
  },
  CreatedAction: ({ state, action }) => ({
    state: {
      ...state,
      status: 'ready',
      created: action.payload.user,
      errors: [],
    },
    effects: {
      type: 'NavigateEffect',
      target: 'list',
    },
  }),
  FailedAction: ({ state, action }) => ({
    state: {
      ...state,
      status: 'error',
      errors: action.payload.errors,
    },
  }),
});
