import { toApiRole, toDbRole } from './helpers.js';

describe('adapter role', () => {
  it('memetakan kode frontend ke role database', () => {
    expect(toDbRole('pemasok')).toBe('pemilik_umkm');
    expect(toDbRole('investor')).toBe('calon_pemilik_umkm');
    expect(toDbRole('konsumen')).toBe('konsumen');
    expect(toDbRole('pemilik_umkm')).toBe('pemilik_umkm');
    expect(toDbRole('calon_pemilik_umkm')).toBe('calon_pemilik_umkm');
    expect(toDbRole('lainnya')).toBeNull();
  });

  it('memetakan role database ke kode frontend', () => {
    expect(toApiRole('pemilik_umkm')).toBe('pemasok');
    expect(toApiRole('calon_pemilik_umkm')).toBe('investor');
    expect(toApiRole('konsumen')).toBe('konsumen');
  });
});
