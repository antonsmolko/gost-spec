import { define, responsePipeline } from '@gost-kit/common';
import type { StaffMember } from './contracts.js';

// Existing synthetic API boundary: wire DTO is not the domain entity.
type StaffDto = { staff_id: number; full_name: string };

export type Paths = {
  '/staff': {
    get: {
      responses: { 200: { content: { 'application/json': StaffDto[] } } };
    };
  };
};
export const loadStaff = define.operation<Paths>()({
  method: 'get',
  url: '/staff',
  response: responsePipeline.map((rows): StaffMember[] =>
    rows.map((row) => ({
      id: String(row.staff_id),
      name: row.full_name,
    })),
  ),
});
