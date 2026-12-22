import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, Heart, MessageSquare, Share2, CheckCircle, MessageCircle, Send } from 'lucide-react';
import api from '../services/api';

const mockPosts = {
  '1': {
    id: '1',
    author: 'Bu Sari Dewi',
    initials: 'SD',
    color: '#F43F5E',
    verified: true,
    shop: 'Warung Bu Sari',
    category: 'Tips Bisnis',
    time: '2 jam lalu',
    content: 'Tips: Jangan lupa foto produk dengan pencahayaan yang baik! Saya meningkatkan penjualan 40% hanya dengan memperbaiki foto produk di WA. Natural light = foto lebih menarik. Coba foto di dekat jendela pagi hari! 📸✨',
    tags: ['#PhotographyTips', '#UMKM', '#Marketing'],
    likes: 89,
    comments: 23,
    shares: 45,
    liked: false,
    saved: false
  }
};

export default function ForumDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [post, setPost] = useState(mockPosts[id] || mockPosts['1']);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);
  const [user, setUser] = useState({});
  const [loading, setLoading] = useState(true);
  const textareaRef = useRef(null);

  useEffect(() => {
    const localUser = JSON.parse(localStorage.getItem('navibiz_user') || '{}');
    setUser(localUser);

    // Fetch real post from API
    api.get(`/forum/${id}`)
      .then(res => {
        if (res.data && res.data.data) {
          const p = res.data.data;
          setPost({
            id: p.id,
            author: p.author,
            initials: p.author ? p.author.substring(0, 2).toUpperCase() : 'U',
            color: '#3B82F6',
            verified: false,
            shop: 'Toko',
            category: p.category || 'Umum',
            time: new Date(p.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
            content: p.body,
            image: p.image,
            tags: p.tags ? p.tags.split(',') : [],
            likes: Number(p.likes) || 0,
            comments: 0,
            shares: 0,
            liked: false,
            saved: false
          });
        }
      })
      .catch(err => {
        console.error("Gagal memuat post", err);
      });

    // Fetch comments
    api.get(`/forum/${id}/comments`)
      .then(res => {
        if (res.data && res.data.data) {
          const dbComments = res.data.data.map(c => ({
            id: c.id,
            author: c.author,
            initials: c.author ? c.author.substring(0, 2).toUpperCase() : 'U',
            text: c.text,
            time: new Date(c.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
          }));
          setComments(dbComments);
        }
      })
      .catch(err => {
        console.error("Gagal memuat komentar", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);
  
  const userInitials = user?.full_name ? user.full_name.substring(0, 2).toUpperCase() : 'BS';
  const userName = user?.full_name || 'Bu Sari Dewi';

  const handleLike = () => {
    const newLikes = post.liked ? post.likes - 1 : post.likes + 1;
    setPost(prev => ({
      ...prev,
      liked: !prev.liked,
      likes: newLikes
    }));

    // Update in database if it's a real post
    api.put(`/forum/${id}/like`, { likes: newLikes }).catch(err => {
      console.error('Failed to update likes', err);
    });
  };

  const handleSave = () => {
    setPost(prev => ({
      ...prev,
      saved: !prev.saved
    }));
  };

  const handleCommentClick = () => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleSendComment = async () => {
    if (!commentText.trim()) return;
    
    try {
      const res = await api.post(`/forum/${id}/comments`, {
        author: userName,
        text: commentText
      });
      
      if (res.data && res.data.data) {
        const c = res.data.data;
        const newComment = {
          id: c.id,
          author: c.author,
          initials: c.author ? c.author.substring(0, 2).toUpperCase() : 'U',
          text: c.text,
          time: 'Baru saja'
        };
        setComments([...comments, newComment]);
        setCommentText('');
        
        // reset textarea height
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
        }
      }
    } catch (error) {
      alert('Gagal mengirim komentar');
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
                  <span style={{ background: '#DBEAFE', color: '#2563EB', padding: '2px 6px', borderRadius: 10, fontSize: 10 }}>💡 {post.category}</span>
                  <span>{post.time}</span>
                </div>
              </div>
            </div>
            <div onClick={handleSave} style={{ cursor: 'pointer' }}>
              <Bookmark size={18} color={post.saved ? "#2563EB" : "#9CA3AF"} fill={post.saved ? "#2563EB" : "none"} />
            </div>
          </div>
          
          <div className="forum-post-content" style={{ padding: '0 16px', marginBottom: 12 }}>{post.content}</div>
          {post.image && (
            <div style={{ padding: '0 16px', marginBottom: 16 }}>
              <img src={post.image} alt="Attachment" style={{ width: '100%', borderRadius: 12, display: 'block' }} />
            </div>
          )}
          <div className="forum-post-tags" style={{ padding: '0 16px' }}>
            {post.tags.map(tag => <span key={tag}>{tag}</span>)}
          </div>
          
          <div className="forum-post-actions" style={{ padding: '0 16px' }}>
            <div className="forum-action-btn" onClick={handleLike}>
              <Heart size={18} color={post.liked ? "#EF4444" : "currentColor"} fill={post.liked ? "#EF4444" : "none"} /> {post.likes}
            </div>
            <div className="forum-action-btn" onClick={handleCommentClick}>
              <MessageSquare size={18} /> {post.comments + comments.length}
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
              {comments.map((c) => (
                <div key={c.id} style={{ display: 'flex', gap: 12 }}>
                  <div className="forum-avatar" style={{ background: '#3B82F6', width: 36, height: 36, fontSize: 13, flexShrink: 0 }}>
                    {c.initials}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>{c.author}</span>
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
              fontFamily: 'inherit', display: 'block', lineHeight: 1.4
            }}
            rows={1}
            value={commentText}
            onChange={handleTextareaInput}
          />
          <div style={{ position: 'absolute', right: 14, bottom: 12, cursor: 'pointer', display: 'flex' }} onClick={handleSendComment}>
            <Send size={20} color={commentText.trim() ? "#2563EB" : "#9CA3AF"} />
          </div>
        </div>
      </div>
    </div>
  );
}
