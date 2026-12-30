#!/usr/bin/env python3
"""YÖKDİL Pusula sitesi: statik sayfa üretici. Çıktı: dist/"""
import json, os, shutil, html, datetime, hashlib

ROOT=os.path.dirname(os.path.abspath(__file__))
REPO=os.path.dirname(ROOT)
DIST=os.path.join(REPO,'dist')
BASE='https://cikmiskelimeler.com.tr'
PLAY='https://play.google.com/store/apps/details?id=com.yokdilappnew'
MAIL='destekcikmis@gmail.com'
AD='YÖKDİL Pusula'
TODAY=datetime.date.today().isoformat()
GUNCEL='30 Aralık 2026'
CATS={'health':('Sağlık','activity','saglik'),'social':('Sosyal','globe','sosyal'),'science':('Fen','cpu','fen')}
data=json.load(open(os.path.join(ROOT,'data.json'),encoding='utf-8'))
def esc(s): return html.escape(s or '',quote=True)
def ik(ad,s=''): return f'<span class="ik ik-{ad} {s}" aria-hidden="true"></span>'

# ---- reklam: web/reklam.json içinden açılır ----
RK=json.load(open(os.path.join(ROOT,'reklam.json')))
ONIZLE=os.environ.get('REKLAM_ONIZLEME')=='1'
def reklam(yer):
    if ONIZLE: return f'<div class="rk rk-{yer}"><small>Reklam</small><div class="rk-ornek">Reklam alanı</div></div>'
    b=RK['birimler'].get(yer)
    if not (RK['acik'] and b): return ''
    return (f'<div class="rk rk-{yer}"><small>Reklam</small><ins class="adsbygoogle" style="display:block" data-ad-client="{RK["yayinci"]}" data-ad-slot="{b}" '
            f'data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({{}})</script></div>')

# ---- dist temizle, dosyaları kopyala ----
if os.path.exists(DIST): shutil.rmtree(DIST)
shutil.copytree(os.path.join(ROOT,'assets'),os.path.join(DIST,'assets'))
pub=os.path.join(REPO,'public')
for f in os.listdir(pub):
    if f.startswith('.') or f in ('index.html','sitemap.xml','robots.txt'): continue
    if os.path.isfile(os.path.join(pub,f)): shutil.copy(os.path.join(pub,f),os.path.join(DIST,f))
uyg={c:data[c] for c in CATS}
open(os.path.join(DIST,'assets','kelimeler.js'),'w',encoding='utf-8').write('window.KELIMELER='+json.dumps(uyg,ensure_ascii=False,separators=(',',':'))+';')
_h=hashlib.md5()
for f in ('style.css','app.js','calis.js','kelimeler.js'): _h.update(open(os.path.join(DIST,'assets',f),'rb').read())
V=_h.hexdigest()[:8]

def head(title,desc,canonical,jsonld='',ads=False):
    a=''
    if RK['yayinci']: a=f'<meta name="google-adsense-account" content="{RK["yayinci"]}">'
    if ads and RK['acik'] and not ONIZLE: a+=f'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={RK["yayinci"]}" crossorigin="anonymous"></script>'
    return f'''<!doctype html><html lang="tr"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{canonical}">
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}">
<meta property="og:type" content="website"><meta property="og:url" content="{canonical}">
<meta property="og:image" content="{BASE}/paylas.png"><meta property="og:locale" content="tr_TR"><meta property="og:site_name" content="{AD}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F6F6FB" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0F0E22" media="(prefers-color-scheme: dark)">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="{AD}">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/favicon.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.json">
<link rel="preload" href="/assets/f/onest-regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css?v={V}">
<script>(function(){{try{{var t=localStorage.getItem('cktheme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme:dark)').matches))document.documentElement.setAttribute('data-theme','dark');}}catch(e){{}}}})();</script>
{a}{jsonld}</head>'''

def header(active=''):
    lk=lambda h,l,k: f'<a href="{h}"{" aria-current=page" if k==active else ""}>{l}</a>'
    nav=lk('/calis.html','Çalış','calis')+lk('/kelimeler.html','Kelimeler','kelimeler')+lk('/baglaclar.html','Bağlaçlar','baglaclar')+lk('/yokdil-rehberi.html','Rehber','rehber')+'<a href="#notlar" data-not>Notlarım</a>'
    return f'''<header><div class="nav wrap"><a class="brand" href="/"><img src="/logo192.png" width="34" height="34" alt="">{AD}</a>
<nav class="links" id="menu">{nav}</nav>
<div class="nav-right"><button class="ikd" id="themeBtn" aria-label="Koyu ya da açık tema">{ik("moon")}</button>
<a class="dugme kucuk" href="{PLAY}" target="_blank" rel="noopener">İndir</a>
<button class="ikd menubtn" id="menuBtn" aria-label="Menü" aria-expanded="false" aria-controls="menu">{ik("list")}</button></div></div></header>'''

def footer():
    return f'''<footer><div class="wrap foot"><div><b>{AD}</b><p>Bağımsız bir çalışma aracıdır. ÖSYM ya da başka bir resmî kurumla bağı yoktur.</p></div>
<nav><a href="/yokdil-saglik-kelimeleri.html">Sağlık kelimeleri</a><a href="/yokdil-sosyal-kelimeleri.html">Sosyal kelimeleri</a><a href="/yokdil-fen-kelimeleri.html">Fen kelimeleri</a><a href="/baglaclar.html">Bağlaçlar</a><a href="/yokdil-rehberi.html">YÖKDİL 2027 rehberi</a></nav>
<nav><a href="/gizlilik.html">Gizlilik</a><a href="/kullanim-sartlari.html">Kullanım şartları</a><a href="mailto:{MAIL}">{MAIL}</a></nav></div></footer>'''

NOTES_INNER='''<div class="tabs"><button id="tabW" class="on" onclick="setTab('w')">Yaz</button><button id="tabD" onclick="setTab('d')">Çiz</button></div>
 <div class="tools" id="toolsW">
   <select id="ff" onchange="cmd('fontName',this.value)" title="Yazı tipi"><option value="Onest">Onest</option><option value="Georgia">Serif</option><option value="Courier New">Mono</option><option value="Comic Sans MS">El yazısı</option></select>
   <select id="blk" onchange="cmd('formatBlock',this.value)" title="Stil / başlık"><option value="P">Normal</option><option value="H1">Başlık 1</option><option value="H2">Başlık 2</option></select>
   <select id="fs" onchange="cmd('fontSize',this.value)" title="Boyut"><option value="2">Küçük</option><option value="3" selected>Orta</option><option value="5">Büyük</option><option value="7">Dev</option></select>
   <span class="sep"></span>
   <button onclick="cmd('bold')" title="Kalın"><b>B</b></button><button onclick="cmd('italic')" title="İtalik"><i>I</i></button>
   <button onclick="cmd('underline')" title="Altı çizili"><u>U</u></button><button onclick="cmd('strikeThrough')" title="Üstü çizili"><s>S</s></button>
   <span class="sep"></span>
   <button onclick="cmd('insertUnorderedList')" title="Madde">•</button><button onclick="cmd('insertOrderedList')" title="Numaralı">1.</button><button onclick="addTodo()" title="Yapılacak">☑</button>
   <span class="sep"></span>
   <button onclick="cmd('justifyLeft')" title="Sola">←</button><button onclick="cmd('justifyCenter')" title="Ortala">≡</button><button onclick="cmd('justifyRight')" title="Sağa">→</button>
   <span class="sep"></span>
   <span id="swT" title="Yazı rengi"></span><span id="swH" title="Fosforlu vurgu"></span>
   <span class="sep"></span>
   <select id="paper" onchange="setPaper(this.value)" title="Kağıt"><option value="plain">Düz</option><option value="lined">Çizgili</option><option value="grid">Kareli</option><option value="dots">Noktalı</option></select>
   <button onclick="cmd('removeFormat')" title="Biçimi temizle">⌫</button>
 </div>
 <div class="tools" id="toolsD" style="display:none">
   <span id="swD"></span><span class="brush" id="brD"></span><button id="erB" onclick="toggleEraser()">Silgi</button>
 </div>
 <div class="surface" id="surf"><div class="ed" id="ed" contenteditable="true" data-ph="Çalışırken not al… başlık koy, renklendir, liste yap, çiz"></div><canvas id="cv" style="display:none"></canvas></div>
 <div class="dmeta"><span id="wc">0 kelime</span><span class="saved">Bu cihazda kayıtlı</span></div>
 <div class="dfoot"><button class="pdf" onclick="dlPDF()">PDF indir</button><button class="clr" onclick="clearCur()">Temizle</button></div>'''

NOTES_DRAWER='''<div class="drawerwrap" id="drawerwrap"><div class="scrim" id="scrim" onclick="closeNotes()"></div>
<aside class="drawer" id="drawer">
 <div class="rz" id="rz"></div>
 <div class="dhead"><span class="t">Notlarım</span>
   <div class="dh-actions"><span class="mx" onclick="toggleMax()" title="Büyüt / küçült">⛶</span><span class="x" onclick="closeNotes()">×</span></div></div>
 '''+NOTES_INNER+'''
</aside></div>'''


def page(body,title,desc,canonical,active='',jsonld='',ads=False,ek=''):
    return (head(title,desc,canonical,jsonld,ads)+'<body>'+header(active)+'<main>'+body+'</main>'+NOTES_DRAWER+footer()
            +f'<script src="/assets/app.js?v={V}"></script>{ek}</body></html>')
def write(path,content):
    full=os.path.join(DIST,path); os.makedirs(os.path.dirname(full),exist_ok=True)
    open(full,'w',encoding='utf-8').write(content)

urls=[]
def yayinla(path,body,title,desc,oncelik,**k):
    u='/' if path=='index.html' else '/'+path
    urls.append((u,oncelik)); write(path,page(body,title,desc,BASE+u,**k))

# ---- ortak parçalar ----
def kelime(w,n=2):
    ex=''.join(f'<div class="ornek"><div><p lang="en">{esc(e["en"])}</p>'+(f'<p class="soluk">{esc(e["tr"])}</p>' if e.get('tr') else '')+'</div></div>' for e in w['examples'][:n])
    return (f'<article class="kelime" data-en="{esc(w["english"].lower())}" data-tr="{esc(w["turkish"].lower())}"><div class="k-ust"><h3 lang="en">{esc(w["english"])}</h3>'
            f'<button class="ses" data-ses="{esc(w["english"])}" aria-label="{esc(w["english"])}: sesli oku">{ik("volume-2")}</button></div><p class="anlam">{esc(w["turkish"])}</p>{ex}'
            +('' if w.get('bag') else f'<button class="metin" data-ekle="{esc(w["english"])}" data-anlam="{esc(w["turkish"])}">Tekrara ekle</button>')+'</article>')
def liste(ws):
    ilk,son=ws[:12],ws[12:]
    r='<div class="kelimeler">'+''.join(map(kelime,ilk))+'</div>'
    while son:
        r+=reklam('liste')+'<div class="kelimeler">'+''.join(map(kelime,son[:20]))+'</div>'; son=son[20:]
    return r
def yan():
    return f'''<aside class="yan"><div class="uygkart"><img src="/logo192.png" width="56" height="56" alt=""><h2>Telefonda çalış</h2><p>Aynı kelimeler uygulamada çevrimdışı. Günlük hatırlatma ve sınava kadar plan da var.</p>
<a class="dugme altin" href="{PLAY}" target="_blank" rel="noopener">Google Play'den indir</a><a class="sade" href="/calis.html">iPhone ya da bilgisayardan çalış</a></div>{reklam('yan')}</aside>'''
def ustbilgi(yol,h1,alt): return f'<div class="phead"><p class="crumb"><a href="/">Ana sayfa</a> / {yol}</p><h1>{h1}</h1><p>{alt}</p></div>'
def yilsirali(c): return sorted(data[c],reverse=True)
def farkli(c):
    g={}
    for y in yilsirali(c):
        for w in data[c][y]: g.setdefault(w['english'].strip().lower(),(w,[]))[1].append(y)
    return sorted(g.values(),key=lambda x:x[0]['english'].lower())
TUM=len({w['english'].strip().lower() for c in CATS for y in data[c] for w in data[c][y]})
YUVARLAK=TUM//100*100
SON=max(y for c in CATS for y in data[c])
BAG=[{'english':w['en'],'turkish':w['tr'],'examples':[{'en':w['ex_en'],'tr':w.get('ex_tr')}] if w.get('ex_en') else [],'bag':1} for w in data['conjunctions']]

# ---- ana sayfa ----
alan_kart=''.join(f'<a class="alan" href="/yokdil-{s}-kelimeleri.html">{ik(i)}<h3>YÖKDİL {l}</h3><p>{len(farkli(c))} farklı kelime, {min(data[c])}-{max(data[c])}</p></a>' for c,(l,i,s) in CATS.items())
home=f'''<script>(function(){{var h=(location.hash||'').replace('#','').toLowerCase();if(h==='privacy'||h==='gizlilik')location.replace('/gizlilik.html');else if(h==='terms'||h==='kullanim'||h==='sartlar'||h==='kullanim-sartlari')location.replace('/kullanim-sartlari.html');}})();</script>
<section class="hero"><div class="wrap hero-ic"><div><h1>YÖKDİL çıkmış kelimeler, cümlesi ve sesiyle</h1>
<p>Sağlık, Sosyal ve Fen için {YUVARLAK}'den fazla farklı kelime. Kartlarla çalış, test çöz; bilmediğin kelime daha sık karşına gelsin.</p>
<div class="hbtns"><a class="dugme altin" href="/calis.html">Siteden Çalışmaya Başla</a><a class="dugme hayalet" href="{PLAY}" target="_blank" rel="noopener">Google Play'den İndir</a></div>
<p class="h-not">Üyelik yok. iPhone, Android ve bilgisayarda açılır.</p></div>
<div class="telefonlar"><img src="/assets/g/ana_sayfa.webp" width="560" height="1170" alt="Uygulamanın ana ekranı: günlük tekrar, kelime kartları ve testler"><img src="/assets/g/kelime_karti.webp" width="560" height="1170" alt="Kelime kartı: anlam, örnek cümleler ve sesli okuma"></div></div></section>
<section class="wrap"><a class="sinav" href="/yokdil-rehberi.html">{ik("calendar")}<span><b>YÖKDİL/1 28 Şubat 2027'de</b><small>Başvuru 12-20 Ocak. Bütün tarihler ve çalışma planı</small></span>{ik("chevron-right")}</a><h2>Alanını seç</h2><p class="giris">Her alanın kelimeleri ayrı, yıllara göre sıralı.</p><div class="alanlar">{alan_kart}</div></section>
<section class="wrap nasil"><div><h2>Nasıl çalışılır?</h2>
<ol><li><h3>Kartlara bak</h3><p>Kelimeyi gör, sesini dinle, anlamını tahmin et. Sonra örnek cümlelerde nasıl kullanıldığını oku.</p></li>
<li><h3>Kendini sına</h3><p>Anlam, cümle tamamlama ve eşleştirme testleri. Yanlışların kendiliğinden tekrar listene girer.</p></li>
<li><h3>Her gün birkaç dakika tekrar et</h3><p>Bildiğin kelime 1, 3, 7, 14 gün arayla gelir. Bilemediğin aynı gün yeniden sorulur.</p></li></ol><a class="dugme" href="/calis.html">Çalışmaya Başla</a></div>
<div class="tekfon"><img loading="lazy" src="/assets/g/koyu_tema.webp" width="560" height="1170" alt="Uygulamanın koyu temalı ana ekranı"></div></section>
<section class="wrap"><div class="fark"><div><h2>Site mi, uygulama mı?</h2><p>Kelimeler ve testler ikisinde de aynı ve bedava. Kayıtların bulunduğun cihazda kalır, ikisi arasında taşınmaz.</p></div>
<div class="iki"><div><h3>Sitede</h3><ul><li>iPhone ve bilgisayarda çalışır</li><li>Kartlar, testler, günlük tekrar</li><li>Not defteri ve PDF</li></ul><a class="dugme cizgi" href="/calis.html">Siteyi Aç</a></div>
<div><h3>Android uygulamasında</h3><ul><li>Günlük hatırlatma, internetsiz çalışma</li><li>Kamp Modu: sınav tarihine göre plan (Premium)</li><li>Kendi kartların ve reklamsız kullanım (Premium)</li></ul><a class="dugme altin" href="{PLAY}" target="_blank" rel="noopener">Google Play'den İndir</a></div></div></div></section>'''
LD='<script type="application/ld+json">'+json.dumps({"@context":"https://schema.org","@graph":[
 {"@type":"WebSite","@id":BASE+"/#website","url":BASE+"/","name":AD,"alternateName":"Çıkmış Kelimeler","inLanguage":"tr-TR",
  "potentialAction":{"@type":"SearchAction","target":{"@type":"EntryPoint","urlTemplate":BASE+"/kelimeler.html?q={search_term_string}"},"query-input":"required name=search_term_string"}},
 {"@type":"MobileApplication","name":"YÖKDİL Pusula: Çıkmış Kelime","operatingSystem":"ANDROID","applicationCategory":"EducationalApplication","url":BASE+"/","installUrl":PLAY,
  "description":"YÖKDİL Sağlık, Sosyal ve Fen kelimeleri: örnek cümle, ses, test ve günlük tekrar.","offers":{"@type":"Offer","price":"0","priceCurrency":"TRY"}}]},ensure_ascii=False)+'</script>'
yayinla('index.html',home,'YÖKDİL Çıkmış Kelimeler: Sağlık, Sosyal, Fen | YÖKDİL Pusula',
  f'YÖKDİL Sağlık, Sosyal ve Fen kelimeleri: Türkçe anlamı, örnek cümlesi ve sesli okunuşu. Kelime kartları, testler ve günlük tekrar. Üyelik yok.',1.0,jsonld=LD)

# ---- çalışma ekranı ----
yayinla('calis.html',f'<div class="calis" id="calis" data-play="{PLAY}"><noscript>Çalışma ekranı için JavaScript açık olmalı. Kelime listelerini <a href="/kelimeler.html">buradan</a> okuyabilirsin.</noscript></div>',
  'YÖKDİL Kelime Çalış: Kart, Test ve Günlük Tekrar | YÖKDİL Pusula','YÖKDİL kelimelerini kartlarla çalış, anlam, cümle ve eşleştirme testleri çöz, günlük tekrarla unutma. Üyelik yok.',0.9,active='calis',
  ek=f'<script src="/assets/kelimeler.js?v={V}"></script><script src="/assets/calis.js?v={V}"></script>')

# ---- kelimeler ----
hub=''
for c,(l,i,s) in CATS.items():
    ys=yilsirali(c); a=lambda y: f'<a href="/kelime/{c}-{y}.html">{y}</a>'
    once=[y for y in ys if int(y)<2017]
    hub+=f'<section class="hubalan"><div>{ik(i)}<h2><a href="/yokdil-{s}-kelimeleri.html">YÖKDİL {l}</a></h2><p>{len(farkli(c))} farklı kelime</p></div><div class="cipler">{"".join(a(y) for y in ys if int(y)>=2017)}{("<small>YÖKDİL öncesi</small>"+"".join(map(a,once))) if once else ""}</div></section>'
yayinla('kelimeler.html',f'''<div class="wrap">{ustbilgi("Kelimeler","YÖKDİL çıkmış kelimeler",f"{TUM} farklı kelime. Ara ya da alanını ve yılını seç.")}
<label class="ara"><span class="gizli">Kelime ara</span><input type="search" id="genel" placeholder="İngilizce ya da Türkçe ara" autocomplete="off"></label><div id="sonuc" aria-live="polite"></div>{hub}
<section class="hubalan"><div>{ik("puzzle")}<h2><a href="/baglaclar.html">Bağlaçlar</a></h2><p>{len(BAG)} bağlaç</p></div></section>{reklam("alt")}</div>''',
  'YÖKDİL Çıkmış Kelimeler: Tüm Yıllar ve Alanlar','YÖKDİL Sağlık, Sosyal ve Fen kelimeleri yıllara göre. Kelime ara, anlamını ve örnek cümlesini gör.',0.9,active='kelimeler',ads=True)

for c,(l,i,s) in CATS.items():
    fk=farkli(c); harf=''; t=''; n=0
    for w,ys in fk:
        h=w['english'][0].upper()
        if h!=harf:
            if harf: t+='</dl></section>'+(reklam('liste') if n>=40 else ''); n=0 if n>=40 else n
            harf=h; t+=f'<section class="harf" id="h-{h}"><h2>{h}</h2><dl>'
        n+=1; t+=f'<div><dt lang="en">{esc(w["english"])}</dt><dd>{esc(w["turkish"])}<small>{", ".join(ys)}</small></dd></div>'
    t+='</dl></section>'
    hs=sorted({w['english'][0].upper() for w,_ in fk})
    yayinla(f'yokdil-{s}-kelimeleri.html',f'''<div class="wrap iki-sutun"><div>{ustbilgi(f'<a href="/kelimeler.html">Kelimeler</a> / {l}',f"YÖKDİL {l} kelimeleri",f"{len(fk)} farklı kelime, A'dan Z'ye. Yanındaki yıllar kelimenin hangi listelerde geçtiğini gösterir."+(" YÖKDİL 2017'de başladı; 2013-2016 listeleri daha önceki yıllara ait." if min(data[c])<"2017" else ""))}
<div class="cipler">{"".join(f'<a href="/kelime/{c}-{y}.html">{y}</a>' for y in yilsirali(c))}</div>
<p class="eylem"><a class="dugme" href="/calis.html#/kart/{c}/hepsi">Kartlarla Çalış</a><a class="dugme cizgi" href="/calis.html#/test/anlam/{c}/hepsi">Test Çöz</a></p>
<nav class="harfler" aria-label="Harfler">{"".join(f'<a href="#h-{h}">{h}</a>' for h in hs)}</nav>{t}</div>{yan()}</div>''',
      f'YÖKDİL {l} Kelimeleri: {len(fk)} Çıkmış Kelime ve Anlamı',f'YÖKDİL {l} çıkmış kelimeler listesi: {len(fk)} farklı kelime, Türkçe anlamları ve yılları. Kartlarla çalış, test çöz.',0.9,active='kelimeler',ads=True)
    for y in yilsirali(c):
        ws=data[c][y]; onc=int(y)<2017
        bas=f'{y} {l} kelimeleri' if onc else f'YÖKDİL {y} {l} çıkmış kelimeler'
        alt=(f"{len(ws)} kelime. YÖKDİL 2017'de başladı; bu liste daha önceki bir yıla ait." if onc else f'{len(ws)} kelime: Türkçe anlamı, örnek cümleleri ve sesli okunuşu.')
        ds=''.join(f'<a href="/kelime/{c}-{z}.html"{" aria-current=page" if z==y else ""}>{z}</a>' for z in yilsirali(c))
        yayinla(f'kelime/{c}-{y}.html',f'''<div class="wrap iki-sutun"><div>{ustbilgi(f'<a href="/kelimeler.html">Kelimeler</a> / <a href="/yokdil-{s}-kelimeleri.html">{l}</a> / {y}',bas,alt)}
<div class="cipler">{ds}</div><p class="eylem"><a class="dugme" href="/calis.html#/kart/{c}/{y}">Kartlarla Çalış</a><a class="dugme cizgi" href="/calis.html#/test/anlam/{c}/{y}">Test Çöz</a></p>
<label class="ara"><span class="gizli">Bu listede ara</span><input type="search" id="q" placeholder="Bu listede ara" autocomplete="off"></label><p class="soluk" id="cnt" aria-live="polite"></p>{liste(ws)}</div>{yan()}</div>''',
          (f'{y} {l} Kelimeleri: Anlamları ve Örnek Cümleleri' if onc else f'YÖKDİL {y} {l} Çıkmış Kelimeler ve Örnek Cümleler'),
          f'{bas}: {len(ws)} kelime, Türkçe anlamları ve örnek cümleleri. Sesli dinle, kartlarla çalış, test çöz.',0.7,active='kelimeler',ads=True)

yayinla('baglaclar.html',f'''<div class="wrap iki-sutun"><div>{ustbilgi("Bağlaçlar","YÖKDİL bağlaçları",f"{len(BAG)} İngilizce bağlaç, Türkçe anlamları ve örnek cümleleriyle.")}
<label class="ara"><span class="gizli">Bağlaç ara</span><input type="search" id="q" placeholder="Bağlaç ara" autocomplete="off"></label><p class="soluk" id="cnt" aria-live="polite"></p>{liste(BAG)}</div>{yan()}</div>''',
  'YÖKDİL Bağlaçlar: Anlamları ve Örnek Cümleleri','YÖKDİL için İngilizce bağlaçlar: along with, moreover, whereas, unless ve diğerleri. Anlamı, örnek cümlesi ve okunuşu.',0.8,active='baglaclar',ads=True)

# ---- YÖKDİL rehberi (tarihler: ÖSYM 2027 takvimini aktaran haberler, 2026-12-30) ----
SSS=[('YÖKDİL kaç soru, kaç dakika?','80 soru sorulur, süre 180 dakikadır. Yanlış cevap doğruyu götürmez; bu yüzden boş soru bırakma.'),
('YÖKDİL ile YDS arasındaki fark ne?','YÖKDİL alana göre hazırlanır: Sağlık, Sosyal ya da Fen Bilimleri. Metinler seçtiğin alanın akademik dilinden gelir. YDS genel içeriklidir, alan seçilmez.'),
('YÖKDİL için hangi kelimeler çalışılmalı?','Önce kendi alanının geçmiş yıllardaki kelimelerinden başla, sonra bağlaçlara geç. Kelimeyi tek başına değil, cümle içinde öğren.'),
('YÖKDİL 2027 ne zaman?','İlk sınav 28 Şubat 2027 Pazar, ikinci sınav 25 Temmuz 2027 Pazar günü.'),
('Hangi alanı seçmeliyim?','Başvuracağın program ya da kadronun istediği alanı seç. İlan ya da enstitü sayfasında yazar; emin değilsen başvurudan önce kuruma sor.')]
rehber=f'''<div class="wrap iki-sutun"><article class="legal rehber">{ustbilgi("YÖKDİL rehberi","YÖKDİL 2027: sınav tarihleri ve kelime çalışma rehberi","Sınav ne zaman, nasıl bir sınav ve kelimeye nereden başlanır.")}
<h2>YÖKDİL 2027 tarihleri</h2><div class="tablo"><table><thead><tr><th>Sınav</th><th>Sınav günü</th><th>Başvuru</th><th>Geç başvuru</th><th>Sonuç</th></tr></thead>
<tbody><tr><th>YÖKDİL/1</th><td>28 Şubat</td><td>12-20 Ocak</td><td>28 Ocak</td><td>26 Mart</td></tr><tr><th>YÖKDİL/2</th><td>25 Temmuz</td><td>8-16 Haziran</td><td>23 Haziran</td><td>13 Ağustos</td></tr></tbody></table></div>
<p class="kutu">Tarihler ÖSYM'nin 2027 takvimini aktaran haberlerden alındı. Başvurmadan önce <a href="https://www.osym.gov.tr" target="_blank" rel="noopener">osym.gov.tr</a> üzerinden kontrol et.</p>
<h2>YÖKDİL nedir?</h2><p>YÖKDİL, Yükseköğretim Kurumları Yabancı Dil Sınavı'dır. Lisansüstü başvurularda ve akademik kadrolarda yabancı dil puanı olarak kullanılır. Sağlık, Sosyal ve Fen Bilimleri olmak üzere üç alanda yapılır.</p>
<h2>Kelimeye nereden başlamalı?</h2><ol><li><b>Alanının listesini aç.</b> {" ".join(f'<a href="/yokdil-{s}-kelimeleri.html">{l}</a>'+("," if s!="fen" else ".") for l,i,s in CATS.values())} En yeni yıldan geriye doğru git.</li>
<li><b>Günde 10 yeni kelime ekle.</b> Her birinin örnek cümlesini oku, sesini dinle.</li><li><b>Ertesi gün tekrar et.</b> <a href="/calis.html#/tekrar">Günlük Tekrar</a> bildiklerini seyrek, bilmediklerini sık sorar.</li>
<li><b>Bağlaçları ayrı çalış.</b> <a href="/baglaclar.html">{len(BAG)} bağlacın</a> anlamını bilmek, cümle ve paragraf sorularında işine yarar.</li><li><b>Son haftalarda test çöz.</b> <a href="/calis.html#/test">Cümle tamamlama testi</a> kelimeyi bağlam içinde sorar.</li></ol>
<h2>Sık sorulanlar</h2>{"".join(f"<h3>{q}</h3><p>{a}</p>" for q,a in SSS)}<p class="eylem"><a class="dugme" href="/calis.html">Çalışmaya Başla</a></p>{reklam("alt")}</article>{yan()}</div>'''
yayinla('yokdil-rehberi.html',rehber,'YÖKDİL 2027 Ne Zaman? Sınav Tarihleri ve Kelime Rehberi','YÖKDİL 2027 başvuru, sınav ve sonuç tarihleri, soru sayısı, süre ve kelime çalışma planı. Sağlık, Sosyal ve Fen kelime listeleri.',0.9,active='rehber',ads=True)

# ---- yasal ----
PRIV=f'''<h1>Gizlilik politikası</h1><p class="soluk">Son güncelleme: {GUNCEL}</p>
<p>Bu metin, <strong>YÖKDİL Pusula</strong> (eski adıyla Çıkmış Kelimeler) Android uygulamasını ve cikmiskelimeler.com.tr sitesini kapsar.</p>
<h2>Kısaca</h2><p class="kutu">Senden ad, e-posta ya da telefon istemeyiz, üyelik yoktur. Çalışma kayıtların cihazında kalır. Uygulama reklam gösterdiği için Google AdMob bazı verileri işler; bunlar aşağıda yazılıdır.</p>
<h2>Cihazında kalan bilgiler</h2><p>Kaydettiğin kelimeler, notlar, kendi kartların, günlük tekrar ve kamp ilerlemen, tema ve alan seçimin yalnız cihazında saklanır. Bize gönderilmez. Uygulamayı ya da tarayıcı verilerini silersen bu kayıtlar da silinir.</p>
<h2>Uygulamadaki reklamlar (Google AdMob)</h2><p>Google AdMob, reklam göstermek, reklam ölçümü yapmak ve sahteciliği önlemek için şu verileri toplayabilir ve paylaşabilir:</p>
<ul><li>IP adresinden tahmin edilen yaklaşık konum</li><li>Reklam kimliği gibi cihaz tanımlayıcıları</li><li>Uygulama ve reklam etkileşimleri</li><li>Çökme kayıtları ve performans verileri</li></ul>
<p>Veriler aktarılırken şifrelenir. Android'de Ayarlar, Gizlilik, Reklamlar bölümünden reklam kimliğini silebilirsin. Premium kullananlara reklam gösterilmez.</p>
<h2>Sitedeki reklamlar (Google AdSense)</h2><p>Sitede Google AdSense reklamları gösterilebilir. Reklam gösterildiğinde Google ve diğer üçüncü taraf sağlayıcılar, bu siteye ve başka sitelere yaptığın önceki ziyaretlere göre reklam sunmak için çerez kullanabilir. Kişiselleştirilmiş reklamları <a href="https://adssettings.google.com" rel="noopener" target="_blank">Google Reklam Ayarları</a> sayfasından kapatabilirsin.</p>
<p>Ayrıntı: <a href="https://policies.google.com/technologies/partner-sites?hl=tr" rel="noopener" target="_blank">Google, iş ortağı sitelerden gelen verileri nasıl kullanır</a> ve <a href="https://policies.google.com/privacy?hl=tr" rel="noopener" target="_blank">Google Gizlilik Politikası</a>.</p>
<h2>Sitenin barındırılması</h2><p>Site GitHub Pages üzerinde yayınlanır. GitHub, güvenlik için ziyaretçilerin IP adresini kaydedebilir. Notlarını PDF olarak indirdiğinde PDF aracı cdnjs.cloudflare.com adresinden yüklenir; notunun içeriği gönderilmez.</p>
<h2>Satın alma</h2><p>Premium, Google Play üzerinden satılır. Ödeme bilgilerini görmeyiz ve saklamayız. Uygulama yalnız satın almanın geçerli olup olmadığını Google Play'den öğrenir.</p>
<h2>Değişiklikler ve iletişim</h2><p>Bu metin değişirse yukarıdaki tarih güncellenir. Soruların ve verilerinle ilgili isteklerin için: <a href="mailto:{MAIL}">{MAIL}</a></p>'''
TERMS=f'''<h1>Kullanım şartları</h1><p class="soluk">Son güncelleme: {GUNCEL}</p>
<p>Bu şartlar, <strong>YÖKDİL Pusula</strong> (eski adıyla Çıkmış Kelimeler) uygulaması ve cikmiskelimeler.com.tr sitesi için geçerlidir. Kullanmaya devam ederek bu şartları kabul etmiş olursun.</p>
<h2>Hizmet</h2><p>YÖKDİL'e hazırlananlar için kelime listeleri, örnek cümleler, testler ve tekrar aracı sunulur. Bağımsız bir çalışma aracıdır; ÖSYM ya da başka bir resmî kurumla bağı yoktur ve sınav sonucuna dair garanti vermez.</p>
<h2>Kullanım</h2><ul><li>İçerik kişisel çalışman içindir; toplu olarak kopyalanamaz, satılamaz ve dağıtılamaz.</li><li>Yürürlükteki yasalara uygun kullanılmalıdır.</li></ul>
<h2>Satın alma</h2><p>Premium, uygulama içinden Google Play ile satın alınır ve Google Play iade kurallarına tabidir. Abonelikler iptal edilene kadar yenilenir; iptal Google Play'deki abonelikler sayfasından yapılır.</p>
<h2>Reklamlar</h2><p>Uygulamada Google AdMob, sitede Google AdSense reklamları gösterilebilir.</p>
<h2>Sorumluluk</h2><p>İçerik özenle hazırlanır, yine de hata olabilir. Hizmet olduğu gibi sunulur. Bir hata görürsen bize yaz.</p>
<h2>İletişim</h2><p><a href="mailto:{MAIL}">{MAIL}</a></p>'''
yayinla('gizlilik.html',f'<div class="wrap legal">{PRIV}</div>','Gizlilik Politikası | YÖKDİL Pusula','YÖKDİL Pusula uygulaması ve cikmiskelimeler.com.tr sitesinin gizlilik politikası.',0.3)
yayinla('kullanim-sartlari.html',f'<div class="wrap legal">{TERMS}</div>','Kullanım Şartları | YÖKDİL Pusula','YÖKDİL Pusula uygulaması ve sitesinin kullanım şartları.',0.3)

# ---- teknik dosyalar ----
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{BASE}{u}</loc><lastmod>{TODAY}</lastmod><priority>{p}</priority></url>\n' for u,p in urls)+'</urlset>\n')
write('robots.txt',f'User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n')
if RK['yayinci']:
    satir=f'google.com, {RK["yayinci"].replace("ca-","")}, DIRECT, f08c47fec0942fa0\n'
    write('ads.txt',satir); write('app-ads.txt',satir)
write('sw.js',open(os.path.join(ROOT,'sw.js'),encoding='utf-8').read().replace('__V__',V))
print('sayfa',len(urls),'farklı kelime',TUM,'reklam','önizleme' if ONIZLE else ('açık' if RK['acik'] else 'kapalı'))
