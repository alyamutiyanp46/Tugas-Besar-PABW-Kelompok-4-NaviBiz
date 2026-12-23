import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { TopBar } from '../../../shared/components/AppHeader';
import { Tabs } from '../../../shared/components/Primitives';
import { LoadingState, ErrorState, EmptyState } from '../../../shared/components/States';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useToast } from '../../../shared/context/ToastContext';
import { notificationService } from '../services/notificationService';
import { getErrorMessage } from '../../../shared/services/api';
import type { AppNotification } from '../../../shared/types/entities';

const TABS = [
  { id: 'all', label: 'Semua' },
  { id: 'order', label: 'Pesanan' },
  { id: 'promo', label: 'Promo' },
  { id: 'product', label: 'Produk' },
];

/** Screen 13 — Notifikasi (Figma hal. 13, 19, 40). */
export default function NotificationsPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tab, setTab] = useState('all');
  const [marking, setMarking] = useState(false);

  const { data, loading, error, reload, setData } = useAsync(
    () =>
      notificationService.listNotifications({
        type: tab as 'all' | AppNotification['type'],
        pageSize: 20,
      }),
    [tab],
  );

  const unreadCount = data?.items.filter((n) => !n.read).length ?? 0;

  const markAllRead = async () => {
    setMarking(true);
    try {
      await notificationService.markAllNotificationsRead();
      setData((prev) => (prev ? { ...prev, items: prev.items.map((n) => ({ ...n, read: true })) } : prev));
      toast('Semua notifikasi ditandai sudah dibaca.', 'success');
    } catch (err) {
      toast(getErrorMessage(err), 'error');
    } finally {
      setMarking(false);
    }
  };

  const handleOpen = async (notification: AppNotification) => {
    if (!notification.read) {
      try {
        await notificationService.markNotificationRead(notification.id);
        setData((prev) =>
          prev
            ? { ...prev, items: prev.items.map((n) => (n.id === notification.id ? { ...n, read: true } : n)) }
            : prev,
        );
      } catch {
        // Gagal menandai baca tidak menghalangi navigasi.
      }
    }
    if (notification.actionHref) navigate(notification.actionHref);
  };

  return (
    <div className="page">
      <TopBar title="Notifikasi" large />

      <main className="page-content">
        <div className="notif-summary">
          <p className="notif-summary__text">
            Anda memiliki <strong>{unreadCount} notifikasi baru</strong>
          </p>
          <button
            type="button"
            className="notif-summary__action"
            onClick={markAllRead}
            disabled={marking || unreadCount === 0}
            style={{ opacity: unreadCount === 0 ? 0.5 : 1 }}
          >
            Tandai Semua Dibaca
          </button>
        </div>

        <Tabs items={TABS} active={tab} onChange={setTab} ariaLabel="Filter notifikasi" />

        <div style={{ marginTop: 16 }}>
          {loading && <LoadingState label="Memuat notifikasi" rows={3} />}
          {error && !loading && <ErrorState message={error} onRetry={reload} />}
          {!loading && !error && data && (
            <>
              {data.items.length === 0 ? (
                <EmptyState
                  icon="notifications_off"
                  title="Belum ada notifikasi"
                  description="Informasi pesanan, promo, dan produk terbaru akan muncul di sini."
                />
              ) : (
                data.items.map((notification) => (
                  <button
                    type="button"
                    key={notification.id}
                    className={`notif-card${notification.read ? '' : ' notif-card--unread'}`}
                    onClick={() => handleOpen(notification)}
                  >
                    <span className={`notif-card__icon notif-card__icon--${notification.type}`}>
                      <Icon name={notification.icon} size={22} />
                    </span>
                    <span className="grow">
                      <span className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
                        <span className="notif-card__title grow">{notification.title}</span>
                        <span className="notif-card__time">{notification.timeAgo}</span>
                      </span>
                      <span className="notif-card__body" style={{ display: 'block' }}>
                        {notification.body}
                      </span>
                      {notification.actionLabel && (
                        <span className="notif-card__action">
                          {notification.actionLabel}
                          <Icon name="chevron_right" size={14} />
                        </span>
                      )}
                    </span>
                  </button>
                ))
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
