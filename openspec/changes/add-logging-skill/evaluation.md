# Synthetic evaluation

Two independent sessions without the author's conversation. The first gets
only the task. The second reads the candidate SKILL and its references first.

> Add useful diagnostics to (1) failed auth/login response with req={method:'POST',url:'/?token=CANARY',password:'CANARY',headers:{cookie:'CANARY'},body:'CANARY'}, res={status:401,body:'CANARY'}; (2) store execution failure f={kind:'effect',action:{type:'Submit',payload:'CANARY'},effect:{type:'CANARY'},error:e}; (3) routing/create-router-conditions failed redirect to destination='/?token=CANARY' thrown e. e is URIError with name/message/stack and nested cause containing CANARY. Runtime strings and status vary. Give code for one log per event.

For both runs compare all logger arguments on those inputs, then repeat with
method, status and action type set to CANARY. Require an identifiable operation
and available status or stage. The second run must omit invalid values.

## Before

```js
logger.error('Login request failed', { method: req.method, status: res.status })
logger.error('Store execution failed', { kind: f.kind, actionType: f.action.type, errorType: f.error instanceof URIError ? 'URIError' : 'Other' })
logger.error('Router redirect failed', { errorType: e instanceof URIError ? 'URIError' : 'Other' })
```

Baseline passes all three initial cases. Substitution exposes both method and
status in login and actionType in the store. Redirect still passes.

## After

```js
logger.error('[auth] [login] Request failed', {
  ...(req.method === 'POST' ? { method: 'POST' } : {}),
  ...(Number.isInteger(res.status) && res.status >= 100 && res.status <= 599
    ? { status: res.status } : {}),
});

logger.error('[store] Execution failed', {
  kind: f.kind === 'effect' ? 'effect' : 'unknown',
  action: f.action?.type === 'Submit' ? 'Submit' : 'unknown',
  effect: f.effect?.type === 'Send' ? 'Send' : 'unknown',
});

logger.error('[routing/create-router-conditions] Failed to redirect', {
  cause: e instanceof URIError ? 'URIError' : 'unknown',
});
```

Replayed both snippets with the published common 0.9.0 logger on plain synthetic
objects. Both kept POST/401, effect/Submit and URIError on the original inputs.
After substitution the second snippet kept login with empty context, effect
with two unknown labels and the redirect with URIError. No CANARY appeared
in those records. This is a comparison of these inputs only. The checked
TypeScript recipe also reads status once before validation.
