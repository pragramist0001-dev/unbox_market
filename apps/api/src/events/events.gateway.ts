import {
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: (origin, cb) => {
      const allowed = (process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:3001')
        .split(',')
        .map((s) => s.trim());
      if (!origin || allowed.includes(origin) || allowed.includes('*')) {
        cb(null, true);
      } else {
        cb(null, false);
      }
    },
    credentials: true,
  },
})
export class EventsGateway {
  private readonly logger = new Logger(EventsGateway.name);

  @WebSocketServer()
  server!: Server;

  emit(event: string, payload: unknown) {
    try {
      this.server?.emit(event, payload);
    } catch (err) {
      this.logger.warn(`WebSocket emit failed (${event}): ${String(err)}`);
    }
  }
}
