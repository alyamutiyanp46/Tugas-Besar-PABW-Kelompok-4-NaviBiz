/** Bentuk respons endpoint Pemilik UMKM — sama dengan yang dibaca frontend (`res.data.data`). */
export interface OwnerEnvelope<T> {
  success: true;
  message: string;
  data: T;
}

export function ownerOk<T>(data: T, message = 'OK'): OwnerEnvelope<T> {
  return { success: true, message, data };
}
