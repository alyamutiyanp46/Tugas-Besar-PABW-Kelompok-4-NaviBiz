import { apiRequest, API_BASE_URL, getAccessToken } from '../../../shared/services/api';

export const chatService = {
    /** Buka atau buat percakapan dengan penjual (UMKM). */
    openConversation(umkmId) {
        return apiRequest('/chat/conversations', { method: 'POST', body: { umkmId } });
    },
    /** Ambil detail percakapan beserta seluruh pesannya. */
    getMessages(conversationId) {
        return apiRequest(`/chat/conversations/${conversationId}/messages`);
    },
    /** Kirim pesan ke percakapan. */
    sendMessage(conversationId, text) {
        return apiRequest(`/chat/conversations/${conversationId}/messages`, {
            method: 'POST',
            body: { text },
        });
    },
};

/** Berlangganan event chat realtime (SSE) dari backend. Mengembalikan fungsi untuk menutup koneksi. */
export function subscribeChatEvents(onEvent, onOpen) {
    const token = getAccessToken();
    if (!token)
        return () => { };
    const source = new EventSource(`${API_BASE_URL}/chat/events?token=${encodeURIComponent(token)}`);
    source.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            if (data?.type && data.type !== 'ping')
                onEvent?.(data);
        }
        catch {
            // Abaikan pesan yang bukan JSON.
        }
    };
    if (onOpen)
        source.onopen = onOpen;
    return () => source.close();
}
