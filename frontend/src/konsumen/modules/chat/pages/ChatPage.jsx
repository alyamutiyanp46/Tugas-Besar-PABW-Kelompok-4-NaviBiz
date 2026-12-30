import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { LoadingState, ErrorState } from '../../../shared/components/States';
import { useAuth } from '../../auth/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';
import { getErrorMessage } from '../../../shared/services/api';
import { chatService, subscribeChatEvents } from '../services/chatService';

function formatTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime()))
        return '';
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

/** Halaman Chat Penjual — percakapan langsung konsumen dengan UMKM lewat backend. */
export default function ChatPage() {
    const { umkmId = '' } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { toast } = useToast();
    const [conversation, setConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [text, setText] = useState('');
    const [sending, setSending] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const bottomRef = useRef(null);

    const loadMessages = useCallback(async (conversationId, silent = false) => {
        try {
            const data = await chatService.getMessages(conversationId);
            setConversation((prev) => ({ ...(prev ?? {}), ...(data.conversation ?? {}) }));
            setMessages(data.messages ?? []);
            if (!silent)
                setError('');
        }
        catch (err) {
            if (!silent)
                setError(getErrorMessage(err));
        }
    }, []);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError('');
        setConversation(null);
        setMessages([]);
        (async () => {
            try {
                const conv = await chatService.openConversation(umkmId);
                if (!active)
                    return;
                setConversation(conv);
                const data = await chatService.getMessages(conv.id);
                if (!active)
                    return;
                setConversation((prev) => ({ ...(prev ?? {}), ...(data.conversation ?? {}) }));
                setMessages(data.messages ?? []);
            }
            catch (err) {
                if (active)
                    setError(getErrorMessage(err));
            }
            finally {
                if (active)
                    setLoading(false);
            }
        })();
        return () => { active = false; };
    }, [umkmId, reloadKey]);

    useEffect(() => {
        const conversationId = conversation?.id;
        if (!conversationId)
            return undefined;
        return subscribeChatEvents((event) => {
            if (event.type === 'message' && event.conversationId === conversationId && event.message) {
                setMessages((prev) => prev.some((message) => message.id === event.message.id)
                    ? prev
                    : [...prev, event.message]);
                if (event.conversation)
                    setConversation((prev) => ({ ...(prev ?? {}), ...event.conversation }));
            }
        }, () => {
            loadMessages(conversationId, true);
        });
    }, [conversation?.id, loadMessages]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, [messages]);

    const handleSend = async (event) => {
        event.preventDefault();
        const clean = text.trim();
        if (!clean || !conversation?.id || sending)
            return;
        setSending(true);
        try {
            await chatService.sendMessage(conversation.id, clean);
            setText('');
            await loadMessages(conversation.id, true);
        }
        catch (err) {
            toast(getErrorMessage(err), 'error');
        }
        finally {
            setSending(false);
        }
    };

    return (<div className="page chat-page">
      <header className="app-header app-header--surface">
        <button type="button" className="icon-btn" aria-label="Kembali" onClick={() => navigate(-1)}>
          <Icon name="arrow_back" size={22}/>
        </button>
        <div className="grow">
          <p className="location-label">Chat Penjual</p>
          <h1 className="top-bar__title">{conversation?.umkmName || 'Memuat...'}</h1>
        </div>
        <span className="chat-online" aria-label="Percakapan dengan penjual">
          <Icon name="storefront" size={20}/>
        </span>
      </header>

      <main className="chat-thread">
        {loading && <LoadingState label="Memuat percakapan" rows={2}/>}

        {error && !loading && (<ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)}/>)}

        {!loading && !error && messages.length === 0 && (<div className="chat-empty">
            <span className="state__icon">
              <Icon name="chat_bubble" size={28}/>
            </span>
            <p className="state__title">Belum ada pesan</p>
            <p className="state__desc">Tulis pesan untuk mulai bertanya ke penjual.</p>
          </div>)}

        {!loading && !error && messages.map((message) => {
            const mine = message.senderUserId === user?.id;
            return (<div key={message.id} className={`chat-row${mine ? ' is-mine' : ''}`}>
              <div className="chat-bubble">
                <p className="chat-bubble__text">{message.text}</p>
                <span className="chat-bubble__time">{formatTime(message.createdAt)}</span>
              </div>
            </div>);
        })}
        <div ref={bottomRef}/>
      </main>

      <form className="chat-composer" onSubmit={handleSend}>
        <input className="chat-composer__input" value={text} onChange={(event) => setText(event.target.value)} placeholder="Tulis pesan..." aria-label="Tulis pesan" maxLength={2000} disabled={loading || Boolean(error) || sending}/>
        <button type="submit" className="chat-composer__send" aria-label="Kirim pesan" disabled={!text.trim() || sending || !conversation?.id}>
          <Icon name={sending ? 'progress_activity' : 'send'} size={20} filled/>
        </button>
      </form>
    </div>);
}
