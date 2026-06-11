import { AuthUser } from '../common/types/request-with-user';
import { UserEntity } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { RegisterDto } from './dto/register.dto';
export declare class AuthController {
    private readonly authService;
    private readonly usersService;
    constructor(authService: AuthService, usersService: UsersService);
    register(dto: RegisterDto): Promise<import("./auth.service").AuthResult>;
    login(dto: LoginDto): Promise<import("./auth.service").AuthResult>;
    refresh(dto: RefreshDto): Promise<import("./auth.service").AuthResult>;
    logout(dto: RefreshDto): Promise<void>;
    changePassword(user: AuthUser, dto: ChangePasswordDto): Promise<void>;
    me(user: AuthUser): Promise<UserEntity>;
}
