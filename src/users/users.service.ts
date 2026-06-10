import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Role, User } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { UserEntity } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';

const SALT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(params: {
    email: string;
    password: string;
    name?: string;
    role?: Role;
    teamId?: string;
  }): Promise<User> {
    const passwordHash = await bcrypt.hash(params.password, SALT_ROUNDS);
    return this.prisma.user.create({
      data: {
        email: params.email,
        passwordHash,
        name: params.name,
        role: params.role ?? Role.WORKER,
        teamId: params.teamId,
      },
    });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findByIdOrThrow(id: string): Promise<User> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async list(skip: number, take: number) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);
    return { items: items.map(UserEntity.from), total };
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserEntity> {
    await this.findByIdOrThrow(id);
    const user = await this.prisma.user.update({
      where: { id },
      data: dto as Prisma.UserUpdateInput,
    });
    return UserEntity.from(user);
  }

  async updateDeviceToken(id: string, deviceToken: string): Promise<UserEntity> {
    const user = await this.prisma.user.update({
      where: { id },
      data: { deviceToken },
    });
    return UserEntity.from(user);
  }
}
