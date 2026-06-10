import { Role, User } from '@prisma/client';

/** Public-facing user shape — never exposes passwordHash. */
export class UserEntity {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  teamId: string | null;
  deviceToken: string | null;
  createdAt: Date;

  constructor(user: User) {
    this.id = user.id;
    this.email = user.email;
    this.name = user.name;
    this.role = user.role;
    this.teamId = user.teamId;
    this.deviceToken = user.deviceToken;
    this.createdAt = user.createdAt;
  }

  static from(user: User): UserEntity {
    return new UserEntity(user);
  }
}
