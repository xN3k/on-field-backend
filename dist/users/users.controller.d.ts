import { PaginationDto } from '../common/dto/pagination.dto';
import { UpdateDeviceTokenDto } from './dto/update-device-token.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserEntity } from './entities/user.entity';
import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    list(pagination: PaginationDto): Promise<{
        data: UserEntity[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    updateMyDeviceToken(userId: string, dto: UpdateDeviceTokenDto): Promise<UserEntity>;
    findOne(id: string): Promise<UserEntity>;
    update(id: string, dto: UpdateUserDto): Promise<UserEntity>;
}
