/** Normalisasi nomor Indonesia ke format internasional tanpa simbol (628xxx). */
export function normalizeWhatsAppNumber(phone) {
    if (!phone)
        return null;
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 9)
        return null;
    if (digits.startsWith('62'))
        return digits;
    if (digits.startsWith('0'))
        return `62${digits.slice(1)}`;
    return `62${digits}`;
}
/** Buka chat WhatsApp di tab baru. Mengembalikan false bila nomor tidak valid. */
export function openWhatsApp(phone, message) {
    const number = normalizeWhatsAppNumber(phone);
    if (!number)
        return false;
    const query = message ? `?text=${encodeURIComponent(message)}` : '';
    window.open(`https://wa.me/${number}${query}`, '_blank', 'noopener,noreferrer');
    return true;
}
