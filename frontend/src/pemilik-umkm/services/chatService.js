import api from './api.js';

export const chatService = {
  listConversations() {
    return api.get('/chat/conversations').then((res) => res.data);
  },
  openConversation(payload) {
    return api.post('/chat/conversations', payload).then((res) => res.data);
  },
  getMessages(conversationId) {
    return api.get(`/chat/conversations/${conversationId}/messages`).then((res) => res.data);
  },
  sendMessage(conversationId, text) {
    return api
      .post(`/chat/conversations/${conversationId}/messages`, { text })
      .then((res) => res.data);
  },
};

/** Berlangganan event chat realtime (SSE) dari backend. Mengembalikan fungsi untuk menutup koneksi. */
export function subscribeChatEvents(onEvent, onOpen) {
  const token = localStorage.getItem('navibiz_token');
  if (!token) return () => {};
  const base = (api.defaults.baseURL || 'http://localhost:3000/api').replace(/\/+$/, '');
  const source = new EventSource(`${base}/chat/events?token=${encodeURIComponent(token)}`);
  source.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data?.type && data.type !== 'ping') onEvent?.(data);
    } catch {
      // Abaikan pesan yang bukan JSON.
    }
  };
  if (onOpen) source.onopen = onOpen;
  return () => source.close();
}
