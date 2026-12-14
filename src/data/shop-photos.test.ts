import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SHOP_PHOTOS, getShopPhotos } from './shop-photos';

const publicDir = path.resolve(__dirname, '../../public');

/** Chunk types of a RIFF/WebP file (e.g. ['VP8 '] or ['VP8X', 'EXIF', ...]). */
function webpChunks(file: string): string[] {
  const buf = readFileSync(file);
  const chunks: string[] = [];
  let i = 12;
  while (i + 8 <= buf.length) {
    const size = buf.readUInt32LE(i + 4);
    chunks.push(buf.toString('latin1', i, i + 4));
    i += 8 + size + (size & 1);
  }
  return chunks;
}

describe('shop photos', () => {
  it('returns an empty list for shops without photos', () => {
    expect(getShopPhotos('no-such-shop')).toEqual([]);
  });

  for (const [shopId, photos] of Object.entries(SHOP_PHOTOS)) {
    it(`${shopId}: files exist and carry no metadata`, () => {
      expect(photos.length).toBeGreaterThan(0);
      for (const photo of photos) {
        const file = path.join(publicDir, photo.src);
        expect(existsSync(file)).toBe(true);
        const chunks = webpChunks(file);
        expect(chunks).not.toContain('EXIF');
        expect(chunks).not.toContain('XMP ');
        expect(chunks).not.toContain('ICCP');
      }
    });
  }
});
