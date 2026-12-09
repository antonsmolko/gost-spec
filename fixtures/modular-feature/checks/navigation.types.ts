import type { NavigateEffect, DispatchActionEffect } from '@gost-kit/common';
import type { RootAction, RootEffect } from '../src/store/contracts.ts';
import type { Page } from '../src/shared/navigation/contracts.ts';

const navigation = { type: 'NavigateEffect', target: 'list', mode: 'router', replace: true } satisfies RootEffect;
const document = { type: 'NavigateEffect', mode: 'document', target: '/api/auth/login' } satisfies RootEffect;
const forwarded = { type: 'DispatchActionEffect', action: { action: 'app/SetThemeAction', payload: { theme: 'light' } } } satisfies RootEffect;
// @ts-expect-error router targets are named application routes
const invalidTarget = { type: 'NavigateEffect', target: 'unknown' } satisfies NavigateEffect<Page>;
// @ts-expect-error legacy to is not a published navigation field
const legacyEffect = { type: 'NavigateEffect', to: 'list' } satisfies NavigateEffect<Page>;
// @ts-expect-error forwarded action retains payload constraints
const invalidForward = { type: 'DispatchActionEffect', action: { action: 'app/SetThemeAction', payload: { theme: 42 } } } satisfies DispatchActionEffect<RootAction>;

void [navigation, document, forwarded, invalidTarget, legacyEffect, invalidForward];
