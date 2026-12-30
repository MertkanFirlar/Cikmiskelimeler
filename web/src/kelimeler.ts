// Kelime listeleriyle ilgili ortak işler: tekrarsız liste, karıştırma, boşluk bırakma, şık üretme
const { health: healthWords, social: socialWords, science: scienceWords } = (window as any).KELIMELER;

export interface Kelime {
  english: string;
  turkish: string;
  examples?: { en: string; tr: string }[];
}

export type Alan = 'health' | 'social' | 'science';

export const ALAN_ADLARI: Record<Alan, string> = {
  health: 'Sağlık Bilimleri',
  social: 'Sosyal Bilimler',
  science: 'Fen Bilimleri',
};

export const kelimeAnahtari = (english: string): string => english.trim().toLowerCase();

export const alanVerisi = (alan: string | null | undefined): Record<string, Kelime[]> => {
  if (alan === 'social') return socialWords;
  if (alan === 'science') return scienceWords;
  return healthWords;
};

const tekrarsizCache: Partial<Record<Alan, Kelime[]>> = {};

/** Alanın bütün yılları, yeni yıldan eskiye, her kelime bir kez */
export const alanKelimeleri = (alan: string | null | undefined): Kelime[] => {
  const key: Alan = alan === 'social' || alan === 'science' ? alan : 'health';
  const hazir = tekrarsizCache[key];
  if (hazir) return hazir;
  const veri = alanVerisi(key);
  const gorulen = new Set<string>();
  const liste: Kelime[] = [];
  Object.keys(veri)
    .sort((a, b) => Number(b) - Number(a))
    .forEach(yil =>
      veri[yil].forEach(k => {
        const a = kelimeAnahtari(k.english);
        if (gorulen.has(a)) return;
        gorulen.add(a);
        liste.push(k);
      }),
    );
  tekrarsizCache[key] = liste;
  return liste;
};

let sozluk: Map<string, Kelime> | null = null;

/** Hangi alanda olursa olsun kelimeyi (örnek cümleleriyle) bulur */
export const kelimeBul = (english: string): Kelime | undefined => {
  if (!sozluk) {
    sozluk = new Map();
    (['health', 'social', 'science'] as Alan[]).forEach(alan =>
      alanKelimeleri(alan).forEach(k => {
        const a = kelimeAnahtari(k.english);
        if (!sozluk!.has(a)) sozluk!.set(a, k);
      }),
    );
  }
  return sozluk.get(kelimeAnahtari(english));
};

export const karistir = <T>(liste: readonly T[]): T[] => {
  const kopya = [...liste];
  for (let i = kopya.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
  }
  return kopya;
};

// ===== Cümlede boşluk =====

const DUZENSIZ: Record<string, string[]> = {
  arise: ['arose', 'arisen'], be: ['is', 'are', 'was', 'were', 'been', 'being'],
  become: ['became'], begin: ['began', 'begun', 'beginning'], break: ['broke', 'broken'],
  bring: ['brought'], build: ['built'], catch: ['caught'], choose: ['chose', 'chosen'],
  come: ['came'], cut: ['cutting'], deal: ['dealt'], do: ['does', 'did', 'done'],
  draw: ['drew', 'drawn'], drive: ['drove', 'driven'], fall: ['fell', 'fallen'], feel: ['felt'],
  find: ['found'], get: ['got', 'gotten', 'getting'], give: ['gave', 'given'],
  go: ['goes', 'went', 'gone'], grow: ['grew', 'grown'], have: ['has', 'had', 'having'],
  hold: ['held'], keep: ['kept'], know: ['knew', 'known'], lay: ['laid'], lead: ['led'],
  leave: ['left'], let: ['letting'], lie: ['lay', 'lain', 'lying'], lose: ['lost'], make: ['made'],
  mean: ['meant'], meet: ['met'], pay: ['paid'], put: ['putting'], rise: ['rose', 'risen'],
  run: ['ran', 'running'], see: ['saw', 'seen'], seek: ['sought'], set: ['setting'],
  shrink: ['shrank', 'shrunk'], speak: ['spoke', 'spoken'], spend: ['spent'],
  spread: ['spreading'], stand: ['stood'], take: ['took', 'taken'], tell: ['told'],
  think: ['thought'], throw: ['threw', 'thrown'], undergo: ['underwent', 'undergone'],
  wear: ['wore', 'worn'], withdraw: ['withdrew', 'withdrawn'], write: ['wrote', 'written'],
};

const kacir = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Bir sözcüğün çekimli hâllerini yakalayan desen (carry → carries, carried, carrying) */
const sozcukDeseni = (sozcuk: string): string => {
  const s = sozcuk.toLowerCase();
  const p = [kacir(s) + '(?:s|es|d|ed|ing|ly)?'];
  if (s.endsWith('y')) p.push(kacir(s.slice(0, -1)) + '(?:ies|ied|ier|iest|ily)');
  if (s.endsWith('e')) p.push(kacir(s.slice(0, -1)) + '(?:ing|ed|es|er|est)');
  if (s.endsWith('e') && s.length > 3) p.push(kacir(s.slice(0, -1)) + 'y');
  if (/[^aeiou][aeiou][bdgklmnprt]$/.test(s)) p.push(kacir(s) + s.slice(-1) + '(?:ed|ing|er|est)');
  // Amerikan/İngiliz yazımı
  if (/is(e|ation)$/.test(s)) p.push(sadeceYazim(s, /is(e|ation)$/, 'iz$1'));
  if (/iz(e|ation)$/.test(s)) p.push(sadeceYazim(s, /iz(e|ation)$/, 'is$1'));
  (DUZENSIZ[s] || []).forEach(d => p.push(d));
  return `(?:${p.join('|')})`;
};

const sadeceYazim = (s: string, bul: RegExp, yeni: string): string => {
  const y = s.replace(bul, yeni);
  return y.endsWith('e') ? `${kacir(y.slice(0, -1))}(?:e|es|ed|ing)` : `${kacir(y)}s?`;
};

export const BOSLUK = '_________';

/** Kelimeyi cümleden çıkarıp boşluk bırakır. Kelime cümlede yoksa null döner. */
export const boslukBirak = (cumle: string, kelime: string): string | null => {
  const parcalar = kelime.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!parcalar.length) return null;
  // "bring about", "carry sth out": fiille edat arasına en çok 3 sözcük girebilir
  const desen = parcalar.map(sozcukDeseni);
  if (parcalar.length === 1) {
    const r = new RegExp(`\\b${desen[0]}\\b`, 'gi');
    return r.test(cumle) ? cumle.replace(r, BOSLUK) : null;
  }
  const bitisik = new RegExp(`\\b${desen.join('\\s+')}\\b`, 'gi');
  if (bitisik.test(cumle)) return cumle.replace(bitisik, BOSLUK);
  const ayrik = new RegExp(`\\b${desen[0]}(\\s+(?:[\\w'-]+\\s+){1,3}?)${desen.slice(1).join('\\s+')}\\b`, 'i');
  return ayrik.test(cumle) ? cumle.replace(ayrik, `${BOSLUK}$1${BOSLUK}`) : null;
};

/** Doğru cevapla karışmayan, birbirinden farklı yanlış şıklar */
export const yanlisSiklar = (
  dogru: string,
  adaylar: readonly string[],
  adet = 3,
): string[] => {
  const gorulen = new Set([dogru.trim().toLowerCase()]);
  const sonuc: string[] = [];
  for (const aday of karistir(adaylar)) {
    const a = aday.trim().toLowerCase();
    if (!a || gorulen.has(a)) continue;
    gorulen.add(a);
    sonuc.push(aday);
    if (sonuc.length === adet) break;
  }
  return sonuc;
};

/** İki Türkçe karşılığın ortak bir anlamı var mı? ("artış, yükseliş" ile "artış") */
export const anlamlarOrtak = (a: string, b: string): boolean => {
  const bol = (s: string) => s.toLocaleLowerCase('tr').split(/[,/;]/).map(x => x.trim()).filter(Boolean);
  const kume = new Set(bol(a));
  return bol(b).some(x => kume.has(x));
};
