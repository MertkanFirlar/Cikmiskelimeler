/* YÖKDİL Pusula sitesi: ortak davranışlar */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);},kok=document.documentElement;
var tb=$('themeBtn');
function temaIk(){tb.firstElementChild.className='ik ik-'+(kok.dataset.theme==='dark'?'sun':'moon');}
if(tb){temaIk();tb.onclick=function(){var d=kok.dataset.theme!=='dark';if(d)kok.dataset.theme='dark';else kok.removeAttribute('data-theme');try{localStorage.setItem('cktheme',d?'dark':'light');}catch(e){}temaIk();};}
var mb=$('menuBtn'),mn=$('menu');
function menu(a){mn.classList.toggle('acik',a);mb.setAttribute('aria-expanded',a);}
if(mb)mb.onclick=function(){menu(!mn.classList.contains('acik'));};

function oku(k){try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}}
function ekliMi(en){var t=oku('yp_tekrar')||{};return !!t[en.trim().toLowerCase()];}
function isaretle(k){(k||document).querySelectorAll('[data-ekle]').forEach(function(b){if(ekliMi(b.dataset.ekle)){b.textContent='Tekrar listende';b.disabled=true;}});}
document.addEventListener('click',function(e){
  var h=e.target;if(!h.closest)return;
  if(h.closest('[data-not]')){e.preventDefault();menu(false);window.openNotes();return;}
  if(mn&&mn.classList.contains('acik')&&!h.closest('#menuBtn')&&!h.closest('#menu'))menu(false);
  var b=h.closest('[data-ekle]');
  if(b){var t=oku('yp_tekrar')||{},d=new Date();d.setHours(0,0,0,0);t[b.dataset.ekle.trim().toLowerCase()]={english:b.dataset.ekle,turkish:b.dataset.anlam,kutu:0,sonraki:d.getTime()};try{localStorage.setItem('yp_tekrar',JSON.stringify(t));}catch(x){return;}isaretle(b.parentNode);return;}
  var s=h.closest('[data-ses]');
  if(s&&!h.closest('#calis')&&window.speechSynthesis){speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(s.dataset.ses);u.lang='en-US';u.rate=.9;speechSynthesis.speak(u);}
});
if(!window.speechSynthesis)document.querySelectorAll('.ses').forEach(function(x){x.remove();});
isaretle();

/* sayfa içi arama */
var q=$('q');
if(q)q.addEventListener('input',function(){var v=q.value.toLocaleLowerCase('tr').trim(),e=q.value.toLowerCase().trim(),n=0;
  document.querySelectorAll('.kelime').forEach(function(c){var ok=!v||c.dataset.en.indexOf(e)>=0||c.dataset.tr.toLocaleLowerCase('tr').indexOf(v)>=0;c.hidden=!ok;if(ok)n++;});
  document.querySelectorAll('.rk-liste').forEach(function(r){r.hidden=!!v;});
  $('cnt').textContent=v?(n?n+' sonuç':'Bu listede yok.'):'';});

/* bütün kelimelerde arama */
var g=$('genel');
if(g){var dizin=null,bekle=null;
  var ara=function(){var v=g.value.toLocaleLowerCase('tr').trim(),e=g.value.toLowerCase().trim(),y=$('sonuc');if(!v){y.innerHTML='';return;}
    if(!dizin){if(!bekle){bekle=betik('/assets/kelimeler.js'+(document.querySelector('script[src*="app.js"]').src.split('app.js')[1]||''),function(){dizin=[];var A={health:'Sağlık',social:'Sosyal',science:'Fen'};
        Object.keys(A).forEach(function(c){var gor={};Object.keys(KELIMELER[c]).sort().reverse().forEach(function(yil){KELIMELER[c][yil].forEach(function(w){var a=w.english.toLowerCase();if(gor[a])return;gor[a]=1;dizin.push({e:w.english,t:w.turkish,k:A[c]+' '+yil,u:'/kelime/'+c+'-'+yil+'.html'});});});});ara();},function(){bekle=null;y.textContent='Kelimeler yüklenemedi. Yeniden dene.';});}return;}
    var r=dizin.filter(function(x){return x.e.toLowerCase().indexOf(e)>=0||x.t.toLocaleLowerCase('tr').indexOf(v)>=0;});
    r.sort(function(a,b){return (b.e.toLowerCase().indexOf(e)===0)-(a.e.toLowerCase().indexOf(e)===0);});
    y.innerHTML='';var p=document.createElement('p');p.className='soluk';p.textContent=r.length?(r.length>30?'İlk 30 sonuç gösteriliyor, toplam '+r.length:r.length+' sonuç'):'Bu kelime listelerimizde yok.';y.appendChild(p);
    if(!r.length)return;var d=document.createElement('div');d.className='grup';
    r.slice(0,30).forEach(function(x){var a=document.createElement('a');a.className='satir';a.href=x.u;var s=document.createElement('span'),b=document.createElement('b'),m=document.createElement('small'),k=document.createElement('em');b.textContent=x.e;b.lang='en';m.textContent=x.t;k.textContent=x.k;s.appendChild(b);s.appendChild(m);a.appendChild(s);a.appendChild(k);d.appendChild(a);});y.appendChild(d);};
  g.addEventListener('input',ara);var iq=new URLSearchParams(location.search).get('q');if(iq){g.value=iq;ara();}}

function betik(u,ok,hata){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=function(){s.remove();hata();};document.head.appendChild(s);return s;}
function pdfYukle(ok,hata){if(window.jspdf&&window.html2canvas)return ok();var c='https://cdnjs.cloudflare.com/ajax/libs/';betik(c+'jspdf/2.5.1/jspdf.umd.min.js',function(){betik(c+'html2canvas/1.4.1/html2canvas.min.js',ok,hata);},hata);}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js');
document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(window.closeNotes)window.closeNotes();if(mn)menu(false);}});

/* ---- NOTLAR (zengin editor + cizim) ---- */
var ed=document.getElementById('ed');
if(ed){
  var cv=document.getElementById('cv'),surf=document.getElementById('surf'),dr=document.getElementById('drawer');
  ed.innerHTML=localStorage.getItem('cknote_html')||'';
  function nsave(){localStorage.setItem('cknote_html',ed.innerHTML);var w=ed.innerText.trim();var wc=document.getElementById('wc');if(wc)wc.textContent=(w?w.split(/\s+/).length:0)+' kelime';}
  window.cmd=function(c,v){ed.focus();try{document.execCommand(c,false,v||null);}catch(e){}nsave();};
  window.addTodo=function(){ed.focus();document.execCommand('insertHTML',false,'<div class="todo"><input type="checkbox" contenteditable="false"><span>&nbsp;yapılacak</span></div><div><br></div>');nsave();};
  window.setPaper=function(v){ed.className='ed'+(v&&v!=='plain'?' '+v:'');localStorage.setItem('cknote_paper',v);};
  var pap=localStorage.getItem('cknote_paper')||'plain';window.setPaper(pap);var ps=document.getElementById('paper');if(ps)ps.value=pap;
  ed.addEventListener('input',nsave);nsave();
  var PAL=['#000000','#444444','#888888','#cccccc','#3D35C8','#3a1f8f','#0e7fd6','#00b8d4','#1aa251','#8bc34a','#f5b301','#e08a00','#e0364f','#d61f9b','#9c27b0','#795548','#2a2348','#ffffff'];
  var HL=['#fff59d','#ffe0b2','#ffccbc','#ffcdd2','#f8bbd0','#e1bee7','#d1c4e9','#c5cae9','#bbdefb','#b2ebf2','#b2dfdb','#c8e6c9'];
  function colorPicker(host,palette,quick,onPick){if(!host)return;host.classList.add('cp');host.innerHTML='';
    var q=document.createElement('div');q.className='quick';quick.forEach(function(c){var i=document.createElement('i');i.style.background=c;i.title=c;i.onclick=function(){onPick(c);};q.appendChild(i);});
    var more=document.createElement('button');more.type='button';more.className='more';more.textContent='▾';
    var pop=document.createElement('div');pop.className='pop';var grid=document.createElement('div');grid.className='grid';
    palette.forEach(function(c){var i=document.createElement('i');i.style.background=c;i.title=c;i.onclick=function(){onPick(c);host.classList.remove('open');};grid.appendChild(i);});
    var cust=document.createElement('div');cust.className='custom';var inp=document.createElement('input');inp.type='color';inp.value='#3D35C8';inp.oninput=function(){onPick(inp.value);};
    var lbl=document.createElement('span');lbl.textContent='Özel renk oluştur';cust.appendChild(inp);cust.appendChild(lbl);pop.appendChild(grid);pop.appendChild(cust);
    host.appendChild(q);host.appendChild(more);host.appendChild(pop);
    more.onclick=function(e){e.stopPropagation();document.querySelectorAll('.cp.open').forEach(function(x){if(x!==host)x.classList.remove('open');});host.classList.toggle('open');};}
  document.addEventListener('click',function(e){if(!(e.target.closest&&e.target.closest('.cp')))document.querySelectorAll('.cp.open').forEach(function(x){x.classList.remove('open');});});
  colorPicker(document.getElementById('swT'),PAL,['#2a2348','#3D35C8','#e0364f','#1aa251'],function(c){window.cmd('foreColor',c);});
  colorPicker(document.getElementById('swH'),HL,['#fff59d','#b9f6ca','#ffcdd2','#bbdefb'],function(c){window.cmd('hiliteColor',c);});
  // cizim
  var ctx=cv.getContext('2d'),drawing=false,dcolor='#3D35C8',dsize=5,erase=false,last=null;
  function fit(){var r=surf.getBoundingClientRect();if(!r.width)return;var old=cv.width?cv.toDataURL():null;cv.width=r.width;cv.height=r.height;if(old){var im=new Image();im.onload=function(){ctx.drawImage(im,0,0);};im.src=old;}else restore();}
  function pos(e){var r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
  cv.addEventListener('pointerdown',function(e){drawing=true;last=pos(e);cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',function(e){if(!drawing)return;var p=pos(e);ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=erase?dsize*4:dsize;ctx.globalCompositeOperation=erase?'destination-out':'source-over';ctx.strokeStyle=dcolor;ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p;});
  addEventListener('pointerup',function(){if(drawing){drawing=false;dsave();}});
  function dsave(){try{localStorage.setItem('ckdraw',cv.toDataURL());}catch(e){}}
  function restore(){var d=localStorage.getItem('ckdraw');if(d){var im=new Image();im.onload=function(){ctx.drawImage(im,0,0);};im.src=d;}}
  colorPicker(document.getElementById('swD'),PAL,['#3D35C8','#2a2348','#e0364f','#1aa251'],function(c){dcolor=c;erase=false;var e=document.getElementById('erB');if(e)e.classList.remove('on');});
  var brD=document.getElementById('brD');if(brD)[3,5,11].forEach(function(s,i){var e=document.createElement('i');e.style.width=e.style.height=(8+i*5)+'px';if(i===1)e.className='on';e.onclick=function(){dsize=s;erase=false;document.getElementById('erB').classList.remove('on');[].forEach.call(brD.children,function(x){x.classList.remove('on');});e.classList.add('on');};brD.appendChild(e);});
  window.toggleEraser=function(){erase=!erase;document.getElementById('erB').classList.toggle('on',erase);};
  // sekmeler
  var tab='w';
  window.setTab=function(t){tab=t;document.getElementById('tabW').classList.toggle('on',t==='w');document.getElementById('tabD').classList.toggle('on',t==='d');document.getElementById('toolsW').style.display=t==='w'?'flex':'none';document.getElementById('toolsD').style.display=t==='d'?'flex':'none';ed.style.display=t==='w'?'block':'none';cv.style.display=t==='d'?'block':'none';if(t==='d')requestAnimationFrame(fit);};
  // resize + max
  var rz=document.getElementById('rz'),rzon=false;
  if(rz){rz.addEventListener('pointerdown',function(e){rzon=true;e.preventDefault();});
    addEventListener('pointermove',function(e){if(!rzon)return;var w=Math.max(320,Math.min(innerWidth*0.96,innerWidth-e.clientX));dr.style.width=w+'px';if(tab==='d')fit();});
    addEventListener('pointerup',function(){rzon=false;});}
  window.toggleMax=function(){dr.classList.toggle('max');if(tab==='d')setTimeout(fit,60);};
  window.clearCur=function(){if(tab==='w'){if(confirm('Yazı silinsin mi?')){ed.innerHTML='';nsave();}}else{if(confirm('Çizim silinsin mi?')){ctx.clearRect(0,0,cv.width,cv.height);dsave();}}};
  window.dlPDF=function(){pdfYukle(function(){pdfYap();},function(){alert('PDF aracı yüklenemedi. İnternetini kontrol edip yeniden dene.');});};
  function pdfYap(){var J=window.jspdf;var doc=new J.jsPDF('p','mm','a4'),W=180,y=16;doc.setFontSize(16);doc.text('Notlarim - YOKDIL Pusula',14,y);y=26;
    function addDraw(){var d=localStorage.getItem('ckdraw');if(d){if(y>150){doc.addPage();y=16;}try{doc.addImage(d,'PNG',14,y,W,W*0.6);}catch(e){}}doc.save('yokdil-pusula-notlarim.pdf');}
    if(ed.innerText.trim()&&window.html2canvas){html2canvas(ed,{backgroundColor:'#ffffff',scale:2,height:ed.scrollHeight,windowHeight:ed.scrollHeight}).then(function(c){var h=c.height*W/c.width;doc.addImage(c.toDataURL('image/png'),'PNG',14,y,W,Math.min(h,250));y+=Math.min(h,250)+8;addDraw();}).catch(addDraw);}else addDraw();}
  // drawer ac/kapa (cekmece varsa)
  var dwr=document.getElementById('drawer');
  window.openNotes=function(){if(dwr){dwr.classList.add('open');var s=document.getElementById('scrim');if(s)s.classList.add('open');if(tab==='d')setTimeout(fit,360);}};
  window.closeNotes=function(){if(dwr){dwr.classList.remove('open');var s=document.getElementById('scrim');if(s)s.classList.remove('open');}};
  // tam-sayfa not (notlarim) icin tuvali hemen olcekle
  if(!dwr)requestAnimationFrame(function(){fit();});
}
})();
