import { define, responsePipeline } from '@gost-kit/common';
import type { Paths } from '../../../../../shared/api/schema.ts';
import { mapUser, validateUsers, type UserDto } from '../../../common/index.ts';

export const listUsers = define.operation<Paths>()({
  method: 'get',
  url: '/users',
  response: responsePipeline
    .validate(validateUsers)
    .map((rows: UserDto[]) => rows.map(mapUser)),
});
