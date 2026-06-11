import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UserEntity } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
export interface AuthResult {
    accessToken: string;
    refreshToken: string;
    user: UserEntity;
}
export declare class AuthService {
    private readonly users;
    private readonly prisma;
    private readonly jwt;
    private readonly config;
    constructor(users: UsersService, prisma: PrismaService, jwt: JwtService, config: ConfigService);
    register(params: {
        email: string;
        password: string;
        name?: string;
        role?: User['role'];
        teamId?: string;
    }): Promise<AuthResult>;
    validateUser(email: string, password: string): Promise<User>;
    login(email: string, password: string): Promise<AuthResult>;
    refresh(rawToken: string): Promise<AuthResult>;
    changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void>;
    logout(rawToken: string): Promise<void>;
    private issueTokens;
    private persistRefreshToken;
    private hashToken;
}
