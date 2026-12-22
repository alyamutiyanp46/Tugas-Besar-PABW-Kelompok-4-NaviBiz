import { USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockState, paginate } from '../../../shared/services/mockDb';
import type {
  AppNotification,
  NotificationListParams,
  Paginated,
} from '../../../shared/types/entities';

export const notificationService = {
  async listNotifications(params: NotificationListParams = {}): Promise<Paginated<AppNotification>> {
    if (!USE_MOCK) {
      const qs = new URLSearchParams();
      if (params.type && params.type !== 'all') qs.set('type', params.type);
      qs.set('page', String(params.page ?? 1));
      qs.set('pageSize', String(params.pageSize ?? 20));
      return apiRequest<Paginated<AppNotification>>(`/notifications?${qs.toString()}`);
    }
    await mockDelay(340);
    let items = mockState.notifications;
    if (params.type && params.type !== 'all') items = items.filter((n) => n.type === params.type);
    return paginate(clone(items), params.page, params.pageSize ?? 20);
  },

  async getUnreadNotificationCount(): Promise<number> {
    if (!USE_MOCK) {
      const res = await apiRequest<{ count: number }>('/notifications/unread-count');
      return res.count;
    }
    await mockDelay(120);
    return mockState.notifications.filter((n) => !n.read).length;
  },

  async markNotificationRead(id: string): Promise<void> {
    if (!USE_MOCK) {
      await apiRequest<void>(`/notifications/${id}/read`, { method: 'PATCH' });
      return;
    }
    await mockDelay(120);
    mockState.notifications = mockState.notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
  },

  async markAllNotificationsRead(): Promise<void> {
    if (!USE_MOCK) {
      await apiRequest<void>('/notifications/read-all', { method: 'PATCH' });
      return;
    }
    await mockDelay(260);
    mockState.notifications = mockState.notifications.map((n) => ({ ...n, read: true }));
  },
};
