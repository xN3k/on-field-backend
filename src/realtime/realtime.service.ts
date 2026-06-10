import { Injectable } from '@nestjs/common';
import { RealtimeGateway } from './realtime.gateway';

/**
 * Thin emit API injected into feature services so they don't depend on the
 * gateway/socket internals directly.
 */
@Injectable()
export class RealtimeService {
  constructor(private readonly gateway: RealtimeGateway) {}

  /** Broadcast a worker's location to managers and their team room. */
  broadcastLocation(payload: {
    userId: string;
    teamId: string | null;
    latitude: number;
    longitude: number;
    timestamp: Date;
  }) {
    this.gateway.server.to('managers').emit('location:update', payload);
    if (payload.teamId) {
      this.gateway.server.to(`team:${payload.teamId}`).emit('location:update', payload);
    }
  }

  /** Notify the assignee and managers that a task's status changed. */
  emitTaskStatus(payload: {
    taskId: string;
    assignedToId: string;
    status: string;
  }) {
    this.gateway.server
      .to(`user:${payload.assignedToId}`)
      .emit('task:status', payload);
    this.gateway.server.to('managers').emit('task:status', payload);
  }

  /** Notify on geofence enter/exit. */
  emitGeofence(payload: {
    userId: string;
    taskId: string;
    type: 'ENTER' | 'EXIT';
    timestamp: Date;
  }) {
    this.gateway.server.to(`user:${payload.userId}`).emit('geofence:event', payload);
    this.gateway.server.to('managers').emit('geofence:event', payload);
  }
}
