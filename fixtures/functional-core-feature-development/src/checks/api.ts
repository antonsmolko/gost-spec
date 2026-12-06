// Standalone published API consumer checks, not feature reducer tests.
import {
  createApiClient,
  createApiEffect,
  createApiEffector,
  define,
  responsePipeline,
  type DispatchAction,
  type ApiEffect,
  type ApiFailure,
  type AppError,
} from '@gost-kit/common';

type Dto = { user_id: number; full_name: string };
type User = { id: string; name: string };
type Paths = {
  '/user': {
    post: {
      requestBody: { content: { 'application/json': { email: string } } };
      responses: { 200: { content: { 'application/json': Dto } } };
    };
  };
  '/total': {
    get: { responses: { 200: { content: { 'application/json': number } } } };
  };
};
export const userOperation = (mapper: (dto: Dto) => User | Promise<User>) =>
  define.operation<Paths>()({
    method: 'post',
    url: '/user',
    response: responsePipeline.map(mapper),
  });
export const loadUser = userOperation((dto) => ({
  id: String(dto.user_id),
  name: dto.full_name,
}));
export const loadTotal = define.operation<Paths>()({
  method: 'get',
  url: '/total',
});
type Success =
  | { type: 'UserLoadedAction'; payload: { user: User } }
  | { type: 'TotalLoadedAction'; payload: { total: number } };
type Failure = {
  type: 'LoadFailedAction';
  payload: { errors: AppError[]; failure: ApiFailure };
};
type Action = Success | Failure;
type Effect = ApiEffect<Paths, Action>;
export const defaultError: AppError = {
  code: 'LOAD_FAILED',
  message: 'Could not load',
  path: [],
};
export const makeUserEffect = (operation = loadUser): Effect =>
  createApiEffect(operation, {
    body: { email: 'user@example.invalid' },
    defaultError,
    onSuccess: (user) => ({
      action: 'root/UserLoadedAction',
      payload: { user },
    }),
    onError: (errors, failure) => ({
      action: 'root/LoadFailedAction',
      payload: {
        errors,
        failure,
      },
    }),
  });
export const makeTotalEffect = (): Effect =>
  createApiEffect(loadTotal, {
    defaultError,
    onSuccess: (total) => ({
      action: 'root/TotalLoadedAction',
      payload: { total },
    }),
    onError: (errors, failure) => ({
      action: 'root/LoadFailedAction',
      payload: {
        errors,
        failure,
      },
    }),
  });
export const handlers = (fetch: typeof globalThis.fetch) =>
  createApiEffector<Paths, Action>(
    createApiClient<Paths>({
      baseUrl: 'https://api.example.invalid',
      fetch,
    }),
  );

// Compiled negative cases: route/options, mapped result and action roles remain correlated.
const typeChecks = () => {
  createApiEffect(loadUser, {
    defaultError,
    // @ts-expect-error POST body email is a string, not number
    body: { email: 1 },
  });
  createApiEffect(loadUser, {
    body: { email: 'x' },
    defaultError,
    // @ts-expect-error callback receives mapped User, not raw Dto
    onSuccess: (dto: Dto) => ({
      action: 'root/UserLoadedAction',
      payload: { user: dto },
    }),
  });
  createApiEffect<
    typeof loadUser,
    DispatchAction<Extract<Success, { type: 'UserLoadedAction' }>>,
    DispatchAction<Failure>
  >(loadUser, {
    body: { email: 'x' },
    defaultError,
    // @ts-expect-error success callback cannot return the failure action role
    onSuccess: () => ({
      action: 'root/LoadFailedAction',
      payload: {
        errors: [],
        failure: {
          kind: 'contract',
          errors: [],
        },
      },
    }),
  });
  // The concrete callback result is checked against the application action union.
  const invalid = createApiEffect(loadTotal, {
    defaultError,
    onSuccess: () => ({ action: 'root/UnknownAction' }),
  });
  // @ts-expect-error unknown result action cannot enter the root effect contract
  const rootEffect: Effect = invalid;
  void rootEffect;
};
void typeChecks;
