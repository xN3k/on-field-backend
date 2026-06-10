import { Role } from '@prisma/client';
import { Request } from 'express';
export interface AuthUser {
    userId: string;
    email: string;
    role: Role;
    teamId: string | null;
}
export interface RequestWithUser extends Request {
    user: AuthUser;
}
