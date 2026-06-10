import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Role } from '@prisma/client';
import { Server, Socket } from 'socket.io';
import { JwtPayload } from '../auth/strategies/jwt.strategy';

interface SocketUser {
  userId: string;
  role: Role;
  teamId: string | null;
}

@WebSocketGateway({ cors: { origin: '*' } })
export class RealtimeGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(RealtimeGateway.name);

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token =
        (client.handshake.auth?.token as string | undefined) ??
        (client.handshake.headers?.authorization as string | undefined)?.replace(
          'Bearer ',
          '',
        );
      if (!token) {
        throw new Error('Missing auth token');
      }
      const payload = await this.jwt.verifyAsync<JwtPayload>(token, {
        secret: this.config.get<string>('jwt.accessSecret'),
      });
      const user: SocketUser = {
        userId: payload.sub,
        role: payload.role,
        teamId: payload.teamId,
      };
      client.data.user = user;

      // Room layout: workers in their own room, managers/admins in a shared
      // "managers" room plus their team room.
      client.join(`user:${user.userId}`);
      if (user.role === Role.MANAGER || user.role === Role.ADMIN) {
        client.join('managers');
      }
      if (user.teamId) {
        client.join(`team:${user.teamId}`);
      }
      this.logger.log(`Socket connected: ${user.userId} (${user.role})`);
    } catch (err) {
      this.logger.warn(`Rejected socket: ${(err as Error).message}`);
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    const user = client.data.user as SocketUser | undefined;
    if (user) {
      this.logger.log(`Socket disconnected: ${user.userId}`);
    }
  }
}
