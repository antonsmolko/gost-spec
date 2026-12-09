// Application-owned request configuration, independent of feature reducers.
import {
  createApiClient,
  createApiEffect,
  define,
  type ApiClientOptions,
  type ApiEffect,
  type ApiPaths,
} from '@gost-kit/common';

export type Paths = {
  '/reports/{id}': {
    post: {
      parameters: {
        path: { id: string };
        header: { Origin: string; 'X-CSRF': '1'; 'Idempotency-Key': string };
      };
      requestBody: { content: { 'application/json': { published: boolean } } };
      responses: { 200: { content: { 'application/json': boolean } } };
    };
  };
};
export const config = define.config<Paths>()({
  headers: { 'x-csrf': '1' },
  environmentHeaders: { post: ['Origin'] },
});
export type AppPaths = ApiPaths<typeof config>;
export const publish = define.operation<AppPaths>()({
  method: 'post',
  url: '/reports/{id}',
});
export const createConfigured = (
  options: Omit<ApiClientOptions, 'baseUrl' | 'headers'>,
) =>
  createApiClient(config, {
    baseUrl: 'https://api.example.invalid',
    ...options,
  });
export const createPlain = (options: Omit<ApiClientOptions, 'baseUrl'>) =>
  createApiClient<Paths>({
    baseUrl: 'https://api.example.invalid',
    ...options,
  });
export const input = {
  params: { path: { id: 'one' }, header: { 'Idempotency-Key': 'attempt-1' } },
  body: { published: true },
};
export type Action = {
  type: 'PublishedAction';
  payload: { published: boolean };
};
export const makePublish = () =>
  createApiEffect(publish, {
    ...input,
    defaultError: {
      code: 'PUBLISH_FAILED',
      message: 'Could not publish',
      path: [],
    },
    onSuccess: (published) => ({
      action: 'root/PublishedAction',
      payload: { published },
    }),
  });
// The derived schema and action union are also the root handler/effect inputs.
const example: ApiEffect<AppPaths, Action> = makePublish();

void example;

// Compiled constraints; these calls do not execute in runtime probes.
const types = () => {
  const api = createConfigured({});

  createConfigured({
    // @ts-expect-error configured headers belong to config, not client options
    headers: { 'X-Extra': 'lost' },
  });

  void api.request('post', '/reports/{id}', input);

  void api.request('post', '/reports/{id}', {
    // @ts-expect-error the unrelated required header is not supplied by config
    params: { path: { id: 'one' } },
    body: input.body,
  });

  void api.request('post', '/reports/{id}', {
    // @ts-expect-error path remains required
    params: { header: input.params.header },
    body: input.body,
  });

  // @ts-expect-error body remains required
  void api.request('post', '/reports/{id}', { params: input.params });

  // @ts-expect-error plain clients retain Origin and X-CSRF requirements
  void createPlain({}).request('post', '/reports/{id}', input);

  const incompatible = define.config<Paths>()({
    headers: { 'X-CSRF': '2' },
    environmentHeaders: { post: ['Origin'] },
  });

  // Configuration accepts the string; it does not make X-CSRF optional.
  void createApiClient(incompatible, {
    baseUrl: 'https://api.example.invalid',
  }).request(
    'post',
    '/reports/{id}',
    // @ts-expect-error an incompatible configured value does not satisfy the header
    input,
  );

  createApiEffect(publish, {
    // @ts-expect-error effects retain required request headers
    params: { path: { id: 'one' } },
    body: input.body,
    defaultError: { code: 'FAILED', message: 'failed', path: [] },
  });

  createConfigured({
    // @ts-expect-error request hooks must be synchronous
    onRequest: async () => {},
  });

  createPlain({
    // @ts-expect-error a hook cannot return a replacement Request
    onRequest: () => new Request('https://api.example.invalid'),
  });
};

void types;
