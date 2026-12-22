import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Heart, MessageCircle, Send } from 'lucide-react';
import {
  AppContainer,
  PageHeader,
  BottomNav,
  Card,
  Badge,
  LoadingState,
  ErrorState,
  EmptyState,
} from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';
import { getInitials } from '../shared/utils/format.js';

export function ForumDetailPage() {
  const { id } = useParams();
  const [thread, setThread] = useState(null);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadThread = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await calonPemilikService.getForumThreadById(id);
      if (!res) setError('Postingan tidak ditemukan.');
      else setThread(res);
    } catch (err) {
      setError(err?.message || 'Gagal memuat diskusi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadThread();
  }, [id]);

  const handleLike = async () => {
    const updated = await calonPemilikService.toggleLikeThread(id);
    if (updated) setThread(updated);
  };

  const handleSendComment = async (e) => {
    e.preventDefault();
    if (!comment.trim() || sending) return;
    setSending(true);
    try {
      const updated = await calonPemilikService.addForumComment(id, comment.trim());
      if (updated) setThread(updated);
      setComment('');
    } finally {
      setSending(false);
    }
  };

  return (
    <AppContainer>
      <PageHeader title="Diskusi" backTo="/forum" />

      <main className="nb-main-content" style={{ paddingBottom: 140 }}>
        {loading && <LoadingState message="Memuat diskusi..." rows={2} />}
        {!loading && error && <ErrorState description={error} onRetry={loadThread} />}

        {!loading && !error && thread && (
          <>
            <Card className="stack-3">
              <div className="row-between">
                <div className="row-center">
                  <span className="thread-avatar">{getInitials(thread.authorName)}</span>
                  <div>
                    <strong style={{ display: 'block', fontSize: 'var(--text-sm)' }}>{thread.authorName}</strong>
                    <span className="text-muted">{thread.createdAt}</span>
                  </div>
                </div>
                <Badge variant={thread.roleBadge === 'PEMILIK' ? 'success' : 'ai'}>{thread.roleBadge}</Badge>
              </div>
              <p className="m-0 text-sm" style={{ lineHeight: 1.6 }}>{thread.content}</p>
              <div className="row-center" style={{ paddingTop: 6, borderTop: '1px solid var(--color-border-subtle)' }}>
                <button
                  type="button"
                  className={`forum-action-btn ${thread.isLiked ? 'is-liked' : ''}`}
                  onClick={handleLike}
                >
                  <Heart size={16} fill={thread.isLiked ? 'currentColor' : 'none'} />
                  <span>{thread.likesCount}</span>
                </button>
                <span className="forum-action-btn">
                  <MessageCircle size={16} />
                  <span>{thread.commentsCount}</span>
                </span>
              </div>
            </Card>

            <h2 className="section-title">{thread.comments?.length || 0} Komentar</h2>

            {(thread.comments || []).length === 0 ? (
              <EmptyState
                icon={<MessageCircle size={24} />}
                title="Belum ada komentar"
                description="Jadilah yang pertama memberikan tanggapan!"
              />
            ) : (
              <div className="stack-2">
                {thread.comments.map((cm) => (
                  <Card key={cm.id} compact className="stack-2">
                    <div className="row-between">
                      <div className="row-center">
                        <span className="thread-avatar" style={{ width: 32, height: 32, fontSize: 'var(--text-xs)' }}>
                          {getInitials(cm.authorName)}
                        </span>
                        <div>
                          <strong style={{ display: 'block', fontSize: 'var(--text-xs)' }}>{cm.authorName}</strong>
                          <span className="text-muted" style={{ fontSize: '10px' }}>{cm.createdAt}</span>
                        </div>
                      </div>
                      <Badge variant={cm.authorRole === 'PEMILIK' ? 'success' : 'neutral'}>{cm.authorRole}</Badge>
                    </div>
                    <p className="m-0 text-sm" style={{ lineHeight: 1.5 }}>{cm.content}</p>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <form className="chat-composer" onSubmit={handleSendComment}>
        <input
          className="nb-input"
          placeholder="Tulis komentar..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-label="Tulis komentar"
          style={{
            minHeight: 42,
            padding: '0 14px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--color-bg-subtle)',
            border: '1px solid var(--color-border)',
          }}
        />
        <button
          type="submit"
          className="nb-icon-btn"
          disabled={!comment.trim() || sending}
          aria-label="Kirim komentar"
          style={{
            background: comment.trim() ? 'var(--color-primary-500)' : 'var(--color-bg-muted)',
            color: comment.trim() ? '#fff' : 'var(--color-text-muted)',
          }}
        >
          <Send size={18} />
        </button>
      </form>

      <BottomNav />
    </AppContainer>
  );
}
