import { Role, User } from '@prisma/client';
export declare class UserEntity {
    id: string;
    email: string;
    name: string | null;
    role: Role;
    teamId: string | null;
    deviceToken: string | null;
    createdAt: Date;
    constructor(user: User);
    static from(user: User): UserEntity;
}
