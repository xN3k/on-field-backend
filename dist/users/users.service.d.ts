import { Role, User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UserEntity } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(params: {
        email: string;
        password: string;
        name?: string;
        role?: Role;
        teamId?: string;
    }): Promise<User>;
    findByEmail(email: string): Promise<User | null>;
    findByIdOrThrow(id: string): Promise<User>;
    list(skip: number, take: number): Promise<{
        items: UserEntity[];
        total: number;
    }>;
    update(id: string, dto: UpdateUserDto): Promise<UserEntity>;
    updateDeviceToken(id: string, deviceToken: string): Promise<UserEntity>;
}
