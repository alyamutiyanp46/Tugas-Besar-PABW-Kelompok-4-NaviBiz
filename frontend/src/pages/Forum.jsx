import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Users, Hash, TrendingUp, CheckCircle, Bookmark, Heart, MessageSquare, Share2, Plus, Image as ImageIcon, X, Tag } from 'lucide-react';
import BottomNav from '../components/BottomNav';
import api from '../services/api';

const initialPosts = [
  {
    id: 1,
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
  },
  {
    id: 2,
    author: 'Pak Budi Santoso',
    initials: 'BS',
    color: '#3B82F6',
    verified: false,
    shop: 'Batik Nusantara',
    category: 'Fashion',
    time: '5 jam lalu',
    content: 'Alhamdulillah! Bulan ini omzet batik handmade naik 65% berkat kolaborasi dengan desainer lokal. Kunci sukses: kualitas + storytelling yang kuat. Batik bukan cuma kain, tapi karya seni.',
    tags: ['#Batik', '#Fashion', '#CollaborationWins'],
    likes: 120,
    comments: 34,
    shares: 67,
    liked: false,
    saved: false
  },
  {
    id: 3,
    author: 'Dewi Rahayu',
    initials: 'DR',
    color: '#10B981',
    verified: false,
    shop: 'Katering Sehat Dewi',
    category: 'Kuliner',
    time: '8 jam lalu',
    content: 'PERTANYAAN: Ada yang punya tips cara handle komplain makanan terlambat? Kemarin dapat komplain dari pelanggan karena antar lebih dari 30 menit dari janji.',
    tags: ['#Katering', '#CustomerService', '#Help'],
    likes: 43,
    comments: 67,
    shares: 12,
    liked: false,
    saved: false
  }
];

export default function Forum() {
  const navigate = useNavigate();
  const [activeCat, setActiveCat] = useState('Semua');
  const [showModal, setShowModal] = useState(false);
  const [postText, setPostText] = useState('');
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState({});
  const [newPostCategory, setNewPostCategory] = useState('💬 Umum');
  const [newPostTags, setNewPostTags] = useState('');
  const [newPostImage, setNewPostImage] = useState(null);

  const loadPosts = () => {
    api.get('/forum')
      .then(res => {
        const dbPosts = res.data.data || [];
        // Map database fields to frontend fields
        const mapped = dbPosts.map(p => ({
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
        }));
        
        // Combine with initialPosts for demo purposes
        setPosts([...mapped, ...initialPosts]);
      })
      .catch(err => {
        setPosts(initialPosts);
      });
  };

  useEffect(() => {
    const localUser = JSON.parse(localStorage.getItem('navibiz_user') || '{}');
    setUser(localUser);
    loadPosts();
  }, []);

  const handleLike = (e, id) => {
    e.stopPropagation(); // prevent navigation to detail page
    
    // Find post to calculate new likes
    const post = posts.find(p => p.id === id);
    if (!post) return;
    
    const newLikes = post.liked ? post.likes - 1 : post.likes + 1;
    
    // Optimistic UI update
    setPosts(posts.map(p => {
      if (p.id === id) {
        return { ...p, liked: !p.liked, likes: newLikes };
      }
      return p;
    }));

    // Update in database
    api.put(`/forum/${id}/like`, { likes: newLikes }).catch(err => {
      console.error('Failed to update likes', err);
    });
  };

  const handleSave = (e, id) => {
    e.stopPropagation();
    setPosts(posts.map(p => {
      if (p.id === id) {
        return { ...p, saved: !p.saved };
      }
      return p;
    }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPostImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePost = async () => {
    if (!postText.trim()) return;

    const cleanCategory = newPostCategory.replace(/[\u{1F300}-\u{1F9FF}]/gu, '').trim();
    const generatedTags = newPostTags ? newPostTags.split(',').map(t => t.trim().startsWith('#') ? t.trim() : `#${t.trim()}`).join(',') : `#${cleanCategory.replace(' ', '')}`;

    try {
      await api.post('/forum', {
        author: userName,
        content: postText,
        category: cleanCategory,
        tags: generatedTags,
        image: newPostImage
      });
      
      setShowModal(false);
      setPostText('');
      setNewPostCategory('💬 Umum');
      setNewPostTags('');
      setNewPostImage(null);
      loadPosts();
    } catch (error) {
      alert('Gagal membuat postingan');
    }
  };

  const userInitials = user?.full_name ? user.full_name.substring(0, 2).toUpperCase() : 'BS';
  const userName = user?.full_name || 'Bu Sari Dewi';

  return (
    <div className="phone-shell forum-bg">
      <div className="forum-header" style={{ borderBottom: '1px solid #E5E7EB' }}>
        <button className="forum-header-btn" onClick={() => navigate('/dashboard')}>
          <ArrowLeft size={20} color="#4B5563" />
        </button>
        <div style={{ flex: 1 }}>
          <div className="forum-title">Forum UMKM</div>
          <div className="forum-sub">Komunitas pebisnis Indonesia 🇮🇩</div>
        </div>
        <button className="forum-header-btn" style={{ background: 'transparent' }}>
          <Search size={20} color="#4B5563" />
        </button>
      </div>

      <div className="forum-search" style={{ marginTop: 12, marginBottom: 12 }}>
        <Search size={18} color="#9CA3AF" />
        <input type="text" placeholder="Cari topik, penulis..." />
      </div>

      <div className="forum-cat-scroll" style={{ paddingBottom: 12 }}>
        <button className={`forum-cat-pill ${activeCat === 'Semua' ? 'active' : ''}`} onClick={() => setActiveCat('Semua')}>Semua</button>
        <button className={`forum-cat-pill ${activeCat === 'Tips Bisnis' ? 'active' : ''}`} onClick={() => setActiveCat('Tips Bisnis')}>💡 Tips Bisnis</button>
        <button className={`forum-cat-pill ${activeCat === 'Kuliner' ? 'active' : ''}`} onClick={() => setActiveCat('Kuliner')}>🍽️ Kuliner</button>
        <button className={`forum-cat-pill ${activeCat === 'Fashion' ? 'active' : ''}`} onClick={() => setActiveCat('Fashion')}>👗 Fashion</button>
      </div>

      <div className="forum-trending" style={{ padding: '12px 24px' }}>
        <div className="forum-trend-title" style={{ marginBottom: 8 }}><TrendingUp size={16} color="#3B82F6" /> Trending Hari Ini</div>
        <div className="forum-trend-tags">
          {['#RamadanBisnis', '#TipsUMKM', '#KulinerLokal', '#FashionHandmade', '#DigitalisasiUMKM'].map(tag => (
            <div key={tag} className="forum-tag">{tag}</div>
          ))}
        </div>
      </div>

      <div className="forum-stats" style={{ padding: '8px 24px' }}>
        <div className="forum-stat-item"><Users size={14} color="#3B82F6" /> <strong style={{ color: '#111827' }}>2.847</strong> anggota</div>
        <div className="forum-stat-item"><Hash size={14} color="#8B5CF6" /> <strong style={{ color: '#111827' }}>6</strong> postingan</div>
        <div className="forum-stat-item"><TrendingUp size={14} color="#10B981" /> <strong style={{ color: '#111827' }}>+47</strong> hari ini</div>
      </div>

      <div>
        {posts.filter(p => activeCat === 'Semua' || p.category === activeCat).length === 0 ? (
          <div style={{ padding: '40px 24px', textAlign: 'center', color: '#9CA3AF' }}>Belum ada diskusi untuk kategori ini.</div>
        ) : posts.filter(p => activeCat === 'Semua' || p.category === activeCat).map(post => (
          <div className="forum-post" key={post.id} onClick={() => navigate(`/forum/${post.id}`)} style={{ cursor: 'pointer' }}>
            <div className="forum-post-header">
              <div className="forum-user">
                <div className="forum-avatar" style={{ background: post.color }}>{post.initials}</div>
                <div>
                  <div className="forum-user-name">
                    {post.author} {post.verified && <CheckCircle size={14} color="#3B82F6" fill="#EFF6FF" />}
                  </div>
                  <div className="forum-user-sub">
                    {post.category === 'Tips Bisnis' && <span style={{ background: '#DBEAFE', color: '#2563EB', padding: '2px 6px', borderRadius: 10, fontSize: 10 }}>💡 Tips Bisnis</span>}
                    {post.category === 'Fashion' && <span style={{ background: '#FCE7F3', color: '#DB2777', padding: '2px 6px', borderRadius: 10, fontSize: 10 }}>👗 Fashion</span>}
                    {post.category === 'Kuliner' && <span style={{ background: '#D1FAE5', color: '#059669', padding: '2px 6px', borderRadius: 10, fontSize: 10 }}>🍽️ Kuliner</span>}
                    <span>{post.time}</span>
                  </div>
                </div>
              </div>
              <div onClick={(e) => handleSave(e, post.id)}>
                <Bookmark size={18} color={post.saved ? "#2563EB" : "#9CA3AF"} fill={post.saved ? "#2563EB" : "none"} style={{ flexShrink: 0 }} />
              </div>
            </div>
            <div className="forum-post-content">{post.content}</div>
            {post.image && (
              <div style={{ marginBottom: 12, borderRadius: 12, overflow: 'hidden' }}>
                <img src={post.image} alt="Post Attachment" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
            )}
            <div className="forum-post-tags">
              {post.tags.map(tag => <span key={tag}>{tag}</span>)}
            </div>
            <div className="forum-post-actions">
              <div className="forum-action-btn" onClick={(e) => handleLike(e, post.id)}>
                <Heart size={18} color={post.liked ? "#EF4444" : "currentColor"} fill={post.liked ? "#EF4444" : "none"} /> {post.likes}
              </div>
              <div className="forum-action-btn"><MessageSquare size={18} /> {post.comments}</div>
              <div className="forum-action-btn" onClick={(e) => e.stopPropagation()}><Share2 size={18} /> {post.shares}</div>
              <div style={{ flex: 1, textAlign: 'right', color: '#2563EB', fontWeight: 600 }}>Baca selengkapnya</div>
            </div>
          </div>
        ))}
      </div>

      <button className="forum-fab" onClick={() => setShowModal(true)}>
        <Plus size={20} /> Buat Postingan
      </button>

      {showModal && (
        <div className="sheet-overlay" onClick={() => setShowModal(false)} style={{ position: 'fixed', top: 0, bottom: 0, left: 'max(0px, calc(50vw - 195px))', width: 'min(100vw, 390px)', alignItems: 'center', zIndex: 1000 }}>
          <div className="forum-create-modal" style={{ width: '100%', paddingBottom: 48, borderRadius: '32px 32px 0 0' }} onClick={e => e.stopPropagation()}>
            <div style={{ width: 40, height: 4, background: '#E5E7EB', borderRadius: 2, margin: '0 auto 16px' }}></div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#111827' }}>Buat Postingan</div>
              <button className="forum-header-btn" onClick={() => setShowModal(false)}>
                <X size={20} color="#6B7280" />
              </button>
            </div>

            <div className="forum-user" style={{ marginBottom: 16 }}>
              <div className="forum-avatar" style={{ background: '#3B82F6' }}>{userInitials}</div>
              <div>
                <div className="forum-user-name" style={{ fontSize: 14 }}>{userName}</div>
                <div style={{ fontSize: 12, color: '#6B7280' }}>Pemilik Toko</div>
              </div>
            </div>

            <div style={{ fontSize: 13, color: '#4B5563', marginBottom: 8 }}>Kategori Topik</div>
            <div className="forum-cat-scroll" style={{ padding: '0 0 12px', flexWrap: 'wrap', overflowX: 'visible', gap: 6 }}>
              {['💡 Tips Bisnis', '🍽️ Kuliner', '👗 Fashion', '🔧 Jasa', '🎨 Kerajinan', '💬 Umum'].map(cat => (
                <div 
                  key={cat} 
                  className={`forum-cat-pill ${newPostCategory === cat ? 'active' : ''}`} 
                  style={{ marginBottom: 0, padding: '6px 12px', cursor: 'pointer' }}
                  onClick={() => setNewPostCategory(cat)}
                >
                  {cat}
                </div>
              ))}
            </div>

            <textarea 
              className="forum-textarea" 
              placeholder="Bagikan tips, pertanyaan, atau pengalaman bisnis Anda..."
              value={postText}
              onChange={e => setPostText(e.target.value)}
              style={{ minHeight: 100, marginBottom: 12 }}
            ></textarea>

            <div className="forum-tag-input" style={{ marginBottom: 16 }}>
              <Tag size={18} color="#9CA3AF" />
              <input type="text" placeholder="Tag topik (pisah dengan koma)" value={newPostTags} onChange={e => setNewPostTags(e.target.value)} />
            </div>

            {newPostImage && (
              <div style={{ position: 'relative', marginBottom: 16, borderRadius: 12, overflow: 'hidden' }}>
                <img src={newPostImage} alt="Preview" style={{ width: '100%', maxHeight: 200, objectFit: 'cover' }} />
                <button 
                  onClick={() => setNewPostImage(null)}
                  style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.5)', color: 'white', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <X size={16} />
                </button>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 16 }}>
                <label style={{ cursor: 'pointer' }}>
                  <ImageIcon size={24} color="#9CA3AF" />
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                </label>
                <Hash size={24} color="#9CA3AF" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ fontSize: 13, color: '#9CA3AF' }}>{postText.length}/500</span>
                <button className={`forum-post-btn ${postText.length > 0 ? 'ready' : ''}`} onClick={handlePost}>Posting</button>
              </div>
            </div>
          </div>
        </div>
      )}
      <BottomNav />
    </div>
  );
}
