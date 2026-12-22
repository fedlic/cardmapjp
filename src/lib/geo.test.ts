import { describe, expect, it } from 'vitest';
import { isWithinJapan } from './geo';

describe('isWithinJapan', () => {
  it('accepts mainland and island Japan coordinates', () => {
    expect(isWithinJapan(35.6995, 139.7711)).toBe(true); // Akihabara, Tokyo
    expect(isWithinJapan(26.2124, 127.6792)).toBe(true); // Naha, Okinawa
    expect(isWithinJapan(43.0621, 141.3544)).toBe(true); // Sapporo, Hokkaido
  });

  it('rejects coordinates outside Japan', () => {
    // Regression: Trecaforest (Akihabara) once carried the coordinates of a
    // Welsh shop (51.6026, -3.3406) and stretched the area map to a world view.
    expect(isWithinJapan(51.6026, -3.3406)).toBe(false); // Pontypridd, UK
    expect(isWithinJapan(51.5893, 4.5257)).toBe(false); // Oudenbosch, Netherlands
    expect(isWithinJapan(0, 0)).toBe(false);
  });
});
