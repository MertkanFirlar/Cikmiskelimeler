// Test soruları: 4 şıklı anlam testi, cümle tamamlama, eşleştirme
import { anlamlarOrtak, boslukBirak, karistir, Kelime, yanlisSiklar } from './kelimeler';

export interface SikliSoru {
  kelime: Kelime;
  soru: string;
  dogru: string;
  siklar: string[];
  /** Cümle tamamlamada istenirse gösterilen Türkçe karşılık */
  ipucu?: string;
}

export interface EslesmeTuru {
  ciftler: { kelime: Kelime; turkish: string }[];
  sagdakiler: string[];
}

export const TEST_BOYU = 20;
const CUMLE_BOYU = 10;
const TUR_SAYISI = 2;
const TUR_BOYU = 5;

/** havuz: şık üretirken yedek olarak kullanılan bütün alan kelimeleri */
export const anlamTesti = (kelimeler: Kelime[], havuz: Kelime[]): SikliSoru[] =>
  karistir(kelimeler)
    .slice(0, TEST_BOYU)
    .map(kelime => {
      // Aynı anlamı taşıyan şık yanlış sayılmasın; önce aynı listeden, yetmezse bütün alandan
      const uygun = (l: Kelime[]) => l.map(w => w.turkish).filter(t => !anlamlarOrtak(t, kelime.turkish));
      let yanlis = yanlisSiklar(kelime.turkish, uygun(kelimeler));
      if (yanlis.length < 3) yanlis = yanlisSiklar(kelime.turkish, [...yanlis, ...uygun(havuz)]);
      return {
        kelime,
        soru: kelime.english,
        dogru: kelime.turkish,
        siklar: karistir([kelime.turkish, ...yanlis]),
      };
    });

export const cumleTesti = (kelimeler: Kelime[], havuz: Kelime[]): SikliSoru[] => {
  const sorular: SikliSoru[] = [];
  for (const kelime of karistir(kelimeler)) {
    // Kelimenin gerçekten geçtiği bir örnek cümle bul
    let cumle: string | null = null;
    for (const ornek of karistir(kelime.examples || [])) {
      cumle = boslukBirak(ornek.en, kelime.english);
      if (cumle) break;
    }
    if (!cumle) continue;
    const yanlis = yanlisSiklar(
      kelime.english,
      havuz.filter(w => !anlamlarOrtak(w.turkish, kelime.turkish)).map(w => w.english),
    );
    sorular.push({
      kelime,
      soru: cumle,
      dogru: kelime.english,
      siklar: karistir([kelime.english, ...yanlis]),
      ipucu: kelime.turkish,
    });
    if (sorular.length === CUMLE_BOYU) break;
  }
  return sorular;
};

export const eslestirmeTesti = (kelimeler: Kelime[]): EslesmeTuru[] => {
  // Aynı Türkçe karşılığa sahip iki kelime aynı testte çıkmasın
  const gorulen = new Set<string>();
  const secilen: EslesmeTuru['ciftler'] = [];
  for (const kelime of karistir(kelimeler)) {
    const turkish = kelime.turkish.split(',')[0].trim();
    if (gorulen.has(turkish)) continue;
    gorulen.add(turkish);
    secilen.push({ kelime, turkish });
    if (secilen.length === TUR_SAYISI * TUR_BOYU) break;
  }
  const turlar: EslesmeTuru[] = [];
  for (let i = 0; i + TUR_BOYU <= secilen.length; i += TUR_BOYU) {
    const ciftler = secilen.slice(i, i + TUR_BOYU);
    turlar.push({ ciftler, sagdakiler: karistir(ciftler.map(c => c.turkish)) });
  }
  return turlar;
};
