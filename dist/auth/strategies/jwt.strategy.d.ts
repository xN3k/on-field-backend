import { ConfigService } from '@nestjs/config';
import { Role } from '@prisma/client';
import { Strategy } from 'passport-jwt';
import { AuthUser } from '../../common/types/request-with-user';
export interface JwtPayload {
    sub: string;
    email: string;
    role: Role;
    teamId: string | null;
}
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    constructor(config: ConfigService);
    validate(payload: JwtPayload): AuthUser;
}
export {};
