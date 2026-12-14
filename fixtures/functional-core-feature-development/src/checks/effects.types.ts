import { createAppEffector, createApiClient, createApiEffector, type DispatchActionEffect, type NavigateEffect } from '@gost-kit/common';
import type { AppAction, AppEffect } from '../app/contracts.js';
import type { Paths } from '../app/api.js';
import { createApplicationNavigation } from '../app/navigation.js';

const api = createApiClient<Paths>({ baseUrl: 'https://api.example.invalid' });
const navigation = createApplicationNavigation({
  fetch,
  router: { push: async () => {}, replace: async () => {} },
  location: { origin: 'https://app.example.invalid', assign: () => {}, replace: () => {} },
});

createAppEffector<Paths, AppAction, 'home'>({ api, navigation });

createApiEffector<Paths, AppAction>(api); // API-only composition remains supported.

// @ts-expect-error navigation is required for the full application composition
createAppEffector<Paths, AppAction>({ api });

// @ts-expect-error api is required even if navigation is present
createAppEffector<Paths, AppAction, 'home'>({ navigation });

const forwarded = { type: 'DispatchActionEffect', action: { action: 'root/SetThemeAction', payload: { theme: 'light' } } } satisfies DispatchActionEffect<AppAction>;
const effect: AppEffect = forwarded;

void effect;

// @ts-expect-error unknown action path
const invalidAction = { type: 'DispatchActionEffect', action: { action: 'root/MissingAction' } } satisfies DispatchActionEffect<AppAction>;
// @ts-expect-error wrong payload
const invalidPayload = { type: 'DispatchActionEffect', action: { action: 'root/SetThemeAction', payload: { theme: 42 } } } satisfies DispatchActionEffect<AppAction>;
// @ts-expect-error unknown router target
const invalidTarget = { type: 'NavigateEffect', target: 'missing' } satisfies NavigateEffect<'home'>;

void [invalidAction, invalidPayload, invalidTarget];
