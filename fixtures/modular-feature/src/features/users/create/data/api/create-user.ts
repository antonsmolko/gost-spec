import { defineApiOperation, responsePipeline } from '@gost-kit/common';
import type { Paths } from '../../../../../shared/api/schema.ts';
import { mapUser, validateUser } from '../../../common/index.ts';

export const createUser = defineApiOperation<Paths>()({
  method: 'post',
  url: '/users',
  response: responsePipeline.validate(validateUser).map(mapUser),
});
