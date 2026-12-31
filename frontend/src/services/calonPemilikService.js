/**
 * @file calonPemilikService.js
 * Service layer terpusat untuk seluruh kebutuhan data role Calon Pemilik UMKM.
 *
 * MODE MOCK (default saat ini): data disimpan di localStorage agar interaktif & persisten.
 * MODE API (nanti NestJS + Supabase): set VITE_USE_MOCK=false & VITE_API_URL di .env.
 */

import { apiRequest, setAccessToken, simulateDelay, USE_MOCK } from './apiClient.js';
import {
  INITIAL_BPLAN,
  INITIAL_CHAT_MESSAGES,
  INITIAL_FORUM_THREADS,
  INITIAL_IDE_VALIDASI,
  INITIAL_LEGAL_DOCS,
  INITIAL_MODAL_DATA,
  INITIAL_NOTIFICATIONS,
  INITIAL_OPPORTUNITY_AREAS,
  INITIAL_PERSIAPAN_BUKA,
  INITIAL_RECOMMENDATIONS,
  INITIAL_ROADMAP_STATE,
  INITIAL_USER,
  QUIZ_QUESTIONS,
} from './mockData.js';

const STORAGE_KEYS = {
  user: 'nb_mock_user',
  quiz: 'nb_mock_quiz',
  selectedRec: 'nb_mock_selected_rec',
  roadmap: 'nb_mock_roadmap',
  ide: 'nb_mock_ide_validasi',
  modal: 'nb_mock_modal_data',
  bplan: 'nb_mock_bplan',
  legal: 'nb_mock_legal_docs',
  persiapan: 'nb_mock_persiapan_buka',
  forum: 'nb_mock_forum_threads',
  chat: 'nb_mock_chat_messages',
  notifications: 'nb_mock_notifications',
  savedLocations: 'nb_saved_locations',
  selectedLocation: 'nb_selected_location',
};

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  return value;
}

function nowTime() {
  return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

export const calonPemilikService = {
  /* === AUTH === */
  async login({ email, phone, password }) {
    if (!USE_MOCK) {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, phone, password },
      });
      if (res?.data?.accessToken) setAccessToken(res.data.accessToken);
      return res.data;
    }

    await simulateDelay(400);
    if (!password || password.length < 6) {
      throw new Error('Email/nomor WhatsApp atau password tidak sesuai.');
    }
    const existing = readStore(STORAGE_KEYS.user, INITIAL_USER);
    const user = {
      ...existing,
      email: email || existing.email,
      phone: phone || existing.phone,
    };
    writeStore(STORAGE_KEYS.user, user);
    setAccessToken('mock-jwt-token-calon-pemilik');
    return { user, accessToken: 'mock-jwt-token-calon-pemilik' };
  },

  async register({ name, email, phone, password, address, district, city }) {
    if (!USE_MOCK) {
      const res = await apiRequest('/auth/register', {
        method: 'POST',
        body: { name, email, phone, password, address, district, city, role: 'calon_pemilik' },
      });
      if (res?.data?.accessToken) setAccessToken(res.data.accessToken);
      return res.data ?? res;
    }

    await simulateDelay(450);
    const user = {
      ...INITIAL_USER,
      id: `u-${Date.now()}`,
      name,
      email,
      phone,
      address,
      district,
      city,
      role: 'calon_pemilik',
      isVerified: true,
      hasCompletedQuiz: false,
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    writeStore(STORAGE_KEYS.user, user);
    setAccessToken('mock-jwt-token-calon-pemilik');
    return { user, accessToken: 'mock-jwt-token-calon-pemilik' };
  },

  async verifyOtp({ otp }) {
    if (!USE_MOCK) {
      const res = await apiRequest('/auth/verify-otp', {
        method: 'POST',
        body: { otp },
      });
      if (res?.data?.accessToken) setAccessToken(res.data.accessToken);
      return res.data;
    }

    await simulateDelay(400);
    if (!/^\d{6}$/.test(otp)) {
      throw new Error('Kode OTP harus berupa 6 digit angka.');
    }
    const user = { ...readStore(STORAGE_KEYS.user, INITIAL_USER), isVerified: true };
    writeStore(STORAGE_KEYS.user, user);
    setAccessToken('mock-jwt-token-calon-pemilik');
    return { user, accessToken: 'mock-jwt-token-calon-pemilik' };
  },

  async logout() {
    if (!USE_MOCK) {
      await apiRequest('/auth/logout', { method: 'POST' }).catch(() => {});
    }
    setAccessToken('');
  },

  async getProfile() {
    if (!USE_MOCK) {
      const res = await apiRequest('/profile/me');
      return res.data;
    }
    await simulateDelay(150);
    return readStore(STORAGE_KEYS.user, INITIAL_USER);
  },

  async updateProfile(patch) {
    if (!USE_MOCK) {
      const res = await apiRequest('/profile/me', { method: 'PATCH', body: patch });
      return res.data;
    }
    await simulateDelay(250);
    const updated = { ...readStore(STORAGE_KEYS.user, INITIAL_USER), ...patch };
    return writeStore(STORAGE_KEYS.user, updated);
  },

  async upgradeToPemilik() {
    if (!USE_MOCK) {
      const res = await apiRequest('/profile/upgrade-role', {
        method: 'POST',
        body: { targetRole: 'pemilik_umkm' },
      });
      return res.data;
    }
    await simulateDelay(350);
    const updated = { ...readStore(STORAGE_KEYS.user, INITIAL_USER), role: 'pemilik_umkm' };
    return writeStore(STORAGE_KEYS.user, updated);
  },

  /* === QUIZ ONBOARDING === */
  async getQuizQuestions() {
    if (!USE_MOCK) {
      const res = await apiRequest('/onboarding/quiz/questions');
      return res.data;
    }
    await simulateDelay(150);
    return QUIZ_QUESTIONS;
  },

  async submitQuiz(answers) {
    // Setiap submit quiz baru, pastikan progres roadmap & lokasi terpilih direset ke awal
    localStorage.removeItem(STORAGE_KEYS.savedLocations);
    localStorage.removeItem(STORAGE_KEYS.selectedLocation);

    if (!USE_MOCK) {
      const res = await apiRequest('/onboarding/quiz/submit', { method: 'POST', body: answers });
      return res.data;
    }
    await simulateDelay(450);
    writeStore(STORAGE_KEYS.quiz, answers);
    writeStore(STORAGE_KEYS.roadmap, {
      userId: readStore(STORAGE_KEYS.user, INITIAL_USER).id,
      currentStage: 1,
      completionPct: 0,
      completedStages: [],
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    const user = { ...readStore(STORAGE_KEYS.user, INITIAL_USER), hasCompletedQuiz: true };
    writeStore(STORAGE_KEYS.user, user);

    // Sync ringkasan quiz ke Tahap 1
    const ide = readStore(STORAGE_KEYS.ide, INITIAL_IDE_VALIDASI);
    writeStore(STORAGE_KEYS.ide, { ...ide, quizSummary: answers });

    // Urutkan rekomendasi berdasarkan sektor pilihan user
    const recs = INITIAL_RECOMMENDATIONS.map((r) => {
      const matchSector = answers.bidangUsaha && r.sector.toLowerCase().includes(answers.bidangUsaha.toLowerCase());
      return {
        ...r,
        matchScore: matchSector ? Math.min(94, r.matchScore + 8) : r.matchScore,
      };
    }).sort((a, b) => b.matchScore - a.matchScore);

    return recs.map((r, idx) => ({ ...r, isTopPick: idx === 0 }));
  },

  async resetQuizAndData() {
    if (!USE_MOCK) {
      await apiRequest('/onboarding/quiz/reset', { method: 'POST' });
    } else {
      await simulateDelay(300);
      localStorage.removeItem(STORAGE_KEYS.quiz);
      localStorage.removeItem(STORAGE_KEYS.selectedRec);
      localStorage.removeItem(STORAGE_KEYS.roadmap);
      localStorage.removeItem(STORAGE_KEYS.ide);
      localStorage.removeItem(STORAGE_KEYS.modal);
      localStorage.removeItem(STORAGE_KEYS.bplan);
      localStorage.removeItem(STORAGE_KEYS.legal);
      localStorage.removeItem(STORAGE_KEYS.persiapan);
      const user = { ...readStore(STORAGE_KEYS.user, INITIAL_USER), hasCompletedQuiz: false };
      writeStore(STORAGE_KEYS.user, user);
    }
    localStorage.removeItem(STORAGE_KEYS.savedLocations);
    localStorage.removeItem(STORAGE_KEYS.selectedLocation);
    return { reset: true };
  },

  async selectRecommendation(recommendation) {
    if (!USE_MOCK) {
      const res = await apiRequest('/onboarding/recommendation/select', {
        method: 'POST',
        body: { recommendationId: recommendation.id },
      });
      return res.data;
    }
    await simulateDelay(200);
    writeStore(STORAGE_KEYS.selectedRec, recommendation);
    const bplan = readStore(STORAGE_KEYS.bplan, INITIAL_BPLAN);
    writeStore(STORAGE_KEYS.bplan, { ...bplan, kategoriBisnis: recommendation.sector });
    return recommendation;
  },

  /* === ROADMAP OVERVIEW === */
  async getRoadmapState() {
    if (!USE_MOCK) {
      const res = await apiRequest('/roadmap');
      return res.data;
    }
    await simulateDelay(220);
    return readStore(STORAGE_KEYS.roadmap, INITIAL_ROADMAP_STATE);
  },

  async advanceStage(targetStage) {
    if (!USE_MOCK) {
      const res = await apiRequest('/roadmap/stage', {
        method: 'PATCH',
        body: { currentStage: targetStage },
      });
      return res.data;
    }
    await simulateDelay(200);
    const current = readStore(STORAGE_KEYS.roadmap, INITIAL_ROADMAP_STATE);
    const nextStage = Math.max(current.currentStage, targetStage);
    const completedCount = Math.min(5, Math.max(0, nextStage - 1));
    const updated = {
      ...current,
      currentStage: nextStage,
      completionPct: Math.round((completedCount / 5) * 100),
      completedStages: Array.from({ length: completedCount }, (_, i) => String(i + 1)),
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    return writeStore(STORAGE_KEYS.roadmap, updated);
  },

  /* === TAHAP 1: IDE & VALIDASI === */
  async getIdeValidasi() {
    if (!USE_MOCK) {
      const res = await apiRequest('/roadmap/stage-1');
      return res.data;
    }
    await simulateDelay(220);
    return readStore(STORAGE_KEYS.ide, INITIAL_IDE_VALIDASI);
  },

  async saveIdeValidasi(data, advance = false) {
    if (!USE_MOCK) {
      const res = await apiRequest('/roadmap/stage-1', {
        method: 'PUT',
        body: { ...data, advance },
      });
      return res.data;
    }
    await simulateDelay(300);
    writeStore(STORAGE_KEYS.ide, data);
    if (advance) await this.advanceStage(2);
    return data;
  },

  /* === TAHAP 2 & HALAMAN MODAL === */
  async getModalData() {
    if (!USE_MOCK) {
      const res = await apiRequest('/roadmap/stage-2');
      return res.data;
    }
    await simulateDelay(220);
    return readStore(STORAGE_KEYS.modal, INITIAL_MODAL_DATA);
  },

  async saveModalData(data, advance = false) {
    if (!USE_MOCK) {
      const res = await apiRequest('/roadmap/stage-2', {
        method: 'PUT',
        body: { ...data, advance },
      });
      return res.data;
    }
    await simulateDelay(300);
    writeStore(STORAGE_KEYS.modal, data);

    // Sinkronkan ringkasan modal ke Business Plan
    const alatTotal = (data.equipment || []).filter((e) => e.selected).reduce((sum, e) => sum + Number(e.price || 0), 0);
    const untung = Number(data.untungPerBulan || 0);
    const bep = untung > 0 ? Math.max(1, Math.ceil(alatTotal / untung)) : 0;
    const bplan = readStore(STORAGE_KEYS.bplan, INITIAL_BPLAN);
    writeStore(STORAGE_KEYS.bplan, {
      ...bplan,
      modalAwal: alatTotal,
      untungPerBulan: untung,
      bepBulan: bep,
    });

    if (advance) await this.advanceStage(3);
    return data;
  },

  /* === TAHAP 3 & BUSINESS PLAN === */
  async getBusinessPlan() {
    if (!USE_MOCK) {
      const res = await apiRequest('/business-plan');
      return res.data;
    }
    await simulateDelay(220);
    return readStore(STORAGE_KEYS.bplan, INITIAL_BPLAN);
  },

  async saveBusinessPlan(data, advance = false) {
    if (!USE_MOCK) {
      const res = await apiRequest('/business-plan', {
        method: 'PUT',
        body: { ...data, advance },
      });
      return res.data;
    }
    await simulateDelay(300);
    const updated = { ...data, updatedAt: new Date().toISOString().slice(0, 10) };
    writeStore(STORAGE_KEYS.bplan, updated);
    if (advance) await this.advanceStage(4);
    return updated;
  },

  /* === TAHAP 4: LEGAL & PERIZINAN === */
  async getLegalDocs() {
    if (!USE_MOCK) {
      const res = await apiRequest('/roadmap/stage-4');
      return res.data;
    }
    await simulateDelay(220);
    return readStore(STORAGE_KEYS.legal, INITIAL_LEGAL_DOCS);
  },

  async saveLegalDocs(docs, advance = false) {
    if (!USE_MOCK) {
      const res = await apiRequest('/roadmap/stage-4', {
        method: 'PUT',
        body: { documents: docs, advance },
      });
      return res.data;
    }
    await simulateDelay(280);
    writeStore(STORAGE_KEYS.legal, docs);
    if (advance) await this.advanceStage(5);
    return docs;
  },

  async uploadLegalProof(docKey, file) {
    if (!USE_MOCK) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('docKey', docKey);
      const res = await apiRequest('/storage/legal-proof', { method: 'POST', body: formData });
      return res.data;
    }
    await simulateDelay(500);
    const docs = readStore(STORAGE_KEYS.legal, INITIAL_LEGAL_DOCS).map((d) =>
      d.key === docKey ? { ...d, fileName: file.name, status: 'On Progres' } : d,
    );
    writeStore(STORAGE_KEYS.legal, docs);
    return { docKey, fileName: file.name, documents: docs };
  },

  /* === TAHAP 5: PERSIAPAN BUKA === */
  async getPersiapanBuka() {
    if (!USE_MOCK) {
      const res = await apiRequest('/roadmap/stage-5');
      return res.data;
    }
    await simulateDelay(220);
    return readStore(STORAGE_KEYS.persiapan, INITIAL_PERSIAPAN_BUKA);
  },

  async savePersiapanBuka(data, complete = false) {
    if (!USE_MOCK) {
      const res = await apiRequest('/roadmap/stage-5', {
        method: 'PUT',
        body: { ...data, complete },
      });
      return res.data;
    }
    await simulateDelay(300);
    writeStore(STORAGE_KEYS.persiapan, data);
    if (complete) await this.advanceStage(6);
    return data;
  },

  /* === PETA PELUANG USAHA & SAVED LOKASI === */
  async getOpportunityAreas({ category = 'Umum', search = '' } = {}) {
    let source = INITIAL_OPPORTUNITY_AREAS;
    if (!USE_MOCK) {
      try {
        const res = await apiRequest('/opportunities', { params: { category, search } });
        const remote = res?.data || [];
        // Gabungkan dengan katalog titik lokal jika kategori baru (mis. Thrift/Retail) belum di-seed di Supabase
        if (remote.length > 0 && category !== 'Umum') {
          return remote;
        }
        const byId = new Map();
        [...INITIAL_OPPORTUNITY_AREAS, ...remote].forEach((a) => byId.set(a.id, a));
        source = Array.from(byId.values());
      } catch {
        source = INITIAL_OPPORTUNITY_AREAS;
      }
    } else {
      await simulateDelay(160);
    }
    const q = search.trim().toLowerCase();
    return source.filter((area) => {
      const catOk =
        category === 'Umum' ||
        String(area.category).toLowerCase() === String(category).toLowerCase();
      const qOk =
        !q ||
        area.name.toLowerCase().includes(q) ||
        area.region.toLowerCase().includes(q) ||
        area.peluangTitle.toLowerCase().includes(q);
      return catOk && qOk;
    });
  },

  getSavedLocations() {
    return readStore(STORAGE_KEYS.savedLocations, []);
  },

  getSelectedLocation() {
    return readStore(STORAGE_KEYS.selectedLocation, null);
  },

  toggleSaveLocation(area) {
    const list = readStore(STORAGE_KEYS.savedLocations, []);
    const exists = list.some((item) => item.id === area.id);
    const updated = exists
      ? list.filter((item) => item.id !== area.id)
      : [{ ...area, savedAt: new Date().toISOString().slice(0, 10) }, ...list];
    writeStore(STORAGE_KEYS.savedLocations, updated);
    return { saved: !exists, items: updated };
  },

  removeSavedLocation(areaId) {
    const list = readStore(STORAGE_KEYS.savedLocations, []).filter((item) => item.id !== areaId);
    writeStore(STORAGE_KEYS.savedLocations, list);
    return list;
  },

  async selectLocationForBplan(area) {
    writeStore(STORAGE_KEYS.selectedLocation, area);
    const current = await this.getBusinessPlan();
    const locLine = `Lokasi usaha: ${area.name} (${area.region}) — Potensi ${area.potensi}`;
    const prevCatatan = (current.operasionalCatatan || '')
      .split('\n')
      .filter((line) => !line.startsWith('Lokasi usaha:'))
      .join('\n')
      .trim();
    const nextCatatan = prevCatatan ? `${locLine}\n${prevCatatan}` : locLine;

    const updated = await this.saveBusinessPlan(
      {
        ...current,
        operasionalCatatan: nextCatatan,
        lokasiUsaha: `${area.name}, ${area.region}`,
      },
      false,
    );
    return { location: area, businessPlan: updated };
  },

  /* === FORUM KOMUNITAS (siap pagination, tab, filter, search) === */
  async getForumThreads({ tab = 'Semua', category = 'Umum', search = '', page = 1, limit = 20 } = {}) {
    if (!USE_MOCK) {
      const res = await apiRequest('/forum/threads', { params: { tab, category, search, page, limit } });
      return res.data;
    }
    await simulateDelay(220);
    let items = readStore(STORAGE_KEYS.forum, INITIAL_FORUM_THREADS);

    if (category && category !== 'Umum') {
      items = items.filter((t) => t.category === category);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (t) =>
          t.content.toLowerCase().includes(q) ||
          t.authorName.toLowerCase().includes(q) ||
          (t.tags || []).some((tag) => tag.toLowerCase().includes(q)),
      );
    }
    if (tab === 'Terpopuler') {
      items = [...items].sort((a, b) => b.likesCount - a.likesCount);
    } else if (tab === 'Untukmu') {
      items = items.filter((t) => ['Kuliner', 'Umum', 'Tips Bisnis'].includes(t.category));
    }

    const total = items.length;
    const start = (page - 1) * limit;
    return {
      items: items.slice(start, start + limit),
      meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  },

  async getForumThreadById(id) {
    if (!USE_MOCK) {
      const res = await apiRequest(`/forum/threads/${id}`);
      return res.data;
    }
    await simulateDelay(180);
    const items = readStore(STORAGE_KEYS.forum, INITIAL_FORUM_THREADS);
    return items.find((t) => t.id === id) || null;
  },

  async createForumThread({ content, category = 'Umum', linkUrl = '', files = [], pollOptions = [] }) {
    if (!USE_MOCK) {
      const formData = new FormData();
      formData.append('content', content);
      formData.append('category', category);
      if (linkUrl) formData.append('linkUrl', linkUrl);
      if (pollOptions.length >= 2) formData.append('pollOptions', JSON.stringify(pollOptions));
      files.forEach((f) => formData.append('media', f));
      const res = await apiRequest('/forum/threads', { method: 'POST', body: formData });
      return res.data;
    }
    await simulateDelay(350);
    const user = readStore(STORAGE_KEYS.user, INITIAL_USER);
    const cleanPolls = pollOptions
      .map((l) => l.trim())
      .filter(Boolean)
      .map((label, idx) => ({ id: `po-${Date.now()}-${idx}`, label, votes: 0 }));

    const newThread = {
      id: `th-${Date.now()}`,
      userId: user.id,
      authorName: user.name,
      authorBusiness: readStore(STORAGE_KEYS.bplan, INITIAL_BPLAN).namaUsaha || 'Calon Wirausaha',
      roleBadge: user.role === 'pemilik_umkm' ? 'PEMILIK' : 'CALON PEMILIK',
      category,
      content,
      tags: [`#${category.replace(/\s+/g, '')}`],
      mediaUrls: files.filter((f) => f.type?.startsWith('image/')).map((f) => URL.createObjectURL(f)),
      linkUrl: linkUrl.trim() || null,
      pollOptions: cleanPolls.length >= 2 ? cleanPolls : null,
      userVotedOptionId: null,
      likesCount: 0,
      isLiked: false,
      isBookmarked: false,
      commentsCount: 0,
      createdAt: 'Baru saja',
      comments: [],
    };
    const all = readStore(STORAGE_KEYS.forum, INITIAL_FORUM_THREADS);
    writeStore(STORAGE_KEYS.forum, [newThread, ...all]);
    return newThread;
  },

  async toggleLikeThread(threadId) {
    if (!USE_MOCK) {
      const res = await apiRequest(`/forum/threads/${threadId}/like`, { method: 'POST' });
      return res.data;
    }
    const all = readStore(STORAGE_KEYS.forum, INITIAL_FORUM_THREADS).map((t) => {
      if (t.id !== threadId) return t;
      const isLiked = !t.isLiked;
      return { ...t, isLiked, likesCount: Math.max(0, t.likesCount + (isLiked ? 1 : -1)) };
    });
    writeStore(STORAGE_KEYS.forum, all);
    return all.find((t) => t.id === threadId);
  },

  async toggleBookmarkThread(threadId) {
    if (!USE_MOCK) {
      const res = await apiRequest(`/forum/threads/${threadId}/bookmark`, { method: 'POST' });
      return res.data;
    }
    const all = readStore(STORAGE_KEYS.forum, INITIAL_FORUM_THREADS).map((t) =>
      t.id === threadId ? { ...t, isBookmarked: !t.isBookmarked } : t,
    );
    writeStore(STORAGE_KEYS.forum, all);
    return all.find((t) => t.id === threadId);
  },

  async votePoll(threadId, optionId) {
    if (!USE_MOCK) {
      const res = await apiRequest(`/forum/threads/${threadId}/poll-vote`, {
        method: 'POST',
        body: { optionId },
      });
      return res.data;
    }
    const all = readStore(STORAGE_KEYS.forum, INITIAL_FORUM_THREADS).map((t) => {
      if (t.id !== threadId || !t.pollOptions) return t;
      const prevVote = t.userVotedOptionId;
      const pollOptions = t.pollOptions.map((opt) => {
        let votes = opt.votes;
        if (opt.id === prevVote) votes = Math.max(0, votes - 1);
        if (opt.id === optionId && prevVote !== optionId) votes += 1;
        return { ...opt, votes };
      });
      return { ...t, pollOptions, userVotedOptionId: prevVote === optionId ? null : optionId };
    });
    writeStore(STORAGE_KEYS.forum, all);
    return all.find((t) => t.id === threadId);
  },

  async addForumComment(threadId, content) {
    if (!USE_MOCK) {
      const res = await apiRequest(`/forum/threads/${threadId}/comments`, {
        method: 'POST',
        body: { content },
      });
      return res.data;
    }
    await simulateDelay(250);
    const user = readStore(STORAGE_KEYS.user, INITIAL_USER);
    const comment = {
      id: `cm-${Date.now()}`,
      threadId,
      authorName: user.name,
      authorRole: user.role === 'pemilik_umkm' ? 'PEMILIK' : 'CALON PEMILIK',
      content,
      createdAt: 'Baru saja',
    };
    const all = readStore(STORAGE_KEYS.forum, INITIAL_FORUM_THREADS).map((t) => {
      if (t.id !== threadId) return t;
      const comments = [...(t.comments || []), comment];
      return { ...t, comments, commentsCount: comments.length };
    });
    writeStore(STORAGE_KEYS.forum, all);
    return all.find((t) => t.id === threadId);
  },

  async deleteForumThread(threadId) {
    if (!USE_MOCK) {
      await apiRequest(`/forum/threads/${threadId}`, { method: 'DELETE' });
      return true;
    }
    const all = readStore(STORAGE_KEYS.forum, INITIAL_FORUM_THREADS).filter((t) => t.id !== threadId);
    writeStore(STORAGE_KEYS.forum, all);
    return true;
  },

  /* === AI CHATBOT (TANPA API KEY DI FRONTEND!) === */
  async getChatHistory() {
    if (!USE_MOCK) {
      const res = await apiRequest('/ai-chat/history');
      return res.data;
    }
    await simulateDelay(180);
    return readStore(STORAGE_KEYS.chat, INITIAL_CHAT_MESSAGES);
  },

  async sendChatMessage(text) {
    if (!USE_MOCK) {
      const res = await apiRequest('/ai-chat/messages', {
        method: 'POST',
        body: { message: text },
      });
      return res.data;
    }

    const userMsg = { id: `m-u-${Date.now()}`, role: 'user', text, timestamp: nowTime(), card: null };
    const lower = text.toLowerCase();
    await simulateDelay(650);

    let replyText = 'Baik! Berdasarkan data bisnismu, fokuslah pada validasi pelanggan sekitar terlebih dahulu lalu rapikan pencatatan modal harian.';
    let card = null;

    if (lower.includes('nib') || lower.includes('izin') || lower.includes('legal')) {
      replyText = 'Saya sudah cek progres dokumen legalitasmu. Berikut ringkasannya:';
      card = {
        badge: 'ANALISIS AI',
        description: 'Berdasarkan data terakhir, NIB Anda sedang dalam tahap input data usaha & lokasi.',
        progressLabel: 'Progres Berkas NIB',
        progressPct: 68,
      };
    } else if (lower.includes('modal') || lower.includes('biaya') || lower.includes('bep')) {
      replyText = 'Alokasi bahan baku saat ini sekitar 75% dari biaya operasional. Coba cari supplier grosir agar margin naik 5–8% dan BEP lebih cepat dari 4 bulan!';
    } else if (lower.includes('pemasaran') || lower.includes('tips') || lower.includes('promo')) {
      replyText = 'Coba 3 langkah cepat minggu ini:\n1. Broadcast WhatsApp ke 50 kontak terdekat\n2. Upload 3 video proses masak di IG/TikTok\n3. Promo bundling makan siang Rp20rb di hari Jumat.';
    }

    const botMsg = { id: `m-b-${Date.now() + 1}`, role: 'bot', text: replyText, timestamp: nowTime(), card };
    const updated = [...readStore(STORAGE_KEYS.chat, INITIAL_CHAT_MESSAGES), userMsg, botMsg];
    writeStore(STORAGE_KEYS.chat, updated);
    return updated;
  },

  /* === NOTIFIKASI === */
  async getNotifications() {
    if (!USE_MOCK) {
      const res = await apiRequest('/notifications');
      return res.data;
    }
    return readStore(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS);
  },

  async markAllNotificationsRead() {
    if (!USE_MOCK) {
      await apiRequest('/notifications/read-all', { method: 'POST' });
    }
    const updated = readStore(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS).map((n) => ({ ...n, read: true }));
    return writeStore(STORAGE_KEYS.notifications, updated);
  },
};