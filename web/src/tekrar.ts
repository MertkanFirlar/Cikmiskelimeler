// Aralıklı tekrar (uygulamadaki TekrarService ile aynı kurallar), kayıt yeri localStorage
export const ARALIKLAR = [0, 1, 3, 7, 14, 30, 60];
const OGRENILDI = 5;
const KEY = 'yp_tekrar';

export interface TekrarKaydi { english: string; turkish: string; kutu: number; sonraki: number }
type Kayitlar = Record<string, TekrarKaydi>;

export const oku = <T>(k: string, yoksa: T): T => {
  try { const v = localStorage.getItem(k); return v === null ? yoksa : JSON.parse(v); } catch { return yoksa; }
};
export const yaz = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depolama kapalı */ } };

const anahtar = (s: string) => s.trim().toLowerCase();
const hepsi = (): Kayitlar => oku<Kayitlar | null>(KEY, null) || {};
export const gunBasi = (ms: number, gun = 0) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + gun); return d.getTime(); };

export const ekle = (l: { english: string; turkish: string }[]) => {
  const k = hepsi();
  l.forEach(w => { const a = anahtar(w.english); if (!k[a]) k[a] = { english: w.english, turkish: w.turkish, kutu: 0, sonraki: gunBasi(Date.now()) }; });
  yaz(KEY, k);
};
export const cevapla = (english: string, bildi: boolean) => {
  const k = hepsi();
  const r = k[anahtar(english)];
  if (!r) return;
  r.kutu = bildi ? Math.min(r.kutu + 1, ARALIKLAR.length - 1) : 0;
  r.sonraki = gunBasi(Date.now(), bildi ? ARALIKLAR[r.kutu] : 0);
  yaz(KEY, k);
};
export const testCevabi = (w: { english: string; turkish: string }, bildi: boolean) => {
  const r = hepsi()[anahtar(w.english)];
  if (!bildi) { if (r) cevapla(w.english, false); else ekle([w]); }
  else if (r && r.sonraki <= Date.now()) cevapla(w.english, true);
};
export const bugunkuler = () => Object.values(hepsi()).filter(x => x.sonraki <= Date.now()).sort((a, b) => a.sonraki - b.sonraki || a.kutu - b.kutu);
export const listede = (english: string) => !!hepsi()[anahtar(english)];
export const ozet = () => {
  const l = Object.values(hepsi());
  return { bugun: l.filter(x => x.sonraki <= Date.now()).length, toplam: l.length, ogrenilen: l.filter(x => x.kutu >= OGRENILDI).length };
};
