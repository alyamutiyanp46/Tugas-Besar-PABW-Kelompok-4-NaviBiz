import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, Heart, MessageSquare, Share2, CheckCircle, MessageCircle, Send } from 'lucide-react';
import api from '../services/api';

function mapComment(c) {
  return {
    id: c.id,
    author: c.authorName || c.author || 'Pengguna',
    authorRole: c.authorRole || 'CALON PEMILIK',
    initials: (c.authorName || c.author || 'U').substring(0, 2).toUpperCase(),
    text: c.content ?? c.text ?? '',
    time: c.createdAt || '',
  };
}

function mapPost(p) {
  return {
    id: p.id,
    author: p.authorName || p.author || 'Pengguna',
    authorBusiness: p.authorBusiness || p.business || '',
    roleBadge: p.roleBadge || 'CALON PEMILIK',
    initials: (p.authorName || p.author || 'U').substring(0, 2).toUpperCase(),
    color: '#3B82F6',
    verified: (p.roleBadge || '') === 'PEMILIK',
    category: p.category || 'Umum',
    time: p.createdAt || '',
    content: p.content ?? '',
    images: Array.isArray(p.mediaUrls) ? p.mediaUrls : [],
    image: Array.isArray(p.mediaUrls) && p.mediaUrls.length > 0 ? p.mediaUrls[0] : null,
    tags: Array.isArray(p.tags) ? p.tags : (p.tags ? String(p.tags).split(',').filter(Boolean) : []),
    likes: Number(p.likesCount ?? p.likes ?? 0) || 0,
    comments: Number(p.commentsCount ?? 0) || 0,
    shares: 0,
    liked: Boolean(p.isLiked ?? p.liked),
    saved: Boolean(p.isBookmarked ?? p.saved),
  };
}

export default function ForumDetail() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [post, setPost] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);
  const [user, setUser] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const textareaRef = useRef(null);

  const applyDetail = (data) => {
    const mapped = mapPost(data);
    setPost(mapped);
    setComments((data.comments || []).map(mapComment));
  };

  const loadDetail = () => {
    setLoading(true);
    setError('');
    api.get(`/forum/${id}`)
      .then(res => {
        const data = res.data?.data;
        if (data) applyDetail(data);
        else setError('Postingan tidak ditemukan.');
      })
      .catch(err => {
        setError(err.response?.data?.message || 'Gagal memuat diskusi.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const localUser = JSON.parse(localStorage.getItem('navibiz_user') || '{}');
    setUser(localUser);
    loadDetail();
  }, [id]);

  const userName = user?.full_name || user?.name || 'Pemilik UMKM';
  const userInitials = userName.substring(0, 2).toUpperCase();

  const handleLike = () => {
    if (!post) return;
    const liked = !post.liked;
    const newLikes = liked ? post.likes + 1 : Math.max(0, post.likes - 1);
    const previous = { liked: post.liked, likes: post.likes };
    setPost(prev => ({ ...prev, liked, likes: newLikes }));

    api.put(`/forum/${id}/like`, { liked }).then(res => {
      const saved = res.data?.data;
      if (saved) {
        setPost(prev => ({
          ...prev,
          liked: Boolean(saved.isLiked ?? saved.liked ?? liked),
          likes: Number(saved.likesCount ?? saved.likes ?? newLikes),
        }));
      }
    }).catch(() => {
      setPost(prev => ({ ...prev, ...previous }));
    });
  };

  const handleSave = () => {
    if (!post) return;
    const nextSaved = !post.saved;
    setPost(prev => ({ ...prev, saved: nextSaved }));
    api.post(`/forum/${id}/bookmark`).then(res => {
      const saved = res.data?.data;
      if (saved) setPost(prev => ({ ...prev, saved: Boolean(saved.isBookmarked ?? nextSaved) }));
    }).catch(() => {
      setPost(prev => ({ ...prev, saved: !nextSaved }));
    });
  };

  const handleCommentClick = () => {
    if (textareaRef.current) textareaRef.current.focus();
  };

  const handleSendComment = async () => {
    if (!commentText.trim()) return;
    try {
      const res = await api.post(`/forum/${id}/comments`, { content: commentText });
      const detail = res.data?.data;
      if (detail) {
        applyDetail(detail);
      } else {
        loadDetail();
      }
      setCommentText('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengirim komentar');
    }
  };

  const handleTextareaInput = (e) => {
    setCommentText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  if (loading) {
    return (
      <div className="phone-shell forum-bg" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ color: '#9CA3AF' }}>Memuat diskusi...</div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="phone-shell forum-bg" style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ color: '#6B7280', marginBottom: 16 }}>{error || 'Postingan tidak ditemukan.'}</p>
        <button className="forum-header-btn" onClick={() => navigate('/forum')}>
          <ArrowLeft size={20} color="#4B5563" />
        </button>
      </div>
    );
  }

  return (
    <div className="phone-shell forum-bg" style={{ position: 'relative', paddingBottom: 100, minHeight: '100vh' }}>
      <div className="forum-header" style={{ borderBottom: '1px solid #E5E7EB' }}>
        <button className="forum-header-btn" onClick={() => navigate('/forum')}>
          <ArrowLeft size={20} color="#4B5563" />
        </button>
        <div className="forum-title">Diskusi</div>
      </div>

      <div style={{ padding: '0 24px' }}>
        <div className="forum-post" style={{ padding: '24px 0', border: 'none', boxShadow: '0 2px 10px rgba(0,0,0,0.02)', margin: '16px 0', borderRadius: 16 }}>
          <div className="forum-post-header" style={{ padding: '0 16px' }}>
            <div className="forum-user">
              <div className="forum-avatar" style={{ background: post.color }}>{post.initials}</div>
              <div>
                <div className="forum-user-name">
                  {post.author} {post.verified && <CheckCircle size={14} color="#3B82F6" fill="#EFF6FF" />}
                </div>
                <div className="forum-user-sub">
                  <span style={{ background: post.roleBadge === 'PEMILIK' ? '#DBEAFE' : '#F3E8FF', color: post.roleBadge === 'PEMILIK' ? '#2563EB' : '#7C3AED', padding: '2px 6px', borderRadius: 10, fontSize: 10 }}>
                    {post.roleBadge === 'PEMILIK' ? 'Pemilik UMKM' : 'Calon Pemilik'}
                  </span>
                  <span>{post.category}</span>
                  <span>{post.time}</span>
                </div>
              </div>
            </div>
            <div onClick={handleSave} style={{ cursor: 'pointer' }}>
              <Bookmark size={18} color={post.saved ? '#2563EB' : '#9CA3AF'} fill={post.saved ? '#2563EB' : 'none'} />
            </div>
          </div>

          <div className="forum-post-content" style={{ padding: '0 16px', marginBottom: 12 }}>{post.content}</div>
          {post.images.length > 0 && (
            <div style={{ padding: '0 16px', marginBottom: 16, display: 'grid', gap: 8 }}>
              {post.images.map((url, idx) => (
                <img key={idx} src={url} alt="Attachment" style={{ width: '100%', borderRadius: 12, display: 'block' }} />
              ))}
            </div>
          )}
          {post.tags.length > 0 && (
            <div className="forum-post-tags" style={{ padding: '0 16px' }}>
              {post.tags.map(tag => <span key={tag}>{tag}</span>)}
            </div>
          )}

          <div className="forum-post-actions" style={{ padding: '0 16px' }}>
            <div className="forum-action-btn" onClick={handleLike}>
              <Heart size={18} color={post.liked ? '#EF4444' : 'currentColor'} fill={post.liked ? '#EF4444' : 'none'} /> {post.likes}
            </div>
            <div className="forum-action-btn" onClick={handleCommentClick}>
              <MessageSquare size={18} /> {comments.length}
            </div>
            <div className="forum-action-btn"><Share2 size={18} /> {post.shares}</div>
          </div>
        </div>

        <div style={{ marginTop: 24 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 24 }}>{comments.length} Komentar</div>

          {comments.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF', padding: '40px 0' }}>
              <MessageCircle size={32} color="#D1D5DB" style={{ marginBottom: 12 }} />
              <div style={{ fontSize: 14 }}>Belum ada komentar. Jadilah yang pertama!</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {comments.map(c => (
                <div key={c.id} style={{ display: 'flex', gap: 12 }}>
                  <div className="forum-avatar" style={{ background: '#3B82F6', width: 36, height: 36, fontSize: 13, flexShrink: 0 }}>
                    {c.initials}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>{c.author}</span>
                      <span style={{ fontSize: 10, background: c.authorRole === 'PEMILIK' ? '#DBEAFE' : '#F3E8FF', color: c.authorRole === 'PEMILIK' ? '#2563EB' : '#7C3AED', padding: '2px 6px', borderRadius: 10 }}>
                        {c.authorRole === 'PEMILIK' ? 'Pemilik UMKM' : 'Calon Pemilik'}
                      </span>
                      <span style={{ fontSize: 12, color: '#9CA3AF' }}>{c.time}</span>
                    </div>
                    <div style={{ fontSize: 14, color: '#374151', lineHeight: 1.5, background: '#F3F4F6', padding: '10px 14px', borderRadius: '0 16px 16px 16px' }}>
                      {c.text}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: 'max(0px, calc(50vw - 195px))', width: 'min(100vw, 390px)', background: 'white', padding: '16px 24px', borderTop: '1px solid #F3F4F6', display: 'flex', gap: 12, alignItems: 'flex-end', zIndex: 10 }}>
        <div className="forum-avatar" style={{ background: '#3B82F6', width: 36, height: 36, fontSize: 13, flexShrink: 0, marginBottom: 4 }}>
          {userInitials}
        </div>
        <div style={{ flex: 1, position: 'relative' }}>
          <textarea
            ref={textareaRef}
            placeholder="Tulis komentar..."
            style={{
              width: '100%', border: '1px solid #E5E7EB', borderRadius: 20,
              padding: '12px 44px 12px 16px', fontSize: 14, outline: 'none',
              resize: 'none', overflow: 'hidden', minHeight: 44, maxHeight: 120,
              fontFamily: 'inherit', display: 'block', lineHeight: 1.4,
            }}
            rows={1}
            value={commentText}
            onChange={handleTextareaInput}
          />
          <div style={{ position: 'absolute', right: 14, bottom: 12, cursor: 'pointer', display: 'flex' }} onClick={handleSendComment}>
            <Send size={20} color={commentText.trim() ? '#2563EB' : '#9CA3AF'} />
          </div>
        </div>
      </div>
    </div>
  );
}
