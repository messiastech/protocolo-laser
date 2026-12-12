// Gera os ícones PNG do app sem dependências: node tools/make-icons.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";

const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(tipo, dados) {
  const len = Buffer.alloc(4); len.writeUInt32BE(dados.length);
  const td = Buffer.concat([Buffer.from(tipo), dados]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(w, h, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

const sat = (x) => Math.max(0, Math.min(1, x));
function distSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, t = sat(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function sdRoundRect(px, py, s, r) { const qx = Math.abs(px - s / 2) - (s / 2 - r), qy = Math.abs(py - s / 2) - (s / 2 - r); return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; }

function desenhar(S, { maskable }) {
  const buf = Buffer.alloc(S * S * 4);
  const u = S / 64;
  const esc = maskable ? 0.72 : 1;               // área segura para ícone mascarável
  const c = S / 2, map = (v) => c + (v * u - c) * esc;
  const A = [map(14), map(50)], B = [map(50), map(14)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const px = x + 0.5, py = y + 0.5;
    // fundo
    let r = 10, g = 12, b = 16, a = 1;
    if (!maskable) a = sat(0.5 - sdRoundRect(px, py, S, 14 * u));
    // brilho radial vermelho no canto superior direito
    const gr = sat(1 - Math.hypot(px - S * 0.85, py - S * 0.15) / (S * 0.75)) ** 2 * 0.35;
    r += 255 * gr; g += 45 * gr; b += 85 * gr;
    // feixe
    const d = distSeg(px, py, A[0], A[1], B[0], B[1]);
    const halo = Math.exp(-((d / (6 * u * esc)) ** 2)) * 0.9;
    r = r + (255 - r) * halo; g = g + (45 - g) * halo * 0.9; b = b + (85 - b) * halo * 0.9;
    const nucleo = sat(1.4 * u * esc - d + 0.5);
    r = r + (255 - r) * nucleo; g = g + (255 - g) * nucleo; b = b + (255 - b) * nucleo;
    // ponto ciano na ponta
    const dp = Math.hypot(px - B[0], py - B[1]);
    const glowP = Math.exp(-((dp / (9 * u * esc)) ** 2)) * 0.6, pt = sat(5 * u * esc - dp + 0.5);
    r = r + (45 - r) * Math.max(glowP, pt); g = g + (226 - g) * Math.max(glowP, pt); b = b + (230 - b) * Math.max(glowP, pt);
    const i = (y * S + x) * 4;
    buf[i] = Math.min(255, r); buf[i + 1] = Math.min(255, g); buf[i + 2] = Math.min(255, b); buf[i + 3] = Math.round(a * 255);
  }
  return png(S, S, buf);
}

mkdirSync("icons", { recursive: true });
writeFileSync("icons/icon-192.png", desenhar(192, { maskable: false }));
writeFileSync("icons/icon-512.png", desenhar(512, { maskable: false }));
writeFileSync("icons/maskable-512.png", desenhar(512, { maskable: true }));
writeFileSync("icons/icon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<defs><radialGradient id="g" cx=".85" cy=".15" r=".75"><stop offset="0" stop-color="#ff2d55" stop-opacity=".35"/><stop offset="1" stop-color="#ff2d55" stop-opacity="0"/></radialGradient>
<filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
<rect width="64" height="64" rx="14" fill="#0a0c10"/><rect width="64" height="64" rx="14" fill="url(#g)"/>
<path d="M14 50 50 14" stroke="#ff2d55" stroke-width="7" stroke-linecap="round" filter="url(#b)"/>
<path d="M14 50 50 14" stroke="#ff2d55" stroke-width="4" stroke-linecap="round"/>
<path d="M14 50 50 14" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
<circle cx="50" cy="14" r="8" fill="#2de2e6" opacity=".35" filter="url(#b)"/><circle cx="50" cy="14" r="4.5" fill="#2de2e6"/>
</svg>
`);
console.log("Ícones gerados em icons/");
