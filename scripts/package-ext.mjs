import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const OUT_DIR = path.join(ROOT, 'release');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const OUT_FILE = path.join(OUT_DIR, `eifokladka-${pkg.version}.xpi`);

if (!fs.existsSync(DIST_DIR)) {
  console.error('Missing dist/. Run "npm run build" first.');
  process.exit(1);
}

fs.mkdirSync(OUT_DIR, { recursive: true });

function collectFiles(dir, base = dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.DS_Store' || entry.name === 'Thumbs.db') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, base));
    } else if (entry.isFile()) {
      results.push({
        full,
        rel: path.relative(base, full).split(path.sep).join('/'),
      });
    }
  }
  return results.sort((a, b) => a.rel.localeCompare(b.rel));
}

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

const files = collectFiles(DIST_DIR);
const localParts = [];
const centralParts = [];
let offset = 0;

for (const file of files) {
  const nameBuf = Buffer.from(file.rel, 'utf8');
  const raw = fs.readFileSync(file.full);
  const compressed = zlib.deflateRawSync(raw, { level: 9 });
  const useDeflate = compressed.length < raw.length;
  const payload = useDeflate ? compressed : raw;
  const method = useDeflate ? 8 : 0;
  const crc = crc32(raw);

  // Local file header (30 bytes + name)
  const lh = Buffer.alloc(30);
  lh.writeUInt32LE(0x04034b50, 0);
  lh.writeUInt16LE(20, 4); // version needed
  lh.writeUInt16LE(0x0800, 6); // UTF-8
  lh.writeUInt16LE(method, 8);
  lh.writeUInt16LE(0, 10); // mod time
  lh.writeUInt16LE(0x5821, 12); // mod date (deterministic)
  lh.writeUInt32LE(crc, 14);
  lh.writeUInt32LE(payload.length, 18);
  lh.writeUInt32LE(raw.length, 22);
  lh.writeUInt16LE(nameBuf.length, 26);
  lh.writeUInt16LE(0, 28);

  localParts.push(lh, nameBuf, payload);

  // Central directory header (46 bytes + name)
  const ch = Buffer.alloc(46);
  ch.writeUInt32LE(0x02014b50, 0);
  ch.writeUInt16LE(20, 4);
  ch.writeUInt16LE(20, 6);
  ch.writeUInt16LE(0x0800, 8);
  ch.writeUInt16LE(method, 10);
  ch.writeUInt16LE(0, 12);
  ch.writeUInt16LE(0x5821, 14);
  ch.writeUInt32LE(crc, 16);
  ch.writeUInt32LE(payload.length, 20);
  ch.writeUInt32LE(raw.length, 24);
  ch.writeUInt16LE(nameBuf.length, 28);
  ch.writeUInt16LE(0, 30);
  ch.writeUInt16LE(0, 32);
  ch.writeUInt16LE(0, 34);
  ch.writeUInt16LE(0, 36);
  ch.writeUInt32LE(0, 38);
  ch.writeUInt32LE(offset, 42);

  centralParts.push(ch, nameBuf);
  offset += lh.length + nameBuf.length + payload.length;
}

const centralSize = centralParts.reduce((s, b) => s + b.length, 0);
const eocd = Buffer.alloc(22);
eocd.writeUInt32LE(0x06054b50, 0);
eocd.writeUInt16LE(0, 4);
eocd.writeUInt16LE(0, 6);
eocd.writeUInt16LE(files.length, 8);
eocd.writeUInt16LE(files.length, 10);
eocd.writeUInt32LE(centralSize, 12);
eocd.writeUInt32LE(offset, 16);
eocd.writeUInt16LE(0, 20);

const archive = Buffer.concat([...localParts, ...centralParts, eocd]);
fs.writeFileSync(OUT_FILE, archive);
console.log(`Packaged ${files.length} files -> ${path.relative(ROOT, OUT_FILE)} (${(archive.length / 1024).toFixed(1)} KB)`);
