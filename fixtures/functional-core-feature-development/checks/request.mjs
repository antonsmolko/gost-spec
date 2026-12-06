import assert from 'node:assert/strict';
import test from 'node:test';
import { createApiEffector } from '@gost-kit/common';
import {
  createConfigured,
  createPlain,
  input,
  makePublish,
} from '../dist/checks/request.js';

for (const configured of [true, false]) {
  for (const override of [false, true]) {
    test(`prepared request: configured=${configured}, override=${override}`, async () => {
      const events = [];
      let observedRequest;
      const transport = async (request) => {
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
      const client = (configured ? createConfigured : createPlain)({
        fetch: override
          ? async () => {
              throw Error('wrong transport');
            }
          : transport,
        onRequest: ({ request }) => {
          events.push('hook');
          observedRequest = request;
          assert.equal(request.signal.aborted, false);
          assert.equal(request.headers.get('Idempotency-Key'), 'attempt-1');
          request.headers.set('X-Request-Id', 'request-1');
        },
      });
      const options = configured
        ? input
        : {
            ...input,
            params: {
              ...input.params,
              header: {
                ...input.params.header,
                Origin: 'https://app.example.invalid',
                'X-CSRF': '1',
              },
            },
          };
      assert.deepEqual(
        await client.request('post', '/reports/{id}', {
          ...options,
          signal: controller.signal,
          ...(override ? { fetch: transport } : {}),
        }),
        { type: 'ok', data: true },
      );
      assert.deepEqual(events, ['hook', 'fetch']);
      controller.abort();
      assert.equal(observedRequest.signal.aborted, true);
    });
  }
  for (const aborted of [false, true]) {
    test(`hook error skips transport: configured=${configured}, aborted=${aborted}`, async () => {
      let sent = 0;
      const observed = [];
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
      assert.equal(result.type, 'error');
      assert.equal(result.error.kind, aborted ? 'aborted' : 'network');
      assert.deepEqual(observed, [result.error]);
    });
  }
}
test('configured operation uses derived schema through the real API handler', async () => {
  const actions = [];
  const api = createConfigured({ fetch: async () => Response.json(true) });
  await createApiEffector(api).ApiEffect({
    effect: makePublish(),
    dispatch: async (action) => {
      actions.push(action);
    },
  });
  assert.deepEqual(actions, [
    { action: 'root/PublishedAction', payload: { published: true } },
  ]);
});
