'use strict';
const $ = s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const body=document.body, panel=$('#panel'), inside=$('#inside'), slider=$('#range');
const roles=all('details'), links=all('#index a'),filters=all('.filters button');
let active=1,filter=0,voice=false,context='atas',opener,engine,loading=false,animation=0;
const names=['Kabel Bawah Laut','Baarle','Banjir','Rem Lift','Peredam Gempa'];
const ids=links.map(a=>new URL(a.href).searchParams.get('v'));

function changeTheme(light){
 body.classList.toggle('light',light);
 $('.theme').setAttribute('aria-pressed',String(light));
 $('.theme').setAttribute('aria-label',light?'Gunakan tema gelap':'Gunakan tema terang');
 $('meta[name=theme-color]').content=light?'#f4eddd':'#03100f';
 try{localStorage.setItem('zidan-theme',light?'light':'dark')}catch{}
}
try{changeTheme(localStorage.getItem('zidan-theme')==='light')}catch{}
$('.theme').onclick=()=>changeTheme(!body.classList.contains('light'));

function stopSpeech(){
 if(voice)window.speechSynthesis?.cancel();
 body.classList.remove('speaking');
}
function dismiss(){
 stopSpeech();inside.replaceChildren();panel.close();
 if(opener?.isConnected)opener.focus({preventScroll:true});
}
function show(name,markup){
 if(!panel.open)opener=document.activeElement;
 stopSpeech();$('#dialogTitle').textContent=name;inside.innerHTML=markup;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('.dismiss').focus({preventScroll:true});
}
$('.dismiss').onclick=dismiss;
panel.oncancel=e=>{e.preventDefault();dismiss()};
panel.onclick=e=>{
 if(e.target.closest('a[href^="#"]'))dismiss();
 if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}
};
$('.menu').onclick=()=>show('Navigasi',[['atas','Beranda'],['karya','Karya'],['proses','Proses kreatif'],['profil','Profil profesional'],['kontak','Kontak']].map(([k,v])=>'<a class="row" href="#'+k+'">'+v+'</a>').join('')+'<button class="row" id="ask">Pemandu</button>');
inside.addEventListener('click',e=>{if(e.target.id==='ask')guide()});

// Two renderers share the same input. The static specimen survives failed WebGL.
const shell=$('#jacket'),scene=$('#scene'),mode=$('#mode'),statusBox=$('#renderStatus');
const layers=[
 ['Selubung','Lapisan luar melindungi susunan di dalam kabel.','#475e5c'],
 ['Baja','Untaian logam memberi perlindungan mekanis.','#babeba'],
 ['Isolator','Lapisan terang memisahkan bagian penghantar dari pelindung.','#ede2c7'],
 ['Tembaga','Tabung logam berwarna jingga mengelilingi inti kabel.','#c97842'],
 ['Tabung inti','Tabung gelap menjaga serat yang halus di tengah kabel.','#203532'],
 ['Serat optik','Sinyal cahaya membawa data melalui serat ini.','#5be4c7']
];
function prepShell(){if(!shell.hasAttribute('src'))shell.src=shell.dataset.src}
function draw(v){
 slider.value=v;
 const p=+slider.value;
 slider.style.setProperty('--cut',p+'%');
 $('#reveal').style.transform='translate3d('+p+'%,0,0)';
 shell.style.transform='translate3d('+(-p)+'%,0,0)';
 $('#scan').style.transform='translate3d('+p+'%,0,0)';
 slider.setAttribute('aria-valuetext',p===0?'Utuh':p===100?'Terbelah penuh':'Terbuka '+p+' persen');
 if(engine)engine.set(p/100);
 else {if(p<100)prepShell();scene.classList.toggle('scanning',p>0&&p<100)}
}
function glide(n){
 cancelAnimationFrame(animation);const start=+slider.value,t0=performance.now();
 function step(t){const u=Math.min(1,Math.max(0,(t-t0)/320));draw(start+(n-start)*(1-(1-u)**3));if(u<1)animation=requestAnimationFrame(step)}
 if(reduced.matches)draw(n);else animation=requestAnimationFrame(step)
}
slider.oninput=()=>{cancelAnimationFrame(animation);draw(slider.value)};
slider.onkeydown=e=>{if(/^Arrow/.test(e.key)){e.preventDefault();cancelAnimationFrame(animation);draw(+slider.value+(/Right|Up/.test(e.key)?5:-5))}};
slider.onfocus=prepShell;slider.onpointerdown=prepShell;
$('#closeCable').onclick=()=>{prepShell();glide(0)};$('#openCable').onclick=()=>glide(100);
$('#layer').onclick=()=>{
 show('Kabel bawah laut','<h2>Enam lapisan</h2><p>Model ilustratif. Susunan kabel dapat berbeda menurut jenis dan lokasi pemasangan.</p><div class="layers"><svg viewBox="0 0 120 120" aria-hidden="true">'+layers.map((l,i)=>'<circle cx="60" cy="60" r="'+(58-i*10)+'" fill="'+l[2]+'"/>').join('')+'</svg><p id="layerInfo" aria-live="polite"></p></div>'+layers.map((l,i)=>'<button class="row" data-l="'+i+'">0'+(i+1)+' &nbsp; '+l[0]+'</button>').join(''));
 const select=i=>{$('#layerInfo').textContent=layers[i][1];all('.layers circle').forEach((el,j)=>el.setAttribute('opacity',i===j?1:.36));all('[data-l]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))};
 all('[data-l]').forEach((b,i)=>b.onclick=()=>select(i));select(0)
};
function loadScript(src){
 return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)})
}
function fallback(note=''){
 if(engine){engine.dispose();engine=null}
 scene.querySelector('canvas')?.remove();scene.classList.remove('webgl');
 $('#rotate').hidden=true;
 mode.setAttribute('aria-pressed','false');mode.textContent='Coba 3D';statusBox.textContent=note;draw(slider.value)
}
async function toggle3D(){
 if(loading)return;
 if(engine){fallback();return}
 loading=true;mode.disabled=true;mode.textContent='Memuat…';
 try{
  if(!window.THREE)await loadScript('lab/three.min.js');
  if(!window.makeCable)await loadScript('lab/model.js');
  engine=window.makeCable(scene,()=>fallback('Grafis 3D terhenti. Tampilan ringan aktif.'));
 $('#rotate').hidden=false;
  scene.classList.add('webgl');mode.setAttribute('aria-pressed','true');mode.textContent='Versi ringan';
  statusBox.textContent='3D aktif · Geser objek untuk memutar.';draw(slider.value);
 }catch(e){console.warn('WebGL unavailable',e.message);fallback('3D tidak tersedia. Tampilan ringan aktif.')}
 finally{loading=false;mode.disabled=false}
}
 $('#rotate').onclick=()=>engine?.rotate(.35);
mode.onclick=toggle3D;draw(100);
if(location.search.includes('mode=3d'))toggle3D();

// One active work, one optional player. All source links still work without JS.
function pick(i,filterId=filter){
 if(panel.open)dismiss();
 active=i;filter=filterId;
 all('.progress i').forEach((el,j)=>{el.hidden=filter===1&&j===1||filter===2&&j!==1;el.classList.toggle('chosen',j===i)});
 if(body.classList.contains('ready')&&!reduced.matches){
  [$('#title'),$('#question')].forEach((el,j)=>{
   el.getAnimations().forEach(a=>a.cancel());
   el.animate([{opacity:.22,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:340,delay:j*40,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
  });
 }
 const map=i===1, art=map?(innerWidth>800?'assets/atlas.webp':'assets/atlas-small.webp'):i===0?'assets/kabel.webp':'assets/episode.webp';
 links.forEach((a,j)=>{
  a.hidden=(filter===1&&j===1)||(filter===2&&j!==1);
  if(i===j)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')
 });
 filters.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===filter)));
 const poster=$('.poster .watch');
 poster.classList.toggle('movie',i===0);poster.setAttribute('aria-label','Putar '+names[i]);
 poster.style.setProperty('--still','url("'+art+'")');$('#still').classList.toggle('strip',i>=2);
 $('#still').style.objectPosition='50% '+(i<2?50:1+(i-2)*49)+'%';
 $('#still').src=art;
 if(!reduced.matches)$('#still').animate([{opacity:.55,transform:'scale(1.025)'},{opacity:1,transform:'scale(1)'}],{duration:240});
 $('#prev').disabled=$('#next').disabled=filter===2;
 $('#caption').textContent=map?'Ilustrasi konsep':i===0?'Cuplikan episode':'Ilustrasi editorial';
 $('#meta').textContent='0'+(i+1)+' / '+(map?'Drawn Wrong':'BedahDalam 3D')+' / Ep. '+links[i].dataset.ep;
 $('#title').textContent=names[i];$('#question').textContent=links[i].dataset.q;
 $('#out').href=links[i].href;
}
function advance(dir){
 const order=links.map((a,j)=>a.hidden?-1:j).filter(j=>j>=0);
 pick(order[(order.indexOf(active)+dir+order.length)%order.length]);
 history.replaceState(null,'','#'+links[active].id)
}
$('#prev').onclick=()=>advance(-1);$('#next').onclick=()=>advance(1);
const cover=$('.poster .watch');
let swipe=null,ignoreClick=false;
cover.addEventListener('pointerdown',e=>{ignoreClick=false;swipe=[e.clientX,e.clientY]});
cover.addEventListener('pointercancel',()=>swipe=null);
cover.addEventListener('pointerup',e=>{
 if(!swipe||filter===2)return;
 const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;
 if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.8){ignoreClick=true;advance(dx<0?1:-1)}
});
cover.addEventListener('click',e=>{if(ignoreClick&&e.detail){ignoreClick=false;e.stopImmediatePropagation()}},true);
cover.onkeydown=e=>{if(filter!==2&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}};
function galleryJump(i){
 pick(i,0);history.replaceState(null,'','#'+links[i].id);$('#karya').scrollIntoView();
}
function hash(){
 const j=links.findIndex(a=>'#'+a.id===location.hash);
 if(j>=0){pick(j,0);requestAnimationFrame(()=>$('#karya').scrollIntoView({behavior:'instant'}))}
 if(panel.open)dismiss()
}
links.forEach((a,i)=>{a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();pick(i);history.replaceState(null,'','#'+a.id);$('#karya').scrollIntoView()}});
filters.forEach((b,j)=>b.onclick=()=>{pick(j===2?1:j===1&&active===1?0:active,j);history.replaceState(null,'','#'+links[active].id)});
$('[data-pick]').onclick=e=>{e.preventDefault();galleryJump(0)};
all('.watch').forEach(b=>b.onclick=()=>{
 show('Episode · '+names[active],'<p><a class="under" href="'+links[active].href+'" target="_blank" rel="noopener">Tonton di YouTube ↗</a></p><div id="video"></div>');
 if(location.protocol==='file:'){$('#video').textContent='Untuk membuka video dari preview offline, gunakan tautan YouTube di atas.';return}
 const f=document.createElement('iframe');f.title=names[active];f.src='https://www.youtube-nocookie.com/embed/'+ids[active]+'?autoplay=1&rel=0';f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';$('#video').append(f)
});
pick(1);addEventListener('hashchange',hash);

// The route shows one review cycle. Engine is a tool, not an agent.
const nodes=all('[data-step]'), routes=all('#routes path');
const handoff=['Saya memilih topik dan tujuan cerita.','Muse menyusun rencana produksi.','Antigravity membangun adegan.','Engine menyatukan elemen video.','Saya meninjau masukan ChatGPT.'];
let stage=0;
function focusStage(i){
 stage=(i+nodes.length)%nodes.length;
 nodes.forEach((n,j)=>{
  n.setAttribute('aria-pressed',String(j===stage));
  roles[j].open=j===stage;
  routes[j].classList.toggle('current',j===stage);
 });
 $('#stageNote').textContent=(stage+1)+' / 5 · '+handoff[stage];
 const detail=roles[stage].querySelector('p');
 if(!reduced.matches)detail.animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:230});
}
nodes.forEach((n,i)=>{
 n.onclick=()=>focusStage(i);
 roles[i].querySelector('summary').onclick=e=>{e.preventDefault();focusStage(i)};
});
$('#stepBack').onclick=()=>focusStage(stage-1);
$('#stepNext').onclick=()=>focusStage(stage+1);
focusStage(0);
const guideFace=$('.guide .face');
$('.guide').addEventListener('pointermove',e=>{
 if(reduced.matches||e.pointerType!=='mouse')return;
 const r=guideFace.getBoundingClientRect();
 guideFace.style.setProperty('--look',Math.max(-3,Math.min(3,(e.clientX-r.left-r.width/2)/6))+'px')
});
$('.guide').onpointerleave=()=>guideFace.style.removeProperty('--look');

function react(mood){
 body.dataset.mood=mood;
 if(!reduced.matches)guideFace.animate([{transform:'rotate(-7deg)'},{transform:'rotate(5deg) translateY(-3px)'},{transform:'none'}],{duration:410});
}
if('IntersectionObserver' in window&&!reduced.matches){
 const entrances=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(!e.isIntersecting)return;
  entrances.unobserve(e.target);
  if(!reduced.matches)e.target.animate([{transform:'translateY(16px)',opacity:.6},{transform:'none',opacity:1}],{duration:460,easing:'cubic-bezier(.22,1,.36,1)'});
 }),{threshold:.12});
 all('.feature,.studio,.bio,.skills,footer h2').forEach(el=>entrances.observe(el));
}

function speak(msg){
 stopSpeech();if(!voice||!window.speechSynthesis)return;
 const utter=new SpeechSynthesisUtterance(msg);utter.lang='id-ID';body.classList.add('speaking');utter.onend=utter.onerror=()=>body.classList.remove('speaking');speechSynthesis.speak(utter)
}
const answers=[
 [/muse|antigravity|engine|chatgpt|zidan.*peran/,'Pilih nama di bagian Proses untuk melihat perannya. Zidan memegang keputusan akhir.','#proses'],
 [/excel|python|keuangan|finance|kerja|profil|tinggal/,'Zidan bekerja di bidang keuangan dan operasional agensi kapal. Ia juga mengolah data dengan Excel dan Python.','#profil'],
 [/kontak|harga|pesan|hubungi|kolaborasi/,'Untuk menghubungi Zidan, gunakan kanal resminya. Informasi harga tidak tercantum di sini.','#kontak'],
 [/kabel|lapisan|tembaga/,'Pilih Lapisan kabel di bawah penggeser untuk melihat fungsi setiap lapisan.','#atas'],
 [/peta|baarle|batas/,'Baarle memperlihatkan betapa rumitnya sebuah perbatasan. Temukan episode ini di Drawn Wrong.','#baarle'],
 [/karya|video|kanal|channel/,'Ada empat pilihan BedahDalam 3D dan satu episode Drawn Wrong di galeri.','#karya']
];
function guide(){
 react(context==='karya'?'happy':'curious');const msg={atas:'Mau mulai dari mana?',karya:'Sedang melihat '+names[active]+'. Mau melihat proses di balik video?',proses:'Pilih nama untuk melihat perannya. Keputusan akhir ada di tangan Zidan.',profil:'Mau tahu tentang keuangan, operasional, atau otomasi data?',kontak:'Pilih YouTube atau Facebook untuk menuju kanal resmi Zidan.'}[context];
 show('Pemandu','<span class="face" aria-hidden="true"><i></i><i></i><b></b></span><h2>Halo!</h2><p id="reply" aria-live="polite"></p><a class="row" id="go" hidden>Ke bagian terkait</a><a class="row" href="#karya">Tonton karya</a><a class="row" href="#proses">Lihat proses kreatif</a><a class="row" href="#profil">Profil profesional</a><a class="row" href="#kontak">Kontak</a><form><input aria-label="Pertanyaan untuk pemandu" placeholder="Tanya soal karya atau profil" maxlength="120" required><button>Tanya</button></form><div class="tools"><button id="sound">Suara mati</button><button id="hide">Sembunyikan</button></div>');
 $('#reply').textContent=msg;speak(msg);
 if(context==='karya'){
  const jump=$('#go');jump.hidden=false;jump.textContent='Buka '+names[active];jump.href=links[active].href;jump.target='_blank';jump.rel='noopener'
 }
 $('#sound').hidden= !window.speechSynthesis;
 $('#sound').setAttribute('aria-pressed',String(voice));$('#sound').textContent=voice?'Suara aktif':'Suara mati';
 $('#sound').onclick=()=>{stopSpeech();voice=!voice;$('#sound').setAttribute('aria-pressed',String(voice));$('#sound').textContent=voice?'Suara aktif':'Suara mati';if(voice)speak($('#reply').textContent)};
 $('#hide').onclick=()=>{dismiss();$('.guide').hidden=true;$('#restore').hidden=false};
 $('dialog form').onsubmit=e=>{
  e.preventDefault();$('#go').removeAttribute('target');$('#go').textContent='Ke bagian terkait';const q=$('dialog input').value.toLowerCase();const result=answers.find(a=>a[0].test(q));
  const reply=/views|ditonton|tayangan/.test(q)?'Angka tayangan berubah. Lihat angka terbaru langsung di kanal resmi.':result?.[1]||'Maksudmu karya, proses kreatif, atau pekerjaan Zidan? Pilih salah satu di bawah.';
  react(result?'happy':'unsure');$('#reply').textContent=reply;$('#go').hidden=!result&&!/views|ditonton|tayangan/.test(q);$('#go').href=/views|ditonton|tayangan/.test(q)?'#kontak':result?.[2]||'#atas';speak(reply);$('dialog input').value=''
 }
}
$('.guide').onclick=guide;$('#restore').hidden=true;$('#restore').onclick=()=>{$('.guide').hidden=false;$('#restore').hidden=true;$('.guide').focus();guide()};
let queued=false;
function paint(){
 queued=false;const height=innerHeight;
 const r=$('#bridge').getBoundingClientRect();
 if(!reduced.matches){
  const u=Math.max(0,Math.min(1,(height*.85-r.top)/(height*.6)));
  $('#trace').style.strokeDasharray=u+' 1';
  $('#bridge svg').style.transform='translateY('+((u-.5)*(innerWidth>800?24:12))+'px)';
  $('#bridge').style.setProperty('--progress',u);
  $('#bridge svg').style.setProperty('--drift',((u-.5)*32)+'px');
 
 }else{$('#trace').style.strokeDasharray='none';$('#bridge svg').style.transform=''}
 context=['kontak','profil','proses','karya','atas'].find(id=>$('#'+id).getBoundingClientRect().top<height*.52)||'atas';
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)context='kontak';
 if(body.dataset.look!==context){
  body.dataset.look=context;
  react(({atas:'curious',karya:'happy',proses:'busy',profil:'curious',kontak:'happy'})[context]);
 }
 const rail=$('.rail').getBoundingClientRect();
 body.classList.toggle('docked',rail.top>height-54||rail.bottom<height-40);
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(paint)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduced.addEventListener('change',schedule);
body.classList.add('ready');hash();paint()
