// İkimiz çizim seti. Hepsi bu uygulama için elle çizildi: 48x48 tuval, düz renkler,
// yuvarlak köşeler, tek ışık yönü. Emoji yerine bunlar kullanılır.

const C = {
  gul: "#f43f5e", koyu: "#9f1239", pembe: "#fda4af", krem: "#fff1e6", ten: "#ffcf9f",
  altin: "#fbbf24", turuncu: "#fb923c", kahve: "#7c4a2d", acik: "#c98a5b", yesil: "#34a27b",
  fistik: "#8bd3a8", mavi: "#3b82c4", gok: "#9bd3f5", mor: "#7c5cc4", lila: "#c9b6f2",
  gece: "#2f2547", gri: "#8d8798", duman: "#d9d4e0", beyaz: "#ffffff",
} as const;

const p = (d: string, fill: string, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const c = (x: number, y: number, r: number, fill: string, extra = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const r = (x: number, y: number, w: number, h: number, rx: number, fill: string, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const e = (x: number, y: number, rx: number, ry: number, fill: string, extra = "") =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const l = (d: string, stroke: string, w = 2.5, extra = "") =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const t = (x: number, y: number, s: string, size: number, fill: string) =>
  `<text x="${x}" y="${y}" font-family="Georgia,serif" font-weight="700" font-size="${size}" text-anchor="middle" fill="${fill}">${s}</text>`;

const HEART = "M24 41C18 36 6 28.5 6 18.5 6 12.5 10.5 8.5 15.5 8.5 19 8.5 22.2 10.4 24 13.5 25.8 10.4 29 8.5 32.5 8.5 37.5 8.5 42 12.5 42 18.5 42 28.5 30 36 24 41Z";
const heart = (x: number, y: number, s: number, fill: string) => `<g transform="translate(${x - 24 * s} ${y - 24 * s}) scale(${s})">${p(HEART, fill)}</g>`;
const STAR = "M24 5l5.6 11.9 13 1.7-9.5 9 2.4 12.900L24 34.2 12.5 40.500l2.4-12.9-9.5-9 13-1.700Z";
const star = (x: number, y: number, s: number, fill: string) => `<g transform="translate(${x - 24 * s} ${y - 24 * s}) scale(${s})">${p(STAR, fill)}</g>`;
const spark = (x: number, y: number, s: number, fill: string) =>
  p(`M${x} ${y - s}Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y}Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s}Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y}Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z`, fill);

// Yüzler uygulamanın kalp biçimli maskotu Kıpır'dır: aynı baş, farklı göz ve ağız
const KIPIR = "#ff8a9f";
const head = (bg: string) =>
  p("M24 44.500C13 40.5 2.5 32 2.5 19.5 2.5 10.5 8.5 5.5 15 5.500c4 0 7.3 2 9 5 1.7-3 5-5 9-5 6.5 0 12.5 5 12.5 14C45.5 32 35 40.5 24 44.500Z", bg) +
  e(12.5, 13, 5.5, 3, C.beyaz, 'opacity=".4" transform="rotate(-32 12.5 13)"');
const eyes = (y = 23) => c(17.5, y, 2.2, C.gece) + c(30.5, y, 2.2, C.gece);
const shut = l("M14 24q3.5-3.5 7 0M27 24q3.5-3.5 7 0", C.gece);
const sleepy = l("M14 23q3.5 3 7 0M27 23q3.5 3 7 0", C.gece);
const cheeks = e(13.5, 29, 2.8, 1.9, C.gul, 'opacity=".35"') + e(34.5, 29, 2.8, 1.9, C.gul, 'opacity=".35"');
const smile = l("M17 30q7 7 14 0", C.gece);
const laugh = p("M15.5 28.500h17c0 6-3.8 9.5-8.5 9.500s-8.5-3.5-8.5-9.500Z", C.gece) + p("M19 35.500q5-3 10 0-2 2.5-5 2.500t-5-2.500Z", C.gul);
const flat = l("M18 32h12", C.gece);
const sad = l("M18 34q6-5 12 0", C.gece);

const cloud = (fill: string, y = 0) => p(`M13 ${32 + y}a7.5 7.5 0 0 1 .8-15A10.5 10.5 0 0 1 34 ${15 + y}a8.5 8.5 0 0 1 1 17Z`, fill);
const sun = (x: number, y: number, s: number) =>
  Array.from({ length: 8 }, (_, i) => `<rect x="${x - 1.4}" y="${y - s * 1.75}" width="2.8" height="${s * 0.5}" rx="1.4" fill="${C.turuncu}" transform="rotate(${i * 45} ${x} ${y})"/>`).join("") + c(x, y, s, C.altin);
const person = (x: number, body: string, hair: string) =>
  p(`M${x - 8} 42c0-9 3-14 8-14s8 5 8 14Z`, body) + c(x, 20, 7, C.ten) + p(`M${x - 7.5} 20c-.5-6 3-9 7.5-9s8 3 7.5 9c-3-1-5-2.5-6-4.5-2 2.5-5 4-9 4.500Z`, hair);
const card = (x: number, y: number, rot: number, inner: string, fill: string = C.beyaz) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">${r(-9, -13, 18, 26, 3, C.gece, 'opacity=".18" transform="translate(1 1.5)"')}${r(-9, -13, 18, 26, 3, fill)}${inner}</g>`;

// Burç işaretleri: gece mavisi madalyon üzerinde altın çizgi
const zodiac = (d: string) => c(24, 24, 20, C.gece) + c(24, 24, 17, "none", `stroke="${C.altin}" stroke-width="1" opacity=".5"`) + l(d, C.altin, 2.8);

export const ART = {
  // --- Yüzler ---
  "yuz-asik": head(KIPIR) + cheeks + heart(16.5, 22, 0.24, C.gul) + heart(31.5, 22, 0.24, C.gul) + laugh,
  "yuz-mutlu": head(KIPIR) + shut + cheeks + smile,
  "yuz-enerjik": head(C.turuncu) + eyes() + laugh + p("M37 3l-6 9h5l-2 8 8-11h-5Z", C.mavi),
  "yuz-rahat": head(C.fistik) + sleepy + cheeks + smile,
  "yuz-romantik": head("#ffb3bf") + shut + cheeks + smile + heart(39, 10, 0.26, C.gul) + heart(8, 13, 0.18, C.gul),
  "yuz-yorgun": head(C.gok) + sleepy + c(24, 33, 3, C.gece) + t(38, 14, "z", 13, C.mavi) + t(44, 7, "z", 8, C.mavi),
  "yuz-stresli": head(C.turuncu) + l("M14 20l6 3-6 3M34 20l-6 3 6 3", C.gece) + l("M16 34q2-4 4 0t4 0 4 0 4 0", C.gece),
  "yuz-uzgun": head(C.gok) + eyes(24) + l("M13 18q3-3 6-2M35 18q-3-3-6-2", C.gece, 2) + sad + p("M32 27q4 5 0 7-4-2 0-7Z", C.mavi),
  "yuz-heyecanli": head(KIPIR) + star(16.5, 22, 0.24, C.gul) + star(31.5, 22, 0.24, C.gul) + laugh,
  "yuz-kahkaha": head(KIPIR) + shut + laugh + p("M9 27q-5 5-1 7 4-1 1-7Z", C.mavi) + p("M39 27q5 5 1 7-4-1-1-7Z", C.mavi),
  "yuz-duz": head(C.duman) + eyes() + flat,
  "yuz-dusunen": head(KIPIR) + eyes(22) + l("M13 16l7-1M28 14l7 3", C.gece, 2) + l("M20 32q5-2 9 1", C.gece) + p("M11 43c0-6 4-9 8-8 3 1 2 4-1 4l3 1c2 3-2 6-5 6-3 0-5-1-5-3Z", C.ten),
  "yuz-utangac": head("#ffb3bf") + eyes() + e(13.5, 29, 4, 2.6, C.gul, 'opacity=".6"') + e(34.5, 29, 4, 2.6, C.gul, 'opacity=".6"') + c(24, 32.5, 2.4, C.koyu),
  "yuz-kizgin": head("#e11d48") + l("M13 18l7 4M35 18l-7 4", C.gece) + eyes(25) + sad + l("M7 9q3 2 2 6M41 9q-3 2-2 6", C.koyu),
  "yuz-ozleyen": head(KIPIR) + c(17, 24, 4, C.gece) + c(31, 24, 4, C.gece) + c(18.5, 22.5, 1.4, C.beyaz) + c(32.5, 22.5, 1.4, C.beyaz) + l("M21 34q3-2.5 6 0", C.gece) + cheeks,
  "yuz-gozluk": head(KIPIR) + r(11, 19, 11.5, 8, 3.5, C.gece) + r(25.5, 19, 11.5, 8, 3.5, C.gece) + l("M22 21h4", C.gece) + l("M14 22l3-1M28.5 22l3-1", C.gri, 1.5) + l("M18 33q7 4 11-2", C.gece),
  "yuz-ter": head(KIPIR) + shut + laugh + p("M39 6q7 8 0 11-7-3 0-11Z", C.mavi),
  seytan: p("M7 13C2 8 3 4 5 1c1 5 5 6 9 6ZM41 13c5-5 4-9 2-12-1 5-5 6-9 6Z", C.koyu) + head("#e11d48") + l("M13 19l7 3M35 19l-7 3", C.gece) + eyes(25) + p("M15 30q9 5 18 0-2 8-9 8t-9-8Z", C.gece) + p("M18 31.500l2 3 2-2.500ZM30 31.500l-2 3-2-2.500Z", C.beyaz),
  "yuz-uyku": p("M38 31A17 17 0 1 1 22 8a14 14 0 0 0 16 23Z", C.altin) + l("M14 27q3 2.5 6 0", C.gece, 2) + t(35, 17, "z", 14, C.mor) + t(43, 9, "z", 9, C.mor),

  // --- Sevgi ---
  kalp: p(HEART, C.gul) + p("M12 15q3-4 7-2.5-5 1.5-6 7-3-1-1-4.500Z", C.beyaz, 'opacity=".5"'),
  kalpler: heart(19, 27, 0.75, C.gul) + heart(36, 15, 0.46, C.pembe),
  "kirik-kalp": p("M24 41C18 36 6 28.5 6 18.5 6 12.5 10.5 8.5 15.5 8.500c3 0 5.5 1.3 7.5 3.500l-4 7 6 5-4 6Z", C.gul) + p("M26 40.500C33 35 43 28 43 18.5 43 12.5 38.5 8.5 33.5 8.500c-3 0-5.5 1.3-7.5 3.500l-3 7 6 5-4 6Z", C.koyu),
  opucuk: p("M4 23c5-6 9-10 14-10 3 0 4.5 1.5 6 3 1.5-1.5 3-3 6-3 5 0 9 4 14 10-6 9-12 13-20 13S10 32 4 23Z", C.gul) + p("M8 23q8-3 16-1 8-2 16 1-8 4-16 4T8 23Z", C.koyu) + p("M13 17q3-2 5-1-3 1-5 3Z", C.beyaz, 'opacity=".6"'),
  sarilma: person(16, C.gul, C.kahve) + person(32, C.mavi, C.gece) + l("M12 35q9 5 17-1", C.koyu, 5) + l("M36 38q-8 4-15 0", "#2563a0", 5) + heart(24, 6, 0.2, C.gul),
  cift: person(16, C.gul, C.kahve) + person(32, C.mavi, C.gece) + heart(24, 7, 0.24, C.gul),
  aile: person(12, C.mor, C.kahve) + person(36, C.yesil, C.gece) + `<g transform="translate(9.5 17) scale(.6)">${person(24, C.altin, C.acik)}</g>`,
  yuzuk: c(24, 30, 12, "none", `stroke="${C.altin}" stroke-width="4.5"`) + p("M16 8h16l5 6-13 11L11 14Z", C.gok) + p("M16 8l3 6h10l3-6ZM19 14l5 11 5-11Z", C.beyaz, 'opacity=".55"'),
  mektup: r(5, 11, 38, 27, 4, C.krem) + p("M5 15q0-4 4-4h30q4 0 4 4L24 28Z", C.pembe) + heart(24, 26, 0.32, C.gul),
  hediye: r(8, 20, 32, 22, 3, C.gul) + r(5, 14, 38, 9, 3, C.koyu) + r(21, 14, 6, 28, 0, C.altin) + l("M24 14c-8 1-12-3-9-7 4-4 8 2 9 7 1-5 5-11 9-7 3 4-1 8-9 7", C.altin, 3),
  gul: l("M24 25v18", C.yesil, 3) + p("M24 36c-7 1-10-2-11-7 6 0 10 2 11 7ZM24 40c6 1 9-1 11-5-5-1-10 0-11 5Z", C.yesil) + c(24, 16, 12, C.gul) + l("M24 16c-1-3 4-4 5-1 1 5-7 7-10 2-2-7 6-11 12-7", C.koyu),
  lale: l("M24 24v19", C.yesil, 3) + p("M24 42C17 40 14 34 13 27c6 2 10 7 11 15ZM24 42c5-3 8-7 10-13-6 2-9 6-10 13Z", C.yesil) + p("M12 8l6 5 6-8 6 8 6-5c2 11-3 19-12 19S10 19 12 8Z", C.gul) + p("M24 5l6 8q0 9-6 14-6-5-6-14Z", C.pembe),
  cikolata: `<g transform="rotate(-14 24 24)">${r(12, 5, 24, 38, 3, C.kahve)}${[0, 1, 2].map((i) => r(15, 8 + i * 8, 8, 6.5, 1.5, C.acik) + r(25, 8 + i * 8, 8, 6.5, 1.5, C.acik)).join("")}${p("M12 30l4 3 4-3 4 3 4-3 4 3 4-3v10q0 3-3 3H15q-3 0-3-3Z", C.gul)}</g>`,
  ayicik: c(12, 12, 6, C.kahve) + c(36, 12, 6, C.kahve) + c(12, 12, 3, C.ten) + c(36, 12, 3, C.ten) + c(24, 25, 17, C.acik) + e(24, 31, 8, 6.5, C.krem) + eyes(22) + e(24, 28, 3, 2.2, C.gece) + l("M20.5 33q3.5 3 7 0", C.gece, 2),

  // --- Durumlar ve yaşam ---
  canta: r(5, 15, 38, 26, 5, C.kahve) + l("M17 15v-4q0-3 3-3h8q3 0 3 3v4", C.gece, 3) + r(5, 24, 38, 4, 0, C.acik) + r(20, 22, 8, 8, 2, C.altin),
  ev: p("M24 5L4 22q3 3 6 1v17q0 3 3 3h22q3 0 3-3V23q3 2 6-1Z", C.krem) + p("M24 4L3 21q2 4 6 2l15-12 15 12q4 2 6-2Z", C.gul) + p("M19 43V32q0-5 5-5t5 5v11Z", C.kahve) + c(26.5, 36, 1.2, C.altin) + r(12, 27, 5, 6, 1, C.gok) + r(31, 27, 5, 6, 1, C.gok),
  araba: p("M4 32v-6q0-4 4-4l5-10q1-2 4-2h13q3 0 5 2l6 9q4 1 4 5v6q0 3-3 3H7q-3 0-3-3Z", C.gul) + p("M15 22l3.5-8q.5-1 2-1H23v9ZM26 13h5q1 0 2 1l5 8H26Z", C.gok) + c(14, 35, 5.5, C.gece) + c(35, 35, 5.5, C.gece) + c(14, 35, 2.2, C.duman) + c(35, 35, 2.2, C.duman),
  kep: p("M12 24v10q12 7 24 0V24Z", C.mor) + p("M24 9L2 20l22 11 22-11Z", C.gece) + l("M42 21v12", C.altin) + c(42, 35, 3, C.altin),
  kosu: c(30, 8, 5, C.ten) + l("M27 16l-7 11 8 5-2 11", C.gul, 5) + l("M20 27l-4 7H7", C.mavi, 5) + l("M27 16l-9-1-4 6M27 17l5 7 7-1", C.ten, 4),
  kahve: p("M8 18h26v12q0 10-10 10h-6Q8 40 8 30Z", C.gul) + l("M34 21h3q5 0 5 5t-5 5h-3", C.gul, 3.5) + e(21, 18, 13, 3.5, C.kahve) + l("M16 11q-3-3 0-6M25 11q-3-3 0-6", C.duman, 2.5) + r(6, 41, 31, 3, 1.5, C.koyu),
  alisveris: p("M9 15h30l3 25q0 3-3 3H9q-3 0-3-3Z", C.gul) + l("M17 20v-7q0-7 7-7t7 7v7", C.koyu, 3) + heart(24, 30, 0.32, C.krem),
  ucak: p("M43 6c-3-2-7 0-10 3l-6 6L8 10l-3 3 15 9-7 7-6-1-2 2 8 4 4 8 2-2-1-6 7-7 9 15 3-3-5-19 6-6c3-3 7-6 5-8Z", C.mavi) + p("M43 6c-3-2-7 0-10 3L15 27l-2 2 4 4L38 13c3-3 7-6 5-7Z", C.gok),

  // --- Hava ---
  gunes: sun(24, 24, 11),
  "parcali-bulut": sun(16, 17, 8) + cloud(C.duman, 6),
  bulut: cloud(C.duman, 2) + p("M16 34a6 6 0 0 1 .5-12A8.5 8.5 0 0 1 33 21a6.5 6.5 0 0 1 1 13Z", C.gri, 'opacity=".45" transform="translate(4 5)"'),
  sis: cloud(C.duman, -6) + l("M7 33h26M14 39h28", C.gri, 3),
  cise: sun(35, 13, 6) + cloud(C.duman, 1) + l("M18 38l-1 4M30 38l-1 4", C.mavi, 3),
  yagmur: cloud(C.gri, -4) + l("M15 33l-3 7M24 33l-3 9M33 33l-3 7", C.mavi, 3),
  kar: cloud(C.duman, -4) + c(14, 36, 2.5, C.gok) + c(24, 40, 2.5, C.gok) + c(33, 35, 2.5, C.gok),
  firtina: cloud(C.gri, -4) + p("M25 26l-9 10h6l-3 9 11-12h-6l4-7Z", C.altin),

  // --- Yemek ---
  puding: e(24, 40, 19, 4, C.duman) + p("M11 38l4-22h18l4 22Z", C.krem) + p("M14 21l1-7q9-5 18 0l1 7q-3 4-5 0-2 5-5 0-3 5-5 0-2 4-5 0Z", C.kahve) + c(24, 9, 3.5, C.gul),
  kahvalti: e(21, 27, 17, 13, C.beyaz, `stroke="${C.duman}" stroke-width="2"`) + c(21, 26, 6.5, C.altin) + c(19, 24, 2, C.beyaz, 'opacity=".6"') + r(39, 8, 3, 32, 1.5, C.gri) + l("M37 8v7q0 3 3.5 3T44 15V8M40.5 8v6", C.gri, 1.8),
  durum: `<g transform="rotate(38 24 24)">${r(14, 4, 20, 40, 9, C.ten)}${p("M14 13q2-9 10-9t10 9q-5 4-10 0-5 4-10 0Z", C.yesil)}${c(20, 10, 2.5, C.gul)}${c(28, 9, 2.5, C.kahve)}${p("M14 24h20v11q0 9-9 9h-2q-9 0-9-9Z", C.beyaz)}${l("M16 31l16-4M16 38l16-4", C.gul, 2)}</g>`,
  icecek: p("M12 14h24l-3 26q-.4 3-3 3H18q-2.6 0-3-3Z", C.turuncu) + p("M12.5 18h23l-1 7q-6 3-11 0t-10 0Z", C.krem, 'opacity=".55"') + r(9, 11, 30, 5, 2.5, C.gul) + l("M25 11l3-8h6", C.koyu, 3),
  zeytin: l("M10 8q18-2 30 14", C.yesil, 3) + p("M20 9c2-6 9-7 13-5-2 6-8 8-13 5Z", C.fistik) + e(16, 27, 8, 10, C.gece) + e(33, 33, 8, 10, C.yesil) + e(13.5, 23, 2, 3, C.beyaz, 'opacity=".5"') + c(33, 41, 2.5, C.gul),
  pizza: p("M24 45L5 12q19-10 38 0Z", C.altin) + p("M5 12q19-10 38 0l-2.5 4.500q-16-8-33 0Z", C.acik) + c(18, 21, 4, C.gul) + c(30, 22, 4, C.gul) + c(24, 32, 3.5, C.gul) + c(24, 18, 1.6, C.yesil) + c(27, 28, 1.6, C.yesil),
  burger: p("M6 21q1-14 18-14t18 14Z", C.acik) + c(17, 13, 1.2, C.krem) + c(25, 11, 1.2, C.krem) + c(32, 14, 1.2, C.krem) + p("M4 23q5-4 10 0t10 0 10 0 10 0v4H4Z", C.yesil) + r(6, 27, 36, 6, 3, C.kahve) + p("M10 27h26l-8 5Z", C.altin) + p("M6 35h36q0 7-6 7H12q-6 0-6-7Z", C.acik),
  tabak: c(24, 25, 14, C.krem, `stroke="${C.duman}" stroke-width="2"`) + c(24, 25, 8.5, C.beyaz) + l("M5 8v9q0 3 2.5 3T10 17V8M7.5 8v32", C.gri, 2) + p("M41 8q5 5 3 17h-3Z", C.gri) + l("M41 10v30", C.gri, 2) + heart(24, 25, 0.24, C.gul),
  tencere: r(8, 19, 32, 22, 6, C.gul) + r(3, 23, 7, 5, 2.5, C.koyu) + r(38, 23, 7, 5, 2.5, C.koyu) + r(6, 15, 36, 5, 2.5, C.koyu) + c(24, 12, 3, C.koyu) + l("M15 9q-3-3 0-6M33 9q-3-3 0-6", C.duman, 2.5),

  // --- Eğlence ve kültür ---
  tv: l("M16 5l8 8 8-8", C.gece, 3) + r(4, 12, 40, 28, 6, C.gece) + r(8, 16, 26, 20, 4, C.gok) + p("M8 30l8-7 6 5 5-4 7 6v2q0 4-4 4H12q-4 0-4-4Z", C.mavi) + c(39, 20, 2, C.gul) + c(39, 27, 2, C.altin),
  klaket: r(5, 18, 38, 24, 4, C.gece) + `<g transform="rotate(-11 6 18)">${r(5, 9, 38, 8, 2, C.gece)}${p("M11 9h6l-4 8H7ZM23 9h6l-4 8h-6ZM35 9h6l-4 8h-6Z", C.krem)}</g>` + p("M20 24l10 6-10 6Z", C.gul),
  mikrofon: `<g transform="rotate(35 24 24)">${r(20, 20, 8, 24, 3, C.gece)}${c(24, 13, 10, C.gri)}${l("M15 13h18M24 4v18M18 6q3 7 0 14M30 6q-3 7 0 14", C.duman, 1.2)}${r(16, 20, 16, 5, 2.5, C.gul)}</g>`,
  nota: l("M17 36V11l22-5v25", C.mor, 4) + p("M17 11l22-5v7l-22 5Z", C.mor) + e(12.5, 36, 6, 5, C.gul) + e(34.5, 31, 6, 5, C.gul),
  zar: `<g transform="rotate(-12 18 28)">${r(6, 16, 24, 24, 6, C.gul)}${[[12, 22], [24, 22], [18, 28], [12, 34], [24, 34]].map(([x, y]) => c(x, y, 2.3, C.beyaz)).join("")}</g><g transform="rotate(14 35 14)">${r(26, 5, 18, 18, 5, C.krem)}${[[31, 10], [39, 18]].map(([x, y]) => c(x, y, 2, C.gul)).join("")}</g>`,
  top: c(24, 24, 19, C.beyaz, `stroke="${C.gece}" stroke-width="2"`) + p("M24 15l8 6-3 9H19l-3-9ZM24 5l6 3-6 4-6-4ZM6 20l5-5 2 6-4 6ZM42 20l-5-5-2 6 4 6ZM13 39l1-7 6 1 2 7ZM35 39l-1-7-6 1-2 7Z", C.gece),
  palet: p("M24 5C12 5 4 13 4 24s8 19 18 19c5 0 5-3 4-6-1-4 1-6 5-6h6c5 0 7-4 7-9C44 12 35 5 24 5Z", C.acik) + c(14, 19, 3.5, C.gul) + c(23, 13, 3.5, C.altin) + c(33, 17, 3.5, C.mavi) + c(13, 29, 3.5, C.yesil),
  maske: p("M4 9q10 4 20 0v13q0 12-10 14Q4 33 4 22Z", C.altin) + l("M8 18q3-3 5 0M16 18q3-3 5 0", C.gece, 2) + p("M8 25q6 3 11 0-1 6-5.5 6T8 25Z", C.gece) + p("M25 15q9 3 19-1v14q-1 11-10 13-9-2-9-13Z", C.mor) + l("M29 24q3 2 5 0M37 24q3 2 4 0M30 35q4-4 8 0", C.gece, 2),
  konusma: p("M4 12q0-6 6-6h18q6 0 6 6v8q0 6-6 6H16l-7 7v-7q-5-1-5-6Z", C.gul) + p("M20 29h9q8 0 8-8v-3h1q6 0 6 6v7q0 5-4 6v6l-7-6h-7q-5 0-6-8Z", C.mor) + c(12, 16, 2, C.beyaz) + c(19, 16, 2, C.beyaz) + c(26, 16, 2, C.beyaz),
  kupa: l("M13 11H6q0 11 9 12M35 11h7q0 11-9 12", C.turuncu, 3.5) + p("M12 6h24v12q0 11-12 12Q12 29 12 18Z", C.altin) + r(21, 28, 6, 8, 0, C.turuncu) + r(13, 35, 22, 7, 2.5, C.kahve) + star(24, 16.5, 0.26, C.beyaz),
  tac: p("M5 13l10 9 9-15 9 15 10-9-4 24H9Z", C.altin) + r(9, 36, 30, 6, 2, C.turuncu) + c(5, 12, 3, C.gul) + c(24, 6, 3, C.gul) + c(43, 12, 3, C.gul) + c(24, 30, 3, C.mavi),
  kutlama: p("M6 43l11-27q9 5 15 16Z", C.gul) + p("M10.5 32l3-7q6 3 9.5 10l-6 3q-2-4-6.5-6Z", C.altin) + l("M26 17q0-8 7-9M33 23q4-5 10-2", C.mor, 3) + c(21, 8, 2.5, C.altin) + c(42, 10, 2.5, C.gul) + c(40, 32, 2.5, C.yesil) + spark(12, 9, 5, C.mavi),
  hedef: c(24, 25, 18, C.gul) + c(24, 25, 12.5, C.beyaz) + c(24, 25, 7, C.gul) + l("M24 25L40 9", C.gece, 3) + p("M36 13l1-7 6-4v5h5l-5 6Z", C.altin),
  tokalasma: p("M2 15l9-4 8 6-4 15-6 2Z", C.gul) + p("M46 15l-9-4-9 5 5 16 7 2Z", C.mavi) + p("M14 17q8-4 12 0l10 11q1 4-3 4 0 4-4 3-1 4-5 2-3 2-6-1L11 28Z", C.ten) + l("M24 18l-5 5q3 4 7 0", C.acik, 2) + l("M27 34l-4-4M31 32l-4-4", C.acik, 1.8),
  terazi: l("M24 7v32M9 13h30", C.gece, 3) + c(24, 7, 3, C.altin) + l("M9 13l-5 13h10ZM39 13l-5 13h10Z", C.gri, 1.8) + p("M2 26h14q0 7-7 7t-7-7ZM32 26h14q0 7-7 7t-7-7Z", C.altin) + r(14, 38, 20, 5, 2.5, C.gece),
  simsek: p("M28 3L9 27h12l-3 18 21-26H26Z", C.altin) + p("M28 3L9 27h5L28 9Z", C.beyaz, 'opacity=".45"'),
  goz: p("M3 24q9-14 21-14t21 14q-9 14-21 14T3 24Z", C.beyaz, `stroke="${C.gece}" stroke-width="2.5"`) + c(24, 24, 9, C.yesil) + c(24, 24, 4.5, C.gece) + c(27, 21, 2, C.beyaz),
  yildiz: p(STAR, C.altin) + p("M24 5l5.6 11.900L24 34.200Z", C.turuncu, 'opacity=".35"'),
  parilti: spark(20, 26, 17, C.altin) + spark(38, 11, 8, C.gul) + spark(38, 38, 6, C.mor),
  filiz: l("M24 43V22", C.yesil, 3.5) + p("M24 26C12 27 7 20 7 11c11 0 17 5 17 15Z", C.yesil) + p("M24 22c0-9 6-14 17-14 0 9-6 15-17 14Z", C.fistik),
  patlama: p("M24 2l5 11 11-6-4 12 10 5-10 5 4 12-11-6-5 11-5-11-11 6 4-12L2 24l10-5L8 7l11 6Z", C.turuncu) + p("M24 13l3 6 6-2-2 6 5 2-5 3 1 5-6-2-3 5-2-5-6 1 2-5-5-3 6-2-1-6 5 2Z", C.altin),
  alev: p("M25 3c2 9 14 13 14 26 0 9-7 15-15 15S9 38 9 29c0-6 3-10 6-13 1 4 2 5 4 6 0-8 1-14 6-19Z", C.gul) + p("M25 21c1 5 7 7 7 14 0 5-4 8-8 8s-8-3-8-8c0-3 2-6 4-7 0 2 1 3 2 3 0-4 1-7 3-10Z", C.altin),
  damla: p("M24 4C14 17 9 24 9 30a15 15 0 0 0 30 0C39 24 34 17 24 4Z", C.mavi) + p("M16 28q0 8 7 9-9 1-10-7 0-4 3-6Z", C.beyaz, 'opacity=".55"'),
  termometre: r(18, 4, 12, 30, 6, C.duman) + c(24, 35, 9.5, C.gul) + r(21.5, 14, 5, 20, 2.5, C.gul) + l("M34 11h5M34 18h5M34 25h5", C.gri, 2.5),
  kartanesi: [0, 60, 120].map((a) => `<g transform="rotate(${a} 24 24)">${l("M24 4v40M18 9l6 5 6-5M18 39l6-5 6 5", C.mavi, 3)}</g>`).join(""),
  galaksi: c(24, 24, 20, C.gece) + `<g transform="rotate(-25 24 24)">${e(24, 24, 17, 6, C.mor)}${e(24, 24, 11, 3.5, C.pembe)}</g>` + c(24, 24, 3.5, C.krem) + c(12, 13, 1.3, C.altin) + c(36, 34, 1.3, C.altin) + c(33, 11, 1, C.beyaz) + c(15, 37, 1, C.beyaz),
  deney: p("M19 5h10v13l11 20q1 5-4 5H12q-5 0-4-5l11-20Z", C.gok) + p("M14.5 27h19L40 38q1 5-4 5H12q-5 0-4-5Z", C.mor) + r(16, 3, 16, 5, 2.5, C.gri) + c(20, 35, 2.5, C.lila) + c(28, 32, 1.8, C.lila) + heart(26, 39, 0.1, C.gul),
  pin: e(24, 43, 8, 2.5, C.gece, 'opacity=".2"') + p("M24 43C15 31 9 25 9 18a15 15 0 0 1 30 0c0 7-6 13-15 25Z", C.gul) + c(24, 18, 6, C.beyaz),
  kas: p("M10 41c-6-4-6-13-3-21l5-12q2-4 6-2l5 3q2 3-2 4l-5 1-1 8c5-4 11-4 16 0 9-2 13 5 12 12-2 9-22 14-33 7Z", C.ten) + l("M31 24q-5 0-7 4", C.acik),
  fil: p("M15 17q-9-9-13 1-2 12 9 14Z", C.gri) + p("M10 26q0-15 15-15t19 14v16h-7v-7H25v7h-7v-8q-1 6-1 8 0 4-5 4t-6-4", C.gri) + p("M19 14q12-3 12 8 0 9-9 10-5-3-3-18Z", C.duman) + c(14, 22, 1.8, C.gece) + p("M11 31l-4 3 6 1Z", C.beyaz),
  timsah: p("M2 27l19-6q4-8 9-3 12 0 16 14l-8 6H20L3 34Z", C.yesil) + p("M4 30l3 4 3-4 3 4 3-4 3 4 3-4", C.beyaz) + c(26, 20, 2.8, C.beyaz) + c(26, 20, 1.3, C.gece) + r(23, 36, 5, 6, 2, C.yesil) + r(36, 36, 5, 6, 2, C.yesil),
  dunya: c(24, 24, 19, C.mavi) + p("M9 14q8-8 14-6 4 4-1 7l-3 6-7 2-2 6-4-2q-2-7 3-13ZM30 12q8 0 11 7-1 5-5 6l-4 7q-6 1-6-7l3-5q-2-6 1-8ZM18 32q6 0 7 5l-3 5-6-3Z", C.fistik),
  sutun: p("M24 4L4 15v4h40v-4Z", C.acik) + [8, 17, 26, 35].map((x) => r(x, 20, 5.5, 17, 1, C.krem, `stroke="${C.acik}" stroke-width="1"`)).join("") + r(4, 37, 40, 6, 1.5, C.acik) + c(24, 13, 2.5, C.krem),
  harita: p("M4 11l13-5 14 5 13-5v31l-13 5-14-5-13 5Z", C.krem) + p("M17 6l14 5v31l-14-5Z", C.fistik) + l("M9 32q6-9 13-5t14-9", C.gul, 2.5, 'stroke-dasharray="1 5"') + c(37, 16, 3.5, C.gul),
  sehir: r(5, 22, 11, 21, 1.5, C.mor) + r(17, 10, 13, 33, 1.5, C.gece) + r(31, 18, 12, 25, 1.5, C.mavi) + [[8, 26], [8, 32], [20, 15], [25, 15], [20, 22], [25, 22], [20, 29], [25, 29], [34, 23], [38, 23], [34, 30], [38, 30]].map(([x, y]) => r(x, y, 2.8, 3.5, 0.5, C.altin)).join(""),
  plaj: p("M2 36q11-6 22 0t22 0v8H2Z", C.gok) + p("M8 37q15-9 32 0Z", C.altin) + l("M26 36L22 9", C.kahve, 3) + p("M5 19Q9 5 22 6t20 9q-9-3-13 1-5-4-9 0-5-3-15 3Z", C.gul) + p("M16 17Q17 8 22 6q5 3 7 10-5-4-13 1Z", C.krem),
  soru: c(24, 24, 20, C.mor) + l("M17 18q1-7 7.5-7t7 6c0 5-7 5-7 11", C.beyaz, 4.5) + c(24.5, 35, 3, C.beyaz),
  steteskop: l("M11 6v10q0 9 8 9t8-9V6M19 25v7q0 9 9 9t9-9v-5", C.gece, 3.5) + c(37, 23, 5, C.gul) + c(37, 23, 2, C.krem) + c(11, 6, 2.5, C.gri) + c(27, 6, 2.5, C.gri),
  ruj: r(15, 25, 18, 19, 3, C.gece) + r(17, 19, 14, 8, 1.5, C.altin) + p("M19 19V9q8-7 10-4v14Z", C.gul) + p("M21 17V10q3-3 4-3v10Z", C.beyaz, 'opacity=".35"'),

  // --- Oyun kapakları ---
  "kedi-kafes": r(5, 6, 38, 37, 5, C.lila) + p("M14 22l1-10 6 5h6l6-5 1 10q2 5-1 10-9 8-18 0-3-5-1-10Z", C.turuncu) + c(19.5, 24, 2, C.gece) + c(28.5, 24, 2, C.gece) + p("M22.5 28h3L24 30Z", C.gul) + [9, 18, 30, 39].map((x) => r(x - 1, 5, 2.5, 39, 1.2, C.gece)).join("") + r(3, 4, 42, 4, 2, C.gece) + r(3, 41, 42, 4, 2, C.gece),
  "kedi-ozgur": p("M8 20L9 4l10 8h10l10-8 1 16q4 9-2 16-14 11-28 0-6-7-2-16Z", C.turuncu) + p("M11 10l1 8 5-4ZM37 10l-1 8-5-4Z", C.pembe) + shut + p("M21.5 29h5L24 32Z", C.gul) + l("M24 32q-3 4-6 2M24 32q3 4 6 2M4 28l7 1M4 34l7-1M44 28l-7 1M44 34l-7-1", C.gece, 1.8),
  kavanoz: r(12, 4, 24, 7, 2.5, C.kahve) + p("M14 11h20q7 4 7 11v15q0 7-7 7H14q-7 0-7-7V22q0-7 7-11Z", C.gok, 'opacity=".55"') + heart(17, 34, 0.3, C.gul) + heart(30, 35, 0.34, C.koyu) + heart(24, 24, 0.3, C.pembe) + heart(33, 23, 0.2, C.gul) + heart(14, 24, 0.2, C.gul) + l("M12 21v11", C.beyaz, 2.5),
  gemi: p("M2 37q6-4 11 0t11 0 11 0 11 0v7H2Z", C.gok) + p("M5 27h38l-6 11H12Z", C.gece) + r(13, 19, 20, 8, 1.5, C.gri) + r(19, 12, 9, 7, 1.5, C.duman) + r(22, 5, 3, 8, 1, C.gul) + l("M31 21l10-4", C.gri, 3) + c(17, 23, 1.5, C.altin) + c(23, 23, 1.5, C.altin) + c(29, 23, 1.5, C.altin),
  kale: p("M6 43V14h6v5h5v-5h6v5h2v-5h6v5h5v-5h6v29Z", C.gri) + p("M19 43V33q0-5 5-5t5 5v10Z", C.kahve) + r(11, 25, 4, 7, 2, C.gece) + r(33, 25, 4, 7, 2, C.gece) + l("M24 14V3", C.gece, 2) + p("M24 3l10 3.500L24 10Z", C.gul),
  metro: r(9, 4, 30, 34, 9, C.gul) + r(13, 11, 22, 13, 3, C.gok) + r(17, 6.5, 14, 3, 1.5, C.krem) + c(16, 31, 2.5, C.altin) + c(32, 31, 2.5, C.altin) + l("M14 38l-5 6M34 38l5 6M12 42h24", C.gece, 3),
  seker: `<g transform="rotate(-30 24 24)">${p("M12 24L2 15v18ZM36 24l10-9v18Z", C.pembe)}${c(24, 24, 13, C.gul)}${l("M18 14q8 10 0 20M27 12q8 12 0 24", C.krem, 3)}</g>`,
  harf: c(24, 24, 20, C.lila) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => c(24 + 17 * Math.cos((i * Math.PI) / 4), 24 + 17 * Math.sin((i * Math.PI) / 4), 4.5, i < 3 ? C.yesil : i === 3 ? C.gul : C.mor)).join("") + t(24, 31, "A", 21, C.gece),
  cekic: `<g transform="rotate(-38 22 20)">${r(10, 9, 24, 14, 3, C.kahve)}${r(8, 7, 5, 18, 2, C.acik)}${r(31, 7, 5, 18, 2, C.acik)}${r(20, 22, 5, 24, 2, C.acik)}</g>` + r(4, 38, 22, 6, 2.5, C.gece),
  cetvel: `<g transform="rotate(-40 24 24)">${r(2, 17, 44, 14, 2.5, C.altin)}${l("M8 17v7M14 17v4M20 17v7M26 17v4M32 17v7M38 17v4", C.kahve, 2)}</g>`,
  pusula: c(24, 24, 20, C.kahve) + c(24, 24, 15.5, C.krem) + p("M33 13l-6 14-6-6Z", C.gul) + p("M15 35l6-14 6 6Z", C.gece) + c(24, 24, 2.2, C.altin),
  vampir: p("M4 44Q3 28 13 26h22q10 2 9 18Z", C.koyu) + c(24, 21, 13, C.duman) + p("M10 22Q8 6 24 5t14 17q-3-7-9-8l-5 6-5-6q-6 1-9 8Z", C.gece) + c(19, 22, 2, C.gul) + c(29, 22, 2, C.gul) + l("M18 28h12", C.gece, 2) + p("M20 28l1.5 4 1.5-4ZM25 28l1.5 4 1.5-4Z", C.beyaz) + p("M13 26l11 18 11-18 4 5-9 13H18L9 31Z", C.gece),
  tombala: r(4, 9, 40, 30, 4, C.krem, `stroke="${C.gul}" stroke-width="2.5"`) + l("M17 9v30M31 9v30M4 24h40", C.gul, 1.8) + t(10.5, 21, "7", 11, C.gece) + t(37.5, 36, "9", 11, C.gece) + c(24, 16.5, 5, C.gul) + c(10.5, 31.5, 5, C.altin) + c(37.5, 16.5, 5, C.mor),
  iskambil: `<g transform="translate(17 25) rotate(-14)"><rect x="-10" y="-14" width="20" height="28" rx="3" fill="#fff" stroke="${C.gece}" stroke-width="1.8"/>${heart(0, 0, 0.55, C.gul)}</g><g transform="translate(31 25) rotate(12)"><rect x="-10" y="-14" width="20" height="28" rx="3" fill="#fff" stroke="${C.gece}" stroke-width="1.8"/><g transform="rotate(180)">${heart(0, 1.5, 0.45, C.gece)}</g><path d="M-1 3h2l1.500 6h-5Z" fill="${C.gece}"/></g>`,
  istaka: r(3, 36, 42, 7, 2.5, C.kahve) + r(6, 31, 36, 6, 1.5, C.acik) + [[6, C.gul, "7"], [18.5, C.gece, "8"], [31, C.mavi, "9"]].map(([x, f, s]) => r(x as number, 8, 11, 24, 2.5, C.krem, `stroke="${C.duman}" stroke-width="1"`) + t((x as number) + 5.5, 21, s as string, 12, f as string) + c((x as number) + 5.5, 26.5, 1.8, f as string)).join(""),
  domino: `<g transform="rotate(24 24 24)">${r(14, 3, 20, 42, 4, C.gece)}${l("M17 24h14", C.gri, 1.8)}${[[19, 9], [29, 9], [24, 14], [19, 19], [29, 19], [19, 30], [24, 34.5], [29, 39]].map(([x, y]) => c(x, y, 2, C.krem)).join("")}</g>`,
  tavla: r(3, 6, 42, 36, 4, C.kahve) + r(6, 9, 17, 30, 1, C.krem) + r(25, 9, 17, 30, 1, C.krem) + p("M6 9h4.200L8 23ZM14.5 9h4.200L16.5 23ZM10.2 39h4.200l-2-14ZM18.7 39H23l-2-14ZM25 9h4.200L27 23ZM33.5 9h4.200L35.5 23ZM29.2 39h4.200l-2-14ZM37.7 39H42l-2-14Z", C.gul) + c(12.5, 13, 3.2, C.gece) + c(12.5, 18.5, 3.2, C.gece) + c(35.5, 35, 3.2, C.altin) + c(35.5, 29.5, 3.2, C.altin),
  tarot: card(16, 26, -14, r(-7, -11, 14, 22, 2, C.mor) + star(0, 0, 0.2, C.altin), C.lila) + card(30, 23, 9, r(-7, -11, 14, 22, 2, C.gece) + c(0, -2, 4, C.altin) + c(2, -3, 3.5, C.gece) + spark(0, 6, 3, C.altin), C.altin),
  ruya: p("M38 28A16 16 0 1 1 22 6a13 13 0 0 0 16 22Z", C.altin) + cloud(C.lila, 10) + spark(38, 9, 5, C.gul),
  matris: c(24, 24, 20, C.gece) + `<rect x="12" y="12" width="24" height="24" fill="none" stroke="${C.altin}" stroke-width="1.8"/><rect x="12" y="12" width="24" height="24" fill="none" stroke="${C.gul}" stroke-width="1.8" transform="rotate(45 24 24)"/>` + c(24, 24, 4.5, C.altin) + [0, 90, 180, 270].map((a) => `<circle cx="24" cy="7" r="2.8" fill="${C.pembe}" transform="rotate(${a} 24 24)"/>`).join(""),
  pasta: r(5, 24, 38, 18, 4, C.pembe) + p("M5 28q0-4 4-4h30q4 0 4 4v3q-4 5-7 0-4 5-8 0-4 5-8 0-4 5-8 0-3 5-7 0Z", C.krem) + [14, 24, 34].map((x, i) => r(x - 1.5, 13, 3, 11, 1.5, [C.gul, C.mor, C.mavi][i]) + p(`M${x} 5q4 5 0 7-4-2 0-7Z`, C.altin)).join("") + r(3, 41, 42, 3.5, 1.7, C.koyu),
  agac: r(21, 36, 6, 8, 1.5, C.kahve) + p("M24 5l10 13h-5l8 10h-5l8 10H8l8-10h-5l8-10h-5Z", C.yesil) + star(24, 6, 0.2, C.altin) + c(20, 18, 2.2, C.gul) + c(28, 24, 2.2, C.altin) + c(18, 30, 2.2, C.mor) + c(30, 33, 2.2, C.gul) + c(23, 35, 1.8, C.krem),
  anket: r(6, 5, 36, 38, 5, C.krem) + r(11, 12, 22, 5, 2.5, C.gul) + r(11, 21, 13, 5, 2.5, C.mor) + r(11, 30, 26, 5, 2.5, C.altin),
  liste: r(9, 4, 30, 40, 4, C.krem) + r(17, 2, 14, 6, 2.5, C.gul) + l("M14 16l2 2 4-4M14 26l2 2 4-4M14 36l2 2 4-4", C.yesil) + l("M24 16h10M24 26h10M24 36h7", C.gri, 2.5),
  imposter: p("M10 20q0-13 14-13t14 13v20q-3 4-7 1l-7 3-7-3q-4 3-7-1Z", C.gece) + e(24, 21, 10, 7, C.gul) + e(20.5, 20, 2, 2.5, C.beyaz) + e(27.5, 20, 2, 2.5, C.beyaz) + r(7, 5, 34, 4, 2, C.mor) + p("M15 6q1-5 9-5t9 5Z", C.mor),
  burun: head(KIPIR) + eyes(20) + p("M23 24q12-3 23 3 1 3-3 4-10 0-19-2-4-3-1-5Z", C.acik) + l("M17 35q6 3 11 0", C.gece),
  itiraz: p("M22 44V26l-7-9q-2-4 2-5l5 5V6q0-3 3-3t3 3v9q1-2 3.5-1.500T34 17v1q4-1 4 3v8q0 8-6 10v5Z", C.ten) + l("M8 8l4 4M5 17h5M40 6l-3 4", C.gul, 3),
  sayi: r(4, 9, 18, 30, 4, C.mavi) + r(26, 9, 18, 30, 4, C.gul) + p("M13 16l6 8h-4v8h-4v-8H7ZM35 32l-6-8h4v-8h4v8h4Z", C.beyaz),
  para: r(3, 12, 42, 25, 4, C.yesil) + r(7, 16, 34, 17, 2, "none", `stroke="${C.fistik}" stroke-width="1.8"`) + c(24, 24.5, 7, C.fistik) + l("M23 20v9q5 0 5-4M20 25l7-3M20 22l7-3", C.yesil, 1.8),
  saat: c(24, 26, 18, C.gul) + c(24, 26, 13.5, C.krem) + l("M24 18v8l6 4", C.gece, 3) + r(20, 2, 8, 5, 2, C.gece) + l("M39 9l3 3", C.gece, 3.5),
  test: r(7, 5, 34, 38, 5, C.mor) + r(11, 9, 26, 30, 3, C.krem) + heart(24, 19, 0.3, C.gul) + l("M16 30h16M16 35h10", C.gri, 2.5),
  beyin: p("M23 8q-5-5-10 0-7 1-6 8-5 5-1 11 0 8 8 9 5 5 9 1ZM25 8q5-5 10 0 7 1 6 8 5 5 1 11 0 8-8 9-5 5-9 1Z", C.pembe) + l("M23 10v26M25 10v26M15 16q4 0 4 4M13 28q5 1 6-3M33 16q-4 0-4 4M35 28q-5 1-6-3", C.koyu, 1.8),
  bulmaca: p("M6 14h10q-3-8 4-8t4 8h12v11q8-3 8 4t-8 4v10H24q3-8-4-8t-4 8H6V32q8 3 8-4t-8-4Z", C.mor) + p("M6 14h10q-3-8 4-8t4 8h12v4H6Z", C.lila),
  sudoku: r(4, 4, 40, 40, 5, C.krem, `stroke="${C.gece}" stroke-width="2.5"`) + l("M17.3 4v40M30.7 4v40M4 17.300h40M4 30.700h40", C.gece, 1.8) + t(10.5, 15, "5", 11, C.gul) + t(24, 28.5, "3", 11, C.gece) + t(37.5, 42, "9", 11, C.gul) + t(37.5, 15, "1", 11, C.gece),
  xox: l("M17 5v38M31 5v38M5 17h38M5 31h38", C.duman, 2.5) + l("M7 7l6 6M13 7l-6 6M21 21l6 6M27 21l-6 6", C.gul, 3.5) + c(38, 38, 4, "none", `stroke="${C.mor}" stroke-width="3.5"`) + c(38, 10, 4, "none", `stroke="${C.mor}" stroke-width="3.5"`),
  sise: `<g transform="rotate(52 24 24)">${p("M20 3h8v11q6 4 6 12v14q0 4-4 4H18q-4 0-4-4V26q0-8 6-12Z", C.yesil)}${r(19, 2, 10, 5, 2, C.altin)}${r(14, 27, 20, 10, 0, C.krem)}${heart(24, 32, 0.17, C.gul)}</g>`,
  siralama: r(5, 32, 9, 11, 2, C.pembe) + r(16, 24, 9, 19, 2, C.gul) + r(27, 15, 9, 28, 2, C.mor) + l("M7 23L33 5M33 5h-7M33 5v7", C.gece, 3),
  kelimeyasak: r(5, 8, 38, 32, 5, C.krem) + l("M12 18h24M12 25h18M12 32h13", C.gri, 3) + c(34, 32, 10, C.beyaz) + c(34, 32, 8, "none", `stroke="${C.gul}" stroke-width="3.5"`) + l("M28.5 26.500l11 11", C.gul, 3.5),
  sepet: r(4, 7, 40, 8, 3, C.kahve) + p("M7 15h34l-4 25q-.5 3-4 3H15q-3.5 0-4-3Z", C.acik) + l("M17 20l2 18M24 20v18M31 20l-2 18", C.kahve, 2),
  telefon: r(12, 3, 24, 42, 5, C.gece) + r(15, 8, 18, 31, 2, C.pembe) + heart(24, 23, 0.32, C.gul) + c(24, 42, 1.3, C.gri),
  biletler: `<g transform="rotate(-16 24 24)">${p("M4 14h40v6q-4 0-4 4t4 4v6H4v-6q4 0 4-4t-4-4Z", C.gul)}${l("M31 16v16", C.krem, 2, 'stroke-dasharray="2 4"')}${star(19, 24, 0.3, C.altin)}</g>`,

  // --- Burçlar ---
  "burc-koc": zodiac("M24 35V20c0-9-11-9-11-2 0 3 2 4 4 4M24 20c0-9 11-9 11-2 0 3-2 4-4 4"),
  "burc-boga": zodiac("M14 12q3 8 10 8t10-8M24 20a7.5 7.5 0 1 0 .1 0"),
  "burc-ikizler": zodiac("M14 13q10 4 20 0M14 35q10-4 20 0M20 15v18M28 15v18"),
  "burc-yengec": zodiac("M34 19Q24 11 14 18M17.5 18a3 3 0 1 0 .1 0M14 29q10 8 20 1M30.5 24a3 3 0 1 0 .1 0"),
  "burc-aslan": zodiac("M18 24a3.5 3.5 0 1 0 .1 0M20 25q-5-6-3-10 5-6 11-1 3 5-1 12-3 7 1 9 4 1 6-3"),
  "burc-basak": zodiac("M12 14q3 0 3 4v14M15 18q5-7 6 0v14M21 18q5-7 6 0v11q0 6 6 7M27 22q7-5 7 2-1 7-10 11"),
  "burc-terazi": zodiac("M12 34h24M12 28h8q-4-3-4-7a8 8 0 0 1 16 0q0 4-4 7h8"),
  "burc-akrep": zodiac("M11 14q3 0 3 4v14M14 18q5-7 6 0v14M20 18q5-7 6 0v11q0 5 8 5M31 30l4 4-4 4"),
  "burc-yay": zodiac("M14 34l20-20M24 14h10v10M17 23l8 8"),
  "burc-oglak": zodiac("M12 14q5 1 5 8v7M17 21q2-8 8-7 3 2 2 9-1 11-7 13M27 27a4 4 0 1 1 0 6"),
  "burc-kova": zodiac("M12 21l5-5 5 5 5-5 5 5 4-4M12 31l5-5 5 5 5-5 5 5 4-4"),
  "burc-balik": zodiac("M15 12q8 12 0 24M33 12q-8 12 0 24M14 24h20"),
} satisfies Record<string, string>;

export type ArtName = keyof typeof ART;

/** Tam SVG metni: React dışında (harita işaretçisi gibi) kullanılır. */
export const artSvg = (name: ArtName, size: number): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true">${ART[name]}</svg>`;
