// Çalışma ekranı: kelime kartları, testler, günlük tekrar. Kayıtlar yalnız bu cihazda (localStorage) durur.
import { Alan, ALAN_ADLARI, alanKelimeleri, alanVerisi, Kelime, kelimeBul } from './kelimeler';
import { anlamTesti, cumleTesti, EslesmeTuru, eslestirmeTesti, SikliSoru } from './testler';
import { bugunkuler, cevapla, ekle, listede, oku, ozet, testCevabi, yaz } from './tekrar';

const kok = document.getElementById('calis')!;
const PLAY = kok.dataset.play!;
const ALANLAR: Alan[] = ['health', 'social', 'science'];
const TESTLER: Record<string, [string, string, string]> = {
  anlam: ['Kelime Anlamı', 'Kelimenin Türkçesini 4 şıktan bul', 'check-square'],
  cumle: ['Cümle Tamamlama', 'Boşluğa gelen kelimeyi seç', 'type'],
  esles: ['Eşleştirme', 'İngilizce ve Türkçe çiftleri bul', 'link'],
};

const kac = (s: string) =>
  s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const ik = (ad: string, sinif = '') => `<span class="ik ik-${ad} ${sinif}" aria-hidden="true"></span>`;
const alanOku = (): Alan => {
  const a = oku<string>('yp_alan', 'health');
  return ALANLAR.includes(a as Alan) ? (a as Alan) : 'health';
};
const yillar = (alan: Alan) => Object.keys(alanVerisi(alan)).sort((a, b) => Number(b) - Number(a));
const listeAl = (alan: Alan, yil: string): Kelime[] => (yil === 'hepsi' ? alanKelimeleri(alan) : alanVerisi(alan)[yil] || []);
const listeAdi = (yil: string) => (yil === 'hepsi' ? 'Tüm yıllar' : yil);

export const seslendir = (metin: string) => {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const s = new SpeechSynthesisUtterance(metin);
  s.lang = 'en-US';
  s.rate = 0.9;
  const ses = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-') === 'en-US');
  if (ses) s.voice = ses;
  speechSynthesis.speak(s);
};
const sesDugmesi = (metin: string, buyuk = false) =>
  'speechSynthesis' in window
    ? `<button class="ses ${buyuk ? 'buyuk' : ''}" data-ses="${kac(metin)}" aria-label="Sesli oku">${ik('volume-2')}</button>`
    : '';

let tus: ((e: KeyboardEvent) => void) | null = null;
let zaman = 0;

const ciz = (html: string) => {
  kok.innerHTML = html;
  window.scrollTo(0, 0);
};
const ust = (baslik: string, alt: string, geri: string, sag = '') =>
  `<div class="c-ust"><a class="yuv" href="#${geri}" aria-label="Geri">${ik('arrow-left')}</a><div><h1>${kac(baslik)}</h1>${alt ? `<p>${kac(alt)}</p>` : ''}</div><span class="c-sag">${sag}</span></div>`;
const ilerleme = (n: number, t: number) =>
  `<div class="c-ilerleme"><div class="cubuk"><i style="width:${t ? (100 * n) / t : 0}%"></i></div><span>${n}/${t}</span></div>`;
const satir = (yol: string, ikon: string, baslik: string, alt: string) =>
  `<a class="satir" href="#${yol}">${ik(ikon)}<span><b>${kac(baslik)}</b><small>${kac(alt)}</small></span>${ik('chevron-right')}</a>`;

/* ---------- ekranlar ---------- */
const ana = () => {
  const alan = alanOku();
  const o = ozet();
  const son = oku<{ alan: Alan; yil: string; sira: number } | null>('yp_kaldigim', null);
  const sonListe = son && ALANLAR.includes(son.alan) ? listeAl(son.alan, son.yil) : [];
  const baslik = o.bugun ? `Bugün ${o.bugun} kelime seni bekliyor` : o.toplam ? 'Bugünlük tekrarın bitti' : 'İlk 10 kelimenle başla';
  const alt = o.toplam ? `Listende ${o.toplam} kelime var, ${o.ogrenilen} tanesi öğrenildi` : 'Bildiğin kelime seyrek, bilmediğin sık gelir.';
  ciz(`
  <div class="c-alan" role="group" aria-label="Alan">${ALANLAR.map(a => `<button data-alan="${a}" aria-pressed="${a === alan}">${ALAN_ADLARI[a].split(' ')[0]}</button>`).join('')}</div>
  <div class="panel">${ik('brain', 'iz')}<p class="p-ad">Günlük Tekrar</p><h1>${baslik}</h1><p>${alt}</p>
   ${o.toplam ? `<div class="cubuk"><i style="width:${(100 * o.ogrenilen) / o.toplam}%"></i></div>` : ''}
   <a class="dugme altin" href="#/tekrar">${o.bugun ? 'Tekrara Başla' : o.toplam ? 'Yeni Kelime Ekle' : 'Başla'}</a></div>
  <div class="karolar">
   <a class="karo" href="#/kart">${ik('layers')}<b>Kelime Kartları</b><small>Yıllara göre, örnekli ve sesli</small></a>
   <a class="karo" href="#/test">${ik('check-square')}<b>Test Çöz</b><small>Anlam, cümle, eşleştirme</small></a></div>
  <div class="grup">
   ${son && sonListe.length ? satir(`/kart/${son.alan}/${son.yil}`, 'play', 'Kaldığın yerden devam et', `${ALAN_ADLARI[son.alan]}, ${listeAdi(son.yil)}, ${Math.min(son.sira + 1, sonListe.length)}/${sonListe.length}`) : ''}
   <a class="satir" href="/baglaclar.html">${ik('puzzle')}<span><b>Bağlaçlar</b><small>93 bağlaç, anlamı ve örneği</small></span>${ik('chevron-right')}</a>
  </div>
  <div id="kur"></div>
  <a class="c-uyg" href="${PLAY}" target="_blank" rel="noopener"><img src="/logo192.png" width="52" height="52" alt=""><span><b>Android'de uygulaması var</b><small>Çevrimdışı çalışır, hatırlatır. Kamp Modu ve kendi kartların Premium'da.</small></span>${ik('chevron-right')}</a>`);
  kurulumNotu();
};

const kurulumNotu = () => {
  const yer = document.getElementById('kur');
  const kurulu = matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!yer || kurulu || !ios) return;
  yer.innerHTML = `<div class="not"><b>iPhone'una uygulama gibi ekle</b><p>Safari'de Paylaş düğmesine, sonra "Ana Ekrana Ekle"ye dokun. Tam ekran açılır. Eklemezsen Safari, uzun süre girmediğinde kayıtlarını silebilir.</p></div>`;
};

const yilSec = (taban: string, baslik: string, geri: string) => {
  const alan = alanOku();
  const y = yillar(alan);
  const karo = (x: string) => `<a class="yil" href="#${taban}/${alan}/${x}"><b>${x}</b><small>${alanVerisi(alan)[x].length} kelime</small></a>`;
  const once = y.filter(x => Number(x) < 2017);
  ciz(`${ust(baslik, ALAN_ADLARI[alan], geri)}
  <div class="grup">${satir(`${taban}/${alan}/hepsi`, 'shuffle', 'Tüm yıllar', `${alanKelimeleri(alan).length} farklı kelime, tekrarsız`)}</div>
  <h2>Yıla göre</h2><div class="yillar">${y.filter(x => Number(x) >= 2017).map(karo).join('')}</div>
  ${once.length ? `<h2>Önceki yıllar</h2><p class="soluk">YÖKDİL 2017'de başladı. Bunlar daha önceki yıllara ait kelime listeleri.</p><div class="yillar">${once.map(karo).join('')}</div>` : ''}`);
};

const kart = (alan: Alan, yil: string) => {
  const liste = listeAl(alan, yil);
  const son = oku<{ alan: Alan; yil: string; sira: number } | null>('yp_kaldigim', null);
  let i = son && son.alan === alan && son.yil === yil ? Math.min(Math.max(0, son.sira | 0), liste.length - 1) : 0;
  let acik = false;
  const goster = () => {
    const k = liste[i];
    yaz('yp_kaldigim', { alan, yil, sira: i });
    const var_ = listede(k.english);
    ciz(`${ust(listeAdi(yil), ALAN_ADLARI[alan], '/kart')}${ilerleme(i + 1, liste.length)}
    <div class="kart ${acik ? 'acik' : ''}" id="kart"><h2 lang="en">${kac(k.english)}</h2>${sesDugmesi(k.english, true)}
     ${acik
       ? `<p class="anlam">${kac(k.turkish)}</p>${(k.examples || []).map(e => `<div class="ornek"><div><p lang="en">${kac(e.en)}</p><p class="soluk">${kac(e.tr)}</p></div>${sesDugmesi(e.en)}</div>`).join('')}`
       : `<button class="dugme cizgi" id="ac">Anlamını Göster</button>`}</div>
    <div class="c-alt"><button class="yuv" id="geri" ${i ? '' : 'disabled'} aria-label="Önceki kelime">${ik('chevron-left')}</button>
     <button class="dugme cizgi" id="ekle" ${var_ ? 'disabled' : ''}>${var_ ? 'Tekrar listende' : 'Tekrara Ekle'}</button>
     <button class="yuv dolu" id="ileri" ${i < liste.length - 1 ? '' : 'disabled'} aria-label="Sonraki kelime">${ik('chevron-right')}</button></div>`);
    const tik = (id: string, f: () => void) => document.getElementById(id)?.addEventListener('click', f);
    tik('ac', ac); tik('geri', () => gec(-1)); tik('ileri', () => gec(1));
    tik('ekle', () => { ekle([k]); goster(); });
  };
  const ac = () => { acik = true; goster(); };
  const gec = (n: number) => { if (i + n < 0 || i + n >= liste.length) return; i += n; acik = false; goster(); };
  tus = e => {
    if (e.key === 'ArrowRight') gec(1);
    else if (e.key === 'ArrowLeft') gec(-1);
    else if (e.key === ' ' && !acik && (e.target as HTMLElement).tagName !== 'BUTTON') { e.preventDefault(); ac(); }
  };
  goster();
};

const testler = () =>
  ciz(`${ust('Test Çöz', ALAN_ADLARI[alanOku()], '/')}<div class="grup">${Object.entries(TESTLER).map(([k, [a, b, i]]) => satir(`/test/${k}`, i, a, b)).join('')}</div><p class="soluk">Yanlış yaptığın kelimeler Günlük Tekrar listene eklenir.</p>`);

const test = (tur: string, alan: Alan, yil: string) => {
  const liste = listeAl(alan, yil);
  const yanlislar: Kelime[] = [];
  let dogru = 0;
  let toplam = 0;
  const cevap = (k: Kelime, d: boolean) => {
    toplam++;
    if (d) dogru++; else yanlislar.push(k);
    testCevabi(k, d);
  };
  const bas = ust(TESTLER[tur][0], listeAdi(yil), `/test/${tur}`);
  const bitti = () => {
    tus = null;
    ciz(`${ust(TESTLER[tur][0], listeAdi(yil), `/test/${tur}`)}
    <div class="panel sonuc"><p class="p-ad">Sonuç</p><h1>${toplam} soruda ${dogru} doğru</h1><p>${yanlislar.length ? `${yanlislar.length} kelime Günlük Tekrar listene eklendi.` : 'Hepsini bildin.'}</p>
    <button class="dugme altin" id="yine">Yeni Test</button></div>
    ${yanlislar.length ? `<h2>Bir daha bak</h2><div class="grup">${yanlislar.map(k => `<div class="satir"><span><b lang="en">${kac(k.english)}</b><small>${kac(k.turkish)}</small></span>${sesDugmesi(k.english)}</div>`).join('')}</div>` : ''}`);
    document.getElementById('yine')!.onclick = () => test(tur, alan, yil);
  };
  if (tur === 'esles') return esles(eslestirmeTesti(liste), bas, cevap, bitti);
  sikli((tur === 'anlam' ? anlamTesti : cumleTesti)(liste, alanKelimeleri(alan)), tur, bas, cevap, bitti);
};

const sikli = (sorular: SikliSoru[], tur: string, bas: string, cevap: (k: Kelime, d: boolean) => void, bitti: () => void) => {
  let i = 0;
  let secim: string | null = null;
  let ipucu = false;
  const goster = () => {
    const s = sorular[i];
    ciz(`${bas}${ilerleme(i + 1, sorular.length)}
    <div class="soru ${tur}"><p lang="en">${kac(s.soru)}</p>${tur === 'anlam' ? sesDugmesi(s.soru, true) : ipucu || secim ? `<b class="ipucu">${kac(s.ipucu || '')}</b>` : '<button class="metin" id="ip">Türkçe ipucu göster</button>'}</div>
    <div class="siklar">${s.siklar.map((x, n) => {
      const d = secim && (x === s.dogru ? 'dogru' : x === secim ? 'yanlis' : '');
      return `<button data-n="${n}" class="${d || ''}" ${secim ? 'disabled' : ''}>${kac(x)}${d ? ik(d === 'dogru' ? 'check' : 'x') : ''}</button>`;
    }).join('')}</div>
    <button class="dugme" id="son" ${secim ? '' : 'disabled'}>${i + 1 < sorular.length ? 'Sonraki Soru' : 'Sonucu Gör'}</button>`);
    kok.querySelectorAll<HTMLButtonElement>('.siklar button').forEach(b => { b.onclick = () => sec(Number(b.dataset.n)); });
    document.getElementById('son')!.onclick = ileri;
    const ip = document.getElementById('ip');
    if (ip) ip.onclick = () => { ipucu = true; goster(); };
  };
  const sec = (n: number) => {
    const s = sorular[i];
    if (secim || !s.siklar[n]) return;
    secim = s.siklar[n];
    cevap(s.kelime, secim === s.dogru);
    goster();
    document.getElementById('son')!.focus({ preventScroll: true });
  };
  const ileri = () => {
    if (!secim) return;
    if (++i >= sorular.length) return bitti();
    secim = null; ipucu = false; goster();
  };
  tus = e => { if (/^[1-4]$/.test(e.key)) sec(Number(e.key) - 1); };
  goster();
};

const esles = (turlar: EslesmeTuru[], bas: string, cevap: (k: Kelime, d: boolean) => void, bitti: () => void) => {
  let no = 0;
  let secili: string | null = null;
  let hata: string | null = null;
  let eslesen = new Set<string>();
  const hatali = new Set<string>();
  const toplam = turlar.reduce((n, t) => n + t.ciftler.length, 0);
  const goster = () => {
    const t = turlar[no];
    const biten = turlar.slice(0, no).reduce((n, x) => n + x.ciftler.length, 0) + eslesen.size;
    ciz(`${bas}${ilerleme(biten, toplam)}<p class="soluk">Önce İngilizceye, sonra Türkçesine dokun.</p>
    <div class="esles"><div>${t.ciftler.map(c => `<button lang="en" data-en="${kac(c.kelime.english)}" class="${eslesen.has(c.turkish) ? 'dogru' : c.kelime.english === secili ? 'secili' : ''}" ${eslesen.has(c.turkish) ? 'disabled' : ''}>${kac(c.kelime.english)}</button>`).join('')}</div>
    <div>${t.sagdakiler.map(x => `<button data-tr="${kac(x)}" class="${eslesen.has(x) ? 'dogru' : x === hata ? 'yanlis' : ''}" ${eslesen.has(x) ? 'disabled' : ''}>${kac(x)}</button>`).join('')}</div></div>`);
    kok.querySelectorAll<HTMLButtonElement>('[data-en]').forEach(b => { b.onclick = () => { if (!hata) { secili = b.dataset.en!; goster(); } }; });
    kok.querySelectorAll<HTMLButtonElement>('[data-tr]').forEach(b => { b.onclick = () => sag(b.dataset.tr!); });
  };
  const sag = (turkish: string) => {
    if (!secili || hata) return;
    const c = turlar[no].ciftler.find(x => x.kelime.english === secili)!;
    if (c.turkish !== turkish) {
      if (!hatali.has(secili)) { hatali.add(secili); cevap(c.kelime, false); }
      hata = turkish;
      goster();
      zaman = window.setTimeout(() => { hata = null; secili = null; goster(); }, 650);
      return;
    }
    if (!hatali.has(secili)) cevap(c.kelime, true);
    eslesen.add(turkish);
    secili = null;
    goster();
    if (eslesen.size === turlar[no].ciftler.length)
      zaman = window.setTimeout(() => { if (++no >= turlar.length) bitti(); else { eslesen = new Set(); goster(); } }, 500);
  };
  goster();
};

const tekrar = () => {
  let kuyruk = bugunkuler().slice(0, 20);
  const toplam = kuyruk.length;
  let biten = 0;
  let acik = false;
  const bos = () => {
    const o = ozet();
    ciz(`${ust('Günlük Tekrar', '', '/')}<div class="bos">${ik('brain')}<h2>${biten ? 'Bugünlük bu kadar' : 'Unutmadan tekrar et'}</h2>
    <p>${biten ? `${biten} kelimeyi tekrar ettin. ${o.bugun ? `${o.bugun} kelime daha bekliyor.` : 'Kalanlar günü gelince burada olacak.'}` : 'Bildiğin kelimeler seyrek, bilmediklerin sık gelir. Testlerde yanlış yaptığın kelimeler de buraya eklenir.'}</p>
    ${o.bugun ? '<button class="dugme" id="devam">Devam Et</button>' : '<button class="dugme" id="on">10 Yeni Kelime Ekle</button>'}</div>`);
    const on = document.getElementById('on');
    if (on) on.onclick = () => { ekle(alanKelimeleri(alanOku()).filter(k => !listede(k.english)).slice(0, 10)); tekrar(); };
    const d = document.getElementById('devam');
    if (d) d.onclick = tekrar;
  };
  const goster = () => {
    if (!kuyruk.length) { tus = null; return bos(); }
    const r = kuyruk[0];
    const k = kelimeBul(r.english);
    const e = k?.examples?.[0];
    ciz(`${ust('Günlük Tekrar', '', '/')}${ilerleme(biten, toplam)}
    <div class="kart ${acik ? 'acik' : ''}"><h2 lang="en">${kac(r.english)}</h2>${sesDugmesi(r.english, true)}${acik
      ? `<p class="anlam">${kac(r.turkish)}</p>${e ? `<div class="ornek"><div><p lang="en">${kac(e.en)}</p><p class="soluk">${kac(e.tr)}</p></div>${sesDugmesi(e.en)}</div>` : ''}`
      : '<p class="soluk">Anlamını düşün, sonra göster</p>'}</div>
    ${acik ? '<div class="ikili"><button class="dugme yanlis" id="b0">Bilemedim</button><button class="dugme dogru" id="b1">Bildim</button></div>' : '<button class="dugme" id="ac">Anlamını Göster</button>'}`);
    const tik = (id: string, f: () => void) => document.getElementById(id)?.addEventListener('click', f);
    tik('ac', () => { acik = true; goster(); });
    tik('b0', () => ver(false)); tik('b1', () => ver(true));
  };
  const ver = (b: boolean) => {
    const r = kuyruk.shift()!;
    cevapla(r.english, b);
    if (b) biten++; else kuyruk.push(r);
    acik = false;
    goster();
  };
  goster();
};

/* ---------- yönlendirme ---------- */
const yonlendir = () => {
  clearTimeout(zaman);
  tus = null;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  const [b, x, y, z] = location.hash.replace(/^#\/?/, '').split('/');
  const gecerli = (a?: string, yil?: string): a is Alan => ALANLAR.includes(a as Alan) && !!yil && (yil === 'hepsi' || Object.keys(alanVerisi(a)).includes(yil));
  if (b === 'kart') return gecerli(x, y) ? kart(x, y) : yilSec('/kart', 'Kelime Kartları', '/');
  if (b === 'test' && Object.keys(TESTLER).includes(x)) return gecerli(y, z) ? test(x, y, z) : yilSec(`/test/${x}`, TESTLER[x][0], '/test');
  if (b === 'test') return testler();
  if (b === 'tekrar') return tekrar();
  ana();
};

kok.addEventListener('click', e => {
  const h = e.target as HTMLElement;
  const s = h.closest<HTMLElement>('[data-ses]');
  if (s) return seslendir(s.dataset.ses!);
  const a = h.closest<HTMLElement>('[data-alan]');
  if (a) { yaz('yp_alan', a.dataset.alan); ana(); }
});
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('.drawer.open')) return;
  tus?.(e);
});
addEventListener('hashchange', yonlendir);
yonlendir();
