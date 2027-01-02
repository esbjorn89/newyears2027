// Samler filer i en ZIP uden komprimering (billeder er allerede komprimeret).
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1;
  return n >>> 0;
});
function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
// fields: [antal bytes, værdi] i little endian
function record(fields) {
  const buf = new DataView(new ArrayBuffer(fields.reduce((n, [size]) => n + size, 0)));
  let o = 0;
  for (const [size, v] of fields) {
    if (size === 2) buf.setUint16(o, v, true); else buf.setUint32(o, v, true);
    o += size;
  }
  return buf.buffer;
}

export async function zip(files) {
  const body = [], index = [];
  let offset = 0, indexSize = 0;
  for (const f of files) {
    const name = new TextEncoder().encode(f.name);
    const crc = crc32(new Uint8Array(await f.arrayBuffer()));
    const d = new Date(f.lastModified);
    const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const day = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const common = [[2, 20], [2, 0x800], [2, 0], [2, time], [2, day], [4, crc], [4, f.size], [4, f.size], [2, name.length], [2, 0]];
    const head = record([[4, 0x04034b50], ...common]);
    body.push(head, name, f);
    index.push(record([[4, 0x02014b50], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]), name);
    offset += head.byteLength + name.length + f.size;
    indexSize += 46 + name.length;
  }
  const end = record([[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, indexSize], [4, offset], [2, 0]]);
  return new Blob([...body, ...index, end], { type: "application/zip" });
}
