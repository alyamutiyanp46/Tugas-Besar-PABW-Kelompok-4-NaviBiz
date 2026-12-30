import { API_BASE_URL, ApiError, USE_MOCK, getAccessToken, mockDelay } from './api';
export const uploadService = {
    async uploadImage(file) {
        if (!USE_MOCK) {
            const formData = new FormData();
            formData.append('file', file);
            const token = getAccessToken();
            const response = await fetch(`${API_BASE_URL}/uploads`, {
                method: 'POST',
                headers: token ? { Authorization: `Bearer ${token}` } : undefined,
                body: formData,
            });
            if (!response.ok) {
                let message = 'Gagal mengunggah gambar.';
                try {
                    const data = (await response.json());
                    if (Array.isArray(data.message))
                        message = data.message.join(', ');
                    else if (data.message)
                        message = data.message;
                }
                catch {
                    // Body bukan JSON — pakai pesan default.
                }
                throw new ApiError(message, response.status);
            }
            return (await response.json());
        }
        await mockDelay(650);
        if (file.size > 5 * 1024 * 1024) {
            throw new ApiError('Ukuran foto melebihi batas 5MB.', 413);
        }
        if (!file.type.startsWith('image/')) {
            throw new ApiError('File harus berupa gambar (JPG, PNG, atau WEBP).', 415);
        }
        const url = URL.createObjectURL(file);
        return { url };
    },
};
