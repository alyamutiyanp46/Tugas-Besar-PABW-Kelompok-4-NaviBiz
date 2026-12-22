import { ApiError, USE_MOCK, mockDelay } from './api';

export const uploadService = {
  async uploadImage(file: File): Promise<{ url: string }> {
    if (!USE_MOCK) {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch(`${import.meta.env.VITE_API_URL ?? '/api'}/uploads`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new ApiError('Gagal mengunggah gambar.', response.status);
      return (await response.json()) as { url: string };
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
