import { appError, guard, type AppError } from '@gost-kit/common';

export const validateUser = (
  value: unknown,
  path: readonly string[] = [],
): AppError[] => {
  if (!guard.record(value)) {
    return [
      appError({
        code: 'INVALID_USER',
        message: 'Expected a user object',
        path,
      }),
    ];
  }

  const errors: AppError[] = [];

  if (!guard.string(value.user_id)) {
    errors.push(
      appError({
        code: 'INVALID_USER_ID',
        message: 'Expected a user ID',
        path: [...path, 'user_id'],
      }),
    );
  }

  if (!guard.string(value.full_name)) {
    errors.push(
      appError({
        code: 'INVALID_FULL_NAME',
        message: 'Expected a full name',
        path: [...path, 'full_name'],
      }),
    );
  }

  return errors;
};

export const validateUsers = (value: unknown): AppError[] => {
  if (!guard.array(value)) {
    return [
      appError({
        code: 'INVALID_USERS',
        message: 'Expected a user array',
        path: [],
      }),
    ];
  }

  return value.flatMap((item, index) => validateUser(item, [String(index)]));
};
