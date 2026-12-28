// Aktarma: durakları hatlarla bağla, yolcuları kendi şekillerindeki durağa ulaştır.
import { pick, range, type Rng } from "@/lib/play/types";

export const FIELD = { w: 360, h: 420 };
export const LINES = ["#e11d48", "#2563a0", "#34a27b", "#d97706"];
export const NAMES = ["Kadıköy", "Üsküdar", "Beşiktaş", "Taksim", "Levent", "Yenikapı", "Şişli", "Bakırköy", "Kartal", "Maltepe", "Eminönü", "Fatih", "Sarıyer", "Pendik", "Beykoz", "Eyüp", "Ataşehir", "Zeytinburnu"];
export type Shape = 0 | 1 | 2; // daire, kare, üçgen
export interface Station {
  id: number;
  x: number;
  y: number;
  shape: Shape;
  name: string;
  wait: Shape[];
  over: number; // kalabalık süresi (sn)
}
interface Train {
  line: number;
  at: number; // iki durak arasındaki konum: indeks + kesir
  dir: 1 | -1;
  load: Shape[];
  stop: number;
}
export interface Metro {
  t: number;
  stations: Station[];
  lines: number[][];
  trains: Train[];
  done: number;
  over: boolean;
  nextStation: number;
  nextRider: number;
  opened: number;
}
export const CAP = 6;
export const LIMIT = 7;
const PATIENCE = 25;

const far = (m: Metro, x: number, y: number) => m.stations.every((s) => Math.hypot(s.x - x, s.y - y) > 58);
function addStation(m: Metro, rng: Rng) {
  if (m.stations.length >= NAMES.length) return;
  for (let k = 0; k < 60; k++) {
    const x = 30 + rng() * (FIELD.w - 60);
    const y = 30 + rng() * (FIELD.h - 60);
    if (!far(m, x, y)) continue;
    const n = m.stations.length;
    m.stations.push({ id: n, x, y, shape: (n < 3 ? n : pick([0, 0, 1, 1, 2], rng)) as Shape, name: NAMES[n], wait: [], over: 0 });
    return;
  }
}

export function newMetro(rng: Rng): Metro {
  const m: Metro = { t: 0, stations: [], lines: LINES.map(() => []), trains: [], done: 0, over: false, nextStation: 22, nextRider: 3, opened: 2 };
  range(3).forEach(() => addStation(m, rng));
  return m;
}

/** Durağa dokununca: uca eklenir, uçtaysa çıkarılır */
export function tapStation(m: Metro, line: number, id: number) {
  const l = m.lines[line];
  if (l.at(-1) === id) l.pop();
  else if (l[0] === id && l.length > 1) l.shift();
  else if (!l.includes(id)) l.push(id);
  m.trains = m.trains.filter((t) => t.line !== line || l.length > 1);
  for (const t of m.trains) if (t.line === line) t.at = Math.min(t.at, l.length - 1);
  if (l.length > 1 && !m.trains.some((t) => t.line === line)) m.trains.push({ line, at: 0, dir: 1, load: [], stop: 0 });
}

/** Hat üzerinden bu şekle ulaşılabilen durakların uzaklığı (aktarmalı) */
export function distances(m: Metro, shape: Shape): number[] {
  const d = m.stations.map((s) => (s.shape === shape ? 0 : Infinity));
  const queue = m.stations.filter((s) => s.shape === shape).map((s) => s.id);
  for (let q = 0; q < queue.length; q++) {
    const at = queue[q];
    for (const l of m.lines) {
      const i = l.indexOf(at);
      if (i < 0) continue;
      for (const n of [l[i - 1], l[i + 1]]) if (n !== undefined && d[n] === Infinity) {
        d[n] = d[at] + 1;
        queue.push(n);
      }
    }
  }
  return d;
}

export function stepMetro(m: Metro, dt: number, rng: Rng) {
  if (m.over) return;
  m.t += dt;
  if (m.t > m.nextStation) {
    addStation(m, rng);
    m.nextStation = m.t + 24;
  }
  m.opened = Math.min(LINES.length, 2 + Math.floor(m.done / 40));
  if (m.t > m.nextRider) {
    const from = pick(m.stations, rng);
    const shapes = ([0, 1, 2] as Shape[]).filter((x) => x !== from.shape && m.stations.some((s) => s.shape === x));
    if (shapes.length) from.wait.push(pick(shapes, rng));
    m.nextRider = m.t + Math.max(0.7, 3.2 - m.t / 120) * (0.7 + rng() * 0.6);
  }
  const dist = ([0, 1, 2] as Shape[]).map((x) => distances(m, x));
  for (const t of m.trains) {
    const l = m.lines[t.line];
    if (l.length < 2) continue;
    if (t.stop > 0) {
      t.stop -= dt;
      continue;
    }
    const i = Math.floor(t.dir > 0 ? t.at + 1e-6 : t.at - 1e-6);
    const a = m.stations[l[Math.max(0, Math.min(l.length - 2, i))]];
    const b = m.stations[l[Math.max(1, Math.min(l.length - 1, i + 1))]];
    const before = t.at;
    t.at += (t.dir * 70 * dt) / Math.max(30, Math.hypot(a.x - b.x, a.y - b.y));
    const node = t.dir > 0 ? Math.floor(before + 1e-6) + 1 : Math.ceil(before - 1e-6) - 1;
    if (t.dir > 0 ? t.at < node : t.at > node) continue;
    // Durağa varış: in, bin, yön değiştir
    t.at = node;
    const s = m.stations[l[node]];
    if (node === l.length - 1) t.dir = -1;
    else if (node === 0) t.dir = 1;
    const next = l[node + t.dir];
    t.load = t.load.filter((r) => {
      if (r === s.shape) {
        m.done++;
        return false;
      }
      // Tren hedefe yaklaştırmıyorsa aktarma için iner
      if (dist[r][next] < dist[r][s.id]) return true;
      s.wait.push(r);
      return false;
    });
    s.wait = s.wait.filter((r) => {
      if (t.load.length >= CAP || !(dist[r][next] < dist[r][s.id])) return true;
      t.load.push(r);
      return false;
    });
    t.stop = 0.5;
  }
  for (const s of m.stations) {
    s.over = Math.max(0, s.over + (s.wait.length > LIMIT ? dt : -dt));
    if (s.over > PATIENCE) m.over = true;
  }
}
export const patience = (s: Station) => s.over / PATIENCE;
