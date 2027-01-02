import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  MessageCircle,
  Bookmark,
  Plus,
  Link as LinkIcon,
  BarChart2,
  Trash2,
  X,
  TrendingUp,
  BadgeCheck,
} from 'lucide-react';
import {
  AppContainer,
  PageHeader,
  BottomNav,
  Card,
  Badge,
  Button,
  Input,
  Modal,
  FileUpload,
  LoadingState,
  ErrorState,
  EmptyState,
  Toast,
} from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';
import { useAuth } from '../shared/auth/AuthContext.jsx';
import { getInitials } from '../shared/utils/format.js';

const TABS = ['Semua', 'Untukmu', 'Terpopuler'];
const CATEGORIES = ['Umum', 'Kuliner', 'Jasa', 'Fashion', 'Tips Bisnis'];
const TRENDING_TAGS = ['#TipsUMKM', '#KulinerLokal', '#DigitalisasiUMKM', '#ModalKecil'];
const AVATAR_TONES = ['pink', 'blue', 'green', 'amber', 'violet'];

function getAvatarTone(name = '') {
  const sum = name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_TONES[sum % AVATAR_TONES.length];
}

export function ForumPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tab, setTab] = useState('Semua');
  const [category, setCategory] = useState('Umum');
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [lightboxImg, setLightboxImg] = useState(null);

  const [composerOpen, setComposerOpen] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('Umum');
  const [newLink, setNewLink] = useState('');
  const [showLink, setShowLink] = useState(false);
  const [showPoll, setShowPoll] = useState(false);
  const [pollDraft, setPollDraft] = useState(['', '']);
  const [files, setFiles] = useState([]);
  const [posting, setPosting] = useState(false);

  const loadThreads = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await calonPemilikService.getForumThreads({ tab, category, search });
      setThreads(res.items || []);
    } catch (err) {
      setError(err?.message || 'Gagal memuat diskusi forum.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadThreads();
  }, [tab, category, search]);

  const handleLike = async (id) => {
    const updated = await calonPemilikService.toggleLikeThread(id);
    if (updated) setThreads((prev) => prev.map((t) => (t.id === id ? updated : t)));
  };

  const handleBookmark = async (id) => {
    const updated = await calonPemilikService.toggleBookmarkThread(id);
    if (updated) setThreads((prev) => prev.map((t) => (t.id === id ? updated : t)));
  };

  const handleVote = async (threadId, optId) => {
    const updated = await calonPemilikService.votePoll(threadId, optId);
    if (updated) setThreads((prev) => prev.map((t) => (t.id === threadId ? updated : t)));
  };

  const handleDelete = async (threadId) => {
    await calonPemilikService.deleteForumThread(threadId);
    setThreads((prev) => prev.filter((t) => t.id !== threadId));
    setToast('Postingan dihapus.');
  };

  const handleCreatePost = async () => {
    if (!newContent.trim() && files.length === 0) return;
    setPosting(true);
    try {
      await calonPemilikService.createForumThread({
        content: newContent.trim(),
        category: newCategory,
        linkUrl: showLink ? newLink : '',
        files,
        pollOptions: showPoll ? pollDraft : [],
      });
      setNewContent('');
      setNewLink('');
      setShowLink(false);
      setShowPoll(false);
      setPollDraft(['', '']);
      setFiles([]);
      setComposerOpen(false);
      setToast('Postingan berhasil diterbitkan!');
      loadThreads();
    } catch (err) {
      setToast(err?.message || 'Gagal menerbitkan postingan.');
    } finally {
      setPosting(false);
    }
  };

  return (
    <AppContainer>
      <PageHeader
        title="Forum UMKM"
        subtitle="Komunitas pebisnis Indonesia"
        backTo="/dashboard"
        rightAction={
          <button
            type="button"
            className="nb-icon-btn"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Cari diskusi"
          >
            {searchOpen ? <X size={18} /> : <Search size={18} />}
          </button>
        }
      />

      <main className="nb-main-content">
        {/* SEGMENTED TABS (gaya Figma Alya) */}
        <div className="forum-tabs" role="tablist" aria-label="Urutan postingan forum">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              className={`forum-tab ${tab === t ? 'is-active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {searchOpen && (
          <Input
            placeholder="Cari topik, tag, atau penulis..."
            leftIcon={<Search size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        )}

        {/* CATEGORY CHIPS */}
        <div className="nb-chip-scroll" aria-label="Filter kategori forum">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`nb-chip ${category === cat ? 'is-active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* TRENDING STRIP (gaya Figma Alya) */}
        <div className="forum-trending-strip">
          <div className="row-center" style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-text-secondary)' }}>
            <TrendingUp size={14} color="var(--color-primary-500)" /> Trending Hari Ini
          </div>
          <div className="nb-chip-group" style={{ gap: 6 }}>
            {TRENDING_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                className="forum-tag-pill"
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setSearchOpen(true);
                  setSearch(tag);
                }}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {loading && <LoadingState message="Memuat diskusi komunitas..." rows={3} />}
        {!loading && error && <ErrorState description={error} onRetry={loadThreads} />}
        {!loading && !error && threads.length === 0 && (
          <EmptyState
            title="Belum ada postingan"
            description="Jadilah yang pertama membagikan pertanyaan atau tips di kategori ini."
            actionLabel="Buat Postingan"
            onAction={() => setComposerOpen(true)}
          />
        )}

        {!loading && !error && threads.length > 0 && (
          <div className="stack-3">
            {threads.map((thread) => {
              const totalVotes = (thread.pollOptions || []).reduce((s, o) => s + o.votes, 0);
              const isOwner = user?.id && thread.userId === user.id;

              return (
                <Card key={thread.id} className="stack-3">
                  <div className="row-between" style={{ alignItems: 'flex-start' }}>
                    <div className="row-center" style={{ gap: 10 }}>
                      <span className={`thread-avatar thread-avatar--${getAvatarTone(thread.authorName)}`}>
                        {getInitials(thread.authorName)}
                      </span>
                      <div>
                        <div className="row-center" style={{ gap: 4 }}>
                          <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>
                            {thread.authorName}
                          </strong>
                          <BadgeCheck size={14} color="var(--color-primary-500)" />
                        </div>
                        <div className="row-center" style={{ gap: 6, marginTop: 2 }}>
                          <Badge variant={thread.roleBadge === 'PEMILIK' ? 'success' : 'ai'}>
                            {thread.roleBadge}
                          </Badge>
                          <span className="text-muted" style={{ fontSize: '11px' }}>{thread.createdAt}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`forum-action-btn ${thread.isBookmarked ? 'is-saved' : ''}`}
                      onClick={() => handleBookmark(thread.id)}
                      aria-label="Simpan postingan"
                    >
                      <Bookmark size={16} fill={thread.isBookmarked ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <p
                    className="m-0 text-sm"
                    style={{ color: 'var(--color-text-secondary)', lineHeight: 1.55, cursor: 'pointer' }}
                    onClick={() => navigate(`/forum/${thread.id}`)}
                  >
                    {thread.content}
                  </p>

                  {thread.mediaUrls && thread.mediaUrls.length > 0 && (
                    <div className={`media-grid ${thread.mediaUrls.length === 1 ? 'media-grid--1' : 'media-grid--2'}`}>
                      {thread.mediaUrls.map((url, idx) => (
                        <img key={idx} src={url} alt="Lampiran diskusi" onClick={() => setLightboxImg(url)} />
                      ))}
                    </div>
                  )}

                  {thread.linkUrl && (
                    <a
                      href={thread.linkUrl.startsWith('http') ? thread.linkUrl : `https://${thread.linkUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bplan-info-box row-center"
                      style={{ textDecoration: 'none', color: 'var(--color-primary-600)', fontWeight: 600 }}
                    >
                      <LinkIcon size={15} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {thread.linkUrl}
                      </span>
                    </a>
                  )}

                  {thread.pollOptions && thread.pollOptions.length > 0 && (
                    <div className="stack-2">
                      {thread.pollOptions.map((opt) => {
                        const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                        const voted = thread.userVotedOptionId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            className={`poll-option ${voted ? 'is-voted' : ''}`}
                            onClick={() => handleVote(thread.id, opt.id)}
                          >
                            <div className="poll-option__fill" style={{ width: `${pct}%` }} />
                            <span>{opt.label}</span>
                            <span>{pct}%</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {thread.tags && thread.tags.length > 0 && (
                    <div className="nb-chip-group">
                      {thread.tags.map((tag) => (
                        <span key={tag} style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-primary-500)' }}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="row-between" style={{ paddingTop: 6, borderTop: '1px solid var(--color-border-subtle)' }}>
                    <div className="row-center" style={{ gap: 4 }}>
                      <button
                        type="button"
                        className={`forum-action-btn ${thread.isLiked ? 'is-liked' : ''}`}
                        onClick={() => handleLike(thread.id)}
                        aria-label={`Suka (${thread.likesCount})`}
                      >
                        <Heart size={16} fill={thread.isLiked ? 'currentColor' : 'none'} />
                        <span>{thread.likesCount}</span>
                      </button>
                      <button
                        type="button"
                        className="forum-action-btn"
                        onClick={() => navigate(`/forum/${thread.id}`)}
                        aria-label={`Komentar (${thread.commentsCount})`}
                      >
                        <MessageCircle size={16} />
                        <span>{thread.commentsCount}</span>
                      </button>
                    </div>
                    <div className="row-center" style={{ gap: 6 }}>
                      {isOwner && (
                        <button
                          type="button"
                          className="forum-action-btn"
                          style={{ color: 'var(--color-danger-500)' }}
                          onClick={() => handleDelete(thread.id)}
                          aria-label="Hapus postingan"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                      <button
                        type="button"
                        className="auth-link"
                        style={{ fontSize: '11px' }}
                        onClick={() => navigate(`/forum/${thread.id}`)}
                      >
                        Baca selengkapnya
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {/* EXTENDED PILL FAB (gaya persis Figma Alya) */}
      <button
        type="button"
        className="nb-fab nb-fab--extended"
        onClick={() => setComposerOpen(true)}
        aria-label="Buat postingan baru"
      >
        <Plus size={18} strokeWidth={2.4} />
        <span>Buat Postingan</span>
      </button>

      <BottomNav />

      {/* BOTTOM SHEET COMPOSER (gaya Figma Alya) */}
      <Modal
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        title="Buat Postingan"
        variant="sheet"
      >
        <div className="stack-4">
          <div className="row-center">
            <span className={`thread-avatar thread-avatar--${getAvatarTone(user?.name || 'A')}`}>
              {getInitials(user?.name || 'A')}
            </span>
            <div>
              <strong style={{ display: 'block', fontSize: 'var(--text-sm)' }}>{user?.name || 'Pengguna'}</strong>
              <span className="text-muted">Calon Pemilik UMKM</span>
            </div>
          </div>

          <div className="stack-2">
            <span className="nb-label">Kategori Topik</span>
            <div className="nb-chip-group">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`nb-chip ${newCategory === cat ? 'is-active' : ''}`}
                  onClick={() => setNewCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Isi Postingan"
            multiline
            rows={4}
            maxLength={500}
            placeholder="Bagikan tips, pertanyaan, atau pengalaman bisnis Anda..."
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            hint={`${newContent.length}/500`}
          />

          <FileUpload
            compact
            multiple
            maxFiles={4}
            accept="image/*"
            label="Tambah Foto (maks 4)"
            files={files}
            onFilesChange={setFiles}
          />

          <div className="nb-chip-group">
            <button
              type="button"
              className={`nb-chip nb-chip--soft ${showPoll ? 'is-active' : ''}`}
              onClick={() => setShowPoll((v) => !v)}
            >
              <BarChart2 size={14} /> Polling
            </button>
            <button
              type="button"
              className={`nb-chip nb-chip--soft ${showLink ? 'is-active' : ''}`}
              onClick={() => setShowLink((v) => !v)}
            >
              <LinkIcon size={14} /> Link
            </button>
          </div>

          {showLink && (
            <Input
              label="URL Tautan"
              type="url"
              placeholder="https://contoh.com"
              value={newLink}
              onChange={(e) => setNewLink(e.target.value)}
            />
          )}

          {showPoll && (
            <div className="stack-2">
              {pollDraft.map((val, idx) => (
                <Input
                  key={idx}
                  placeholder={`Pilihan ${idx + 1}`}
                  value={val}
                  onChange={(e) =>
                    setPollDraft((prev) => prev.map((x, i) => (i === idx ? e.target.value : x)))
                  }
                />
              ))}
              {pollDraft.length < 4 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPollDraft((prev) => [...prev, ''])}
                >
                  + Tambah pilihan polling
                </Button>
              )}
            </div>
          )}

          <div className="row-between">
            <span className="text-muted">{newContent.length}/500</span>
            <Button
              variant="primary"
              loading={posting}
              disabled={!newContent.trim() && files.length === 0}
              onClick={handleCreatePost}
            >
              Posting
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(lightboxImg)} onClose={() => setLightboxImg(null)} title="Pratinjau Gambar">
        {lightboxImg && (
          <img src={lightboxImg} alt="Pratinjau" style={{ width: '100%', borderRadius: 'var(--radius-md)' }} />
        )}
      </Modal>

      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}
