import type { UserDto } from '../dto/user.ts';
import type { User } from '../../domain/entities/user.ts';

export const mapUser = (dto: UserDto): User => ({
  id: dto.user_id,
  name: dto.full_name,
});
