// Executable alternatives; the production list/create operations keep validation + mapping.
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createApiClient,
  createApiEffect,
  createApiEffector,
  defineApiOperation,
  responsePipeline,
  type ApiEffect,
  type AppError,
} from '@gost-kit/common';
import {
  mapUser,
  validateUsers,
  type User,
  type UserDto,
} from '../src/features/users/common/index.ts';
import type { Paths } from '../src/shared/api/schema.ts';

const dtoOnly = defineApiOperation<Paths>()({
  method: 'get',
  url: '/users',
  response: responsePipeline.validate(validateUsers),
});
const mapperOnly = defineApiOperation<Paths>()({
  method: 'get',
  url: '/users',
  mapResponse: (rows: UserDto[]) => rows.map(mapUser),
});
type Operation = typeof dtoOnly | typeof mapperOnly;
type Action =
  | { type: 'ReceivedAction'; payload: { rows: UserDto[] | User[] } }
  | { type: 'FailedAction'; payload: { errors: AppError[] } };
type Effect = ApiEffect<Operation, Action, Action>;
const defaultError = {
  code: 'LOAD_FAILED',
  message: 'Could not load',
  path: [],
};
const errorAction = (errors: AppError[]) =>
  ({
    action: 'root/FailedAction',
    payload: { errors },
  }) as const;
const modes: { name: string; effect: Effect; expected: UserDto[] | User[] }[] = [
  {
    name: 'validation-only keeps the DTO',
    effect: createApiEffect(dtoOnly, {
      defaultError,
      onError: errorAction,
      onSuccess: (rows) => ({
        action: 'root/ReceivedAction',
        payload: { rows },
      }),
    }),
    expected: [
      {
        user_id: '1',
        full_name: 'Ada',
      },
    ],
  },
  {
    name: 'legacy mapper-only returns domain entities',
    effect: createApiEffect(mapperOnly, {
      defaultError,
      onError: errorAction,
      onSuccess: (rows) => ({
        action: 'root/ReceivedAction',
        payload: { rows },
      }),
    }),
    expected: [
      {
        id: '1',
        name: 'Ada',
      },
    ],
  },
];
for (const { name, effect, expected } of modes) {
  test(name, async () => {
    const actions: unknown[] = [];
    const api = createApiClient<Paths>({
      baseUrl: 'https://api.example.invalid',
      fetch: async () =>
        Response.json([
          {
            user_id: '1',
            full_name: 'Ada',
          },
        ]),
    });
    await createApiEffector<Paths, Action, Operation>(api).ApiEffect({
      effect,
      dispatch: async (...args) => {
        actions.push(args[0]);
      },
    });
    assert.deepEqual(actions, [
      {
        action: 'root/ReceivedAction',
        payload: { rows: expected },
      },
    ]);
  });
}
