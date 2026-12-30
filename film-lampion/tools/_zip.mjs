// ZIP deterministik: urutan tetap, waktu berkas dikunci, jadi sumber sama menghasilkan paket yang sama persis.
import zlib from 'node:zlib';
export function buatZip(berkas) { const D = [], P = []; let o = 0;
  for (const [n, b] of berkas) { const N = Buffer.from(n), z = zlib.deflateRawSync(b, { level: 9 }), h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x800, 6); h.writeUInt16LE(8, 8); h.writeUInt16LE(0x5c21, 12); h.writeUInt32LE(zlib.crc32(b) >>> 0, 14); h.writeUInt32LE(z.length, 18); h.writeUInt32LE(b.length, 22); h.writeUInt16LE(N.length, 26);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50); c.writeUInt16LE(20, 4); h.copy(c, 6, 4, 28); c.writeUInt32LE(o, 42); D.push(h, N, z); P.push(c, N); o += 30 + N.length + z.length; }
  const p = Buffer.concat(P), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50); e.writeUInt16LE(berkas.length, 8); e.writeUInt16LE(berkas.length, 10); e.writeUInt32LE(p.length, 12); e.writeUInt32LE(o, 16); return Buffer.concat([...D, p, e]); }
