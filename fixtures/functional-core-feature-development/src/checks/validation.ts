// Public common 0.8 consumer: validation, mapping and observation boundaries.
import {
  appError,
  createApiClient,
  createApiEffect,
  createApiEffector,
  define,
  guard,
  responsePipeline,
  type ApiEffect,
  type ApiFailure,
  type AppError,
  type ApiClientOptions,
  type ApiResponseValidator,
} from '@gost-kit/common';

type Dto = { full_name: string };
type User = { name: string };
type Paths = {
  '/user': {
    get: { responses: { 200: { content: { 'application/json': Dto } } } };
  };
};
export const fieldError = appError({
  code: 'INVALID_NAME',
  message: 'Expected a name',
  path: ['full_name'],
});
export const validateUser: ApiResponseValidator = (value) =>
  guard.record(value) && guard.string(value.full_name) ? [] : [fieldError];
export const validatedOperation = (
  validate: ApiResponseValidator = validateUser,
  mapper: (dto: Dto) => User | Promise<User> = (dto) => ({
    name: dto.full_name,
  }),
) =>
  define.operation<Paths>()({
    method: 'get',
    url: '/user',
    response: responsePipeline.validate(validate).map(mapper),
  });
export const validationOnly = define.operation<Paths>()({
  method: 'get',
  url: '/user',
  response: responsePipeline.validate(validateUser),
});
export const passthrough = define.operation<Paths>()({
  method: 'get',
  url: '/user',
});
export const mapped = define.operation<Paths>()({
  method: 'get',
  url: '/user',
  response: responsePipeline.map((dto) => ({ name: dto.full_name })),
});
type Action =
  | { type: 'ReceivedAction'; payload: { data: User | Dto } }
  | {
      type: 'FailedAction';
      payload: { errors: AppError[]; failure: ApiFailure };
    };
type Effect = ApiEffect<Paths, Action>;
const defaultError = appError({
  code: 'LOAD_FAILED',
  message: 'Could not load',
});
const onError = (errors: AppError[], failure: ApiFailure) =>
  ({
    action: 'root/FailedAction',
    payload: {
      errors,
      failure,
    },
  }) as const;
export const makeValidated = (operation = validatedOperation()): Effect =>
  createApiEffect(operation, {
    defaultError,
    onError,
    onSuccess: (data) => ({
      action: 'root/ReceivedAction',
      payload: { data },
    }),
  });
export const makeValidationOnly = (): Effect =>
  createApiEffect(validationOnly, {
    defaultError,
    onError,
    onSuccess: (data) => ({
      action: 'root/ReceivedAction',
      payload: { data },
    }),
  });
export const makeMapped = (): Effect =>
  createApiEffect(mapped, {
    defaultError,
    onError,
    onSuccess: (data) => ({
      action: 'root/ReceivedAction',
      payload: { data },
    }),
  });
export const makeDto = () =>
  createApiEffect(passthrough, {
    defaultError,
    onError,
    onSuccess: (data) => ({ action: 'root/ReceivedAction', payload: { data } }),
  });
export const validationHandlers = (
  fetch: typeof globalThis.fetch,
  onFailure?: ApiClientOptions['onFailure'],
) =>
  createApiEffector<Paths, Action>(
    createApiClient<Paths>({
      baseUrl: 'https://api.example.invalid',
      fetch,
      onFailure,
    }),
  );

// Keep raw schema vs mapped result, synchronous validation and exclusive options explicit.
const types = () => {
  createApiEffect(validationOnly, {
    defaultError,
    onSuccess: (data) => {
      data.full_name;
      // @ts-expect-error validation-only does not invent a mapped name
      data.name;
      return {
        action: 'root/ReceivedAction',
        payload: { data },
      };
    },
  });
  // @ts-expect-error validator contract is synchronous AppError[]
  responsePipeline.validate(async () => []);
  createApiEffect(validationOnly, {
    defaultError,
    // @ts-expect-error route metadata belongs to the operation, not options
    method: 'get',
  });
};
void types;
