import { Injectable } from '@nestjs/common';
import type { MessageEvent } from '@nestjs/common';
import { Subject, filter, interval, map, merge, type Observable } from 'rxjs';

interface ChatEvent {
  userId: string;
  data: unknown;
}

/** Menyimpan koneksi SSE chat per pengguna dan menyiarkan event secara realtime. */
@Injectable()
export class ChatEventsService {
  private readonly events$ = new Subject<ChatEvent>();

  publish(userId: string, data: unknown): void {
    this.events$.next({ userId, data });
  }

  streamFor(userId: string): Observable<MessageEvent> {
    const events = this.events$.pipe(
      filter((event) => event.userId === userId),
      map((event) => ({ data: JSON.stringify(event.data) }) as MessageEvent),
    );
    // Heartbeat menjaga koneksi SSE tetap hidup melewati proxy.
    const heartbeat = interval(15000).pipe(
      map(() => ({ data: JSON.stringify({ type: 'ping' }) }) as MessageEvent),
    );
    return merge(events, heartbeat);
  }
}
