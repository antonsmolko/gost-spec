import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { validateUser, validateUsers } from './user.ts';

describe('user response validation', () => {
  test('accepts valid user and collection without inventing nonempty-name rules', () => {
    const dto = {
      user_id: '1',
      full_name: '',
    };

    assert.deepEqual(validateUser(dto), []);

    assert.deepEqual(validateUsers([dto]), []);
  });

  test('rejects a non-object at its supplied path', () => {
    assert.deepEqual(validateUser(null, ['0']), [
      {
        code: 'INVALID_USER',
        message: 'Expected a user object',
        path: ['0'],
      },
    ]);
  });

  test('returns all invalid fields with string collection indices', () => {
    assert.deepEqual(
      validateUsers([
        {
          user_id: '1',
          full_name: 'Ada',
        },
        {
          user_id: 2,
          full_name: null,
        },
      ]),
      [
        {
          code: 'INVALID_USER_ID',
          message: 'Expected a user ID',
          path: ['1', 'user_id'],
        },
        {
          code: 'INVALID_FULL_NAME',
          message: 'Expected a full name',
          path: ['1', 'full_name'],
        },
      ],
    );
  });

  test('rejects a non-array collection at the root', () => {
    assert.deepEqual(validateUsers({ users: [] }), [
      {
        code: 'INVALID_USERS',
        message: 'Expected a user array',
        path: [],
      },
    ]);
  });
});
