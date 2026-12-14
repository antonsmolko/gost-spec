import assert from 'node:assert/strict';
import test from 'node:test';
import { createApiEffector, type ApiFailure } from '@gost-kit/common';
import {
  createConfigured,
  createPlain,
  input,
  makePublish,
  type AppPaths,
  type Action,
} from './request.types.ts';

for (const configured of [true, false]) {
  for (const override of [false, true]) {
    test(`prepared request: configured=${configured}, override=${override}`, async () => {
      const events: string[] = [];
      let observedRequest: Request | undefined;
      const transport = async (request: Request) => {
        events.push('fetch');

        assert.equal(request, observedRequest);

        assert.equal(request.headers.get('X-Request-Id'), 'request-1');

        assert.equal(request.headers.get('X-CSRF'), '1');

        assert.equal(
          request.headers.get('Origin'),
          configured ? null : 'https://app.example.invalid',
        );

        assert.equal(request.url, 'https://api.example.invalid/reports/one');

        assert.deepEqual(await request.json(), input.body);

        return Response.json(true);
      };
      const controller = new AbortController();
      const options = {
        fetch: override
          ? async () => {
              throw Error('wrong transport');
            }
          : transport,
        onRequest: ({ request }: { request: Request }): undefined => {
          events.push('hook');

          observedRequest = request;

          assert.equal(request.signal.aborted, false);

          assert.equal(request.headers.get('Idempotency-Key'), 'attempt-1');

          request.headers.set('X-Request-Id', 'request-1');
        },
      };
      const requestOptions = {
        signal: controller.signal,
        ...(override ? { fetch: transport } : {}),
      };
      const result = configured
        ? await createConfigured(options).request('post', '/reports/{id}', {
            ...input,
            ...requestOptions,
          })
        : await createPlain(options).request('post', '/reports/{id}', {
            ...input,
            ...requestOptions,
            params: {
              ...input.params,
              header: {
                ...input.params.header,
                Origin: 'https://app.example.invalid',
                'X-CSRF': '1',
              },
            },
          });

      assert.deepEqual(result, { type: 'ok', data: true });

      assert.deepEqual(events, ['hook', 'fetch']);

      controller.abort();

      assert.equal(observedRequest?.signal.aborted, true);
    });
  }
  for (const aborted of [false, true]) {
    test(`hook error skips transport: configured=${configured}, aborted=${aborted}`, async () => {
      let sent = 0;
      const observed: ApiFailure[] = [];
      const controller = new AbortController();

      if (aborted) controller.abort();

      const api = (configured ? createConfigured : createPlain)({
        fetch: async () => {
          sent++;

          return Response.json(true);
        },
        onRequest: () => {
          throw Error('hook');
        },
        onFailure: (failure) => observed.push(failure),
      });
      const result = await api.request('post', '/reports/{id}', {
        ...input,
        params: {
          ...input.params,
          header: {
            ...input.params.header,
            Origin: 'https://app.example.invalid',
            'X-CSRF': '1',
          },
        },
        signal: controller.signal,
      });

      assert.equal(sent, 0);

      assert.ok(result.type === 'error');

      assert.equal(result.error.kind, aborted ? 'aborted' : 'network');

      assert.deepEqual(observed, [result.error]);
    });
  }
}
test('configured operation uses derived schema through the real API handler', async () => {
  const actions: unknown[] = [];
  const api = createConfigured({ fetch: async () => Response.json(true) });

  await createApiEffector<AppPaths, Action>(api).ApiEffect({
    effect: makePublish(),
    dispatch: async (...args) => {
      actions.push(args[0]);
    },
  });

  assert.deepEqual(actions, [
    { action: 'root/PublishedAction', payload: { published: true } },
  ]);
});
