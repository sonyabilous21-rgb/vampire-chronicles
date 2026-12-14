const menu=document.querySelector('#menu'),nav=document.querySelector('#chapters'),progress=document.querySelector('#progress');
const chapters=[...document.querySelectorAll('.chapter')];
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}
menu.addEventListener('click',()=>{let open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();menu.focus()}});
document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))closeMenu()});
function update(){const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?Math.min(100,Math.max(0,scrollY/max*100)):0)+'%';let active=null;for(const c of chapters){if(c.getBoundingClientRect().top<=innerHeight*.42)active=c;else break;}document.body.dataset.theme=active?active.id:'cover';for(const a of nav.querySelectorAll('[data-section]')){const on=active&&a.dataset.section===active.id;a.classList.toggle('active',!!on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}}
let ticking=false;addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(()=>{update();ticking=false});ticking=true}},{passive:true});addEventListener('resize',update);update();

// v0.4: independent petal sprites, paused when the cover is off screen.
const cover=document.querySelector('.cover'), petalLayer=cover.querySelector('.cover-petals'), motionToggle=cover.querySelector('.motion-toggle');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let manualPause=false, coverVisible=true;
const petalCount=12;
for(let i=0;i<18;i++){
 const node=document.createElement('span');node.className='cover-petal';
 const rand=(min,max)=>min+Math.random()*(max-min);
 const duration=rand(13,25);
 for(const [key,value] of Object.entries({x:rand(0,100)+'%',size:rand(20,65)+'px',duration:duration+'s',delay:-rand(0,duration)+'s',drift:rand(-115,115)+'px',spin:rand(3,8)+'s',alpha:rand(.35,.8)}))node.style.setProperty('--'+key,value);
 const img=document.createElement('img');img.src='./petal-'+String(i%petalCount+1).padStart(2,'0')+'.webp';img.alt='';node.append(img);petalLayer.append(node);
}
function syncCoverMotion(){cover.classList.toggle('is-paused',manualPause||!coverVisible||reduceMotion.matches||document.hidden);motionToggle.setAttribute('aria-pressed',String(manualPause));motionToggle.setAttribute('aria-label',manualPause?'Возобновить анимацию лепестков':'Приостановить анимацию лепестков');motionToggle.textContent=manualPause?'▶':'Ⅱ';}
motionToggle.addEventListener('click',()=>{manualPause=!manualPause;syncCoverMotion()});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{coverVisible=entries[0].isIntersecting;syncCoverMotion()}).observe(cover);
document.addEventListener('visibilitychange',syncCoverMotion);if(reduceMotion.addEventListener)reduceMotion.addEventListener('change',syncCoverMotion);syncCoverMotion();

// v0.6: scroll-pinned opening scene, later portrait changes, and fade through darkness.
const openingScene=document.querySelector('.prologue-scene');
const sceneInterior=openingScene?.querySelector('.scene-interior');
const sceneLaptop=openingScene?.querySelector('.scene-laptop');
const storySteps=[...document.querySelectorAll('.story-step')], poses=[...document.querySelectorAll('.pose')], passage=document.querySelector('.time-passage');
let activePose='skepticism';

function clamp(value,min=0,max=1){return Math.max(min,Math.min(max,value))}
function smoothstep(edge0,edge1,value){
 const x=clamp((value-edge0)/(edge1-edge0));
 return x*x*(3-2*x);
}
function updateOpeningScene(){
 if(!openingScene||!sceneInterior||!sceneLaptop)return;
 const rect=openingScene.getBoundingClientRect();
 const stickyTop=61;
 const stickyHeight=Math.max(1,innerHeight-stickyTop);
 const travel=Math.max(1,rect.height-stickyHeight);
 const progress=clamp((stickyTop-rect.top)/travel);
 const fade=reduceMotion.matches?0:smoothstep(.18,.76,progress);
 sceneInterior.style.opacity=String(1-fade);
 sceneLaptop.style.opacity=String(fade);
}
function updatePrologue(){
 updateOpeningScene();

 // Change the portrait only after the whole line has moved into the reading area.
 // This keeps the visual reaction aligned with the text rather than its section top.
 const mobile=innerWidth<=600;
 const readLine=innerHeight*(mobile?.70:.64);
 let key='skepticism';
 for(const step of storySteps){
   const line=step.querySelector('.voice');
   const bottom=(line||step).getBoundingClientRect().bottom;
   if(bottom<=readLine)key=step.dataset.pose;
   else break;
 }
 if(key!==activePose){
   poses.forEach(img=>img.classList.toggle('is-active',img.dataset.image===key));
   activePose=key;
 }
 if(passage){
   const r=passage.getBoundingClientRect();
   const t=clamp((innerHeight*.75-r.top)/(innerHeight*.9));
   passage.style.setProperty('--cemetery-alpha',reduceMotion.matches?1:Math.max(0,(t-.25)/.75));
 }
}
let proTick=false;
addEventListener('scroll',()=>{
 if(!proTick){
   proTick=true;
   requestAnimationFrame(()=>{updatePrologue();proTick=false;});
 }
},{passive:true});
addEventListener('resize',updatePrologue);
updatePrologue();

// v0.9: reversible scroll animations; never intercept scrolling.
const a1Deck=document.querySelector('.a1-deck'),a1Case=document.querySelector('.a1-case'),a1Seeds=document.querySelector('.a1-seed-scene');
function a1Progress(el){const pin=el.querySelector('.a1-pin'),top=parseFloat(getComputedStyle(pin).top)||0;return clamp((top-el.getBoundingClientRect().top)/Math.max(1,el.offsetHeight-pin.offsetHeight));}
function updateAct1(){
 if(!a1Deck||!a1Case||!a1Seeds)return;
 const p=a1Progress(a1Deck)*5, dirs=[[-1,0,-28],[1,0,25],[-1,-.38,-35],[1,.3,32],[0,-1,-12]];
 a1Deck.querySelectorAll('.a1-card').forEach((card,i)=>{const t=smoothstep(.57,.98,p-i),behind=Math.max(0,i-Math.floor(p)),d=dirs[i],x=behind*7*(i%2?1:-1)+d[0]*t*innerWidth*.7,y=behind*6+d[1]*t*innerHeight*.8,rot=behind*(i%2?4:-4)+d[2]*t;card.style.zIndex=String(10-i);card.style.transform=`translate(${x}px,${y}px) rotate(${rot}deg) scale(${1-Math.min(behind,4)*.035})`;card.style.opacity=String(1-t);card.querySelector('figcaption').style.opacity=behind?'0':'1';});
 a1Deck.querySelector('.a1-counter').textContent=['I','II','III','IV','V'][Math.min(4,Math.floor(p))]+' / V';
 const q=a1Progress(a1Case)*4, index=Math.min(3,Math.floor(q));a1Case.querySelectorAll('.a1-artifact').forEach((im,i)=>{const local=q-i;const a=i===0?1:smoothstep(-.18,.16,local);const b=i===3?0:smoothstep(.72,1.05,local);im.style.opacity=String(a*(1-b));im.style.transform=`translateX(calc(-50% + ${(1-a)*55-b*55}px)) scale(${.91+.09*a})`;});a1Case.querySelector('.a1-plaque').textContent=['Камни','Деревянный кол','Верёвки','Семена'][index];
 const s=a1Progress(a1Seeds);a1Seeds.querySelectorAll('.a1-grains img').forEach((im,i)=>{const t=clamp((s-.24-(i%13)*.018)/.50);im.style.opacity=String(smoothstep(0,.1,t)*(1-smoothstep(.8,1,t)));im.style.transform=`translate(${Math.sin(i*2)*t*70}px,${(t*t*1.1-.06)*innerHeight}px) rotate(${i*71+t*400}deg)`;});a1Seeds.querySelector('.a1-seed-hero').style.opacity=String(1-smoothstep(.76,1,s));a1Seeds.querySelector('blockquote').style.opacity=String(1-smoothstep(.82,1,s));
 const g=document.querySelector('.a1-garden');if(g)g.querySelector('.a1-garden-shade').style.opacity=String(1-smoothstep(.1,.75,(innerHeight-g.getBoundingClientRect().top)/innerHeight));
 if(reduceMotion.matches){a1Seeds.querySelector('.a1-seed-hero').style.opacity=1;a1Seeds.querySelector('blockquote').style.opacity=1;a1Deck.querySelectorAll('figcaption').forEach(x=>x.style.opacity=1);}
}
let actTick=false;addEventListener('scroll',()=>{if(!actTick){actTick=true;requestAnimationFrame(()=>{updateAct1();actTick=false})}},{passive:true});addEventListener('resize',updateAct1);reduceMotion.addEventListener?.('change',updateAct1);updateAct1();

// v0.10 — reversible scroll scenes
const a2Scenes=[...document.querySelectorAll('[data-a2]')];
function updateAct2(){
 for(const el of a2Scenes){const pin=el.querySelector(".a2-pin"), p=clamp(((parseFloat(getComputedStyle(pin).top)||0)-el.getBoundingClientRect().top)/Math.max(1,el.offsetHeight-pin.offsetHeight)), q=(s)=>el.querySelector(s), set=(s,v)=>{const n=q(s);if(n)n.style.opacity=String(v)};switch(el.dataset.a2){
 case 'book':{const t=smoothstep(.15,.55,p);set('.a2-open',t);set('.a2-pages',smoothstep(.48,.75,p));q('.a2-closed').style.transform=`scale(${1+.04*t})`;break;}
 case 'stage':{const t=smoothstep(.08,.27,p)*(1-smoothstep(.82,.99,p));q('.a2-left').style.transform=`translateX(${-103*t}%)`;q('.a2-right').style.transform=`translateX(${103*t}%)`;set('.a2-actor',smoothstep(.29,.45,p)*(1-smoothstep(.58,.78,p)));break;}
 case 'carmilla':{if(innerWidth>650&&!reduceMotion.matches){const i=Math.min(3,Math.floor(p*4));showCarmilla(el,i);}break;}
 case 'press':{el.querySelectorAll('.a2-sheet').forEach((n,i)=>{const t=smoothstep(i*.075,i*.075+.18,p);const positions=[[35,10],[4,12],[66,8],[21,40],[50,38],[3,52],[68,47],[36,22]];n.style.left=positions[i][0]+'%';n.style.top=positions[i][1]+'%';n.style.opacity=String(t*(1-smoothstep(.86,1,p)));n.style.transform=`translate(${(1-t)*(i%2?70:-70)}vw,${(1-t)*-15}vh) rotate(${(i%2?1:-1)*(8+i*2)}deg)`});break;}
 case 'marx':{const t=smoothstep(.52,.67,p);set('.a2-read',1-t);set('.a2-throw',t);set('.a2-reading',1-t);set('.a2-joke',t);break;}
 case 'film':{const t=smoothstep(.43,.75,p);q('.a2-film-castle').style.filter=`grayscale(${smoothstep(.05,.4,p)}) brightness(${1-.8*t})`;set('.a2-projector',t);set('.a2-grain',.19*smoothstep(.08,.32,p)*(1-.4*t));set('.a2-scratch',.23*smoothstep(.15,.32,p)*(1-.5*t));break;}
 } }
}
let a2Tick=false;addEventListener('scroll',()=>{if(!a2Tick){a2Tick=true;requestAnimationFrame(()=>{updateAct2();a2Tick=false})}},{passive:true});addEventListener('resize',updateAct2);updateAct2();

function showCarmilla(el,i){el.querySelectorAll('.carmilla-slide').forEach((f,j)=>{f.style.opacity=j===i?'1':'0';f.style.visibility=j===i?'visible':'hidden';});el.querySelector('.carmilla-count').textContent=(i+1)+' / 4';}
const carmilla=document.querySelector('.a2-carmilla');if(carmilla){for(const [sel,d] of [['.carmilla-prev',-1],['.carmilla-next',1]])carmilla.querySelector(sel).addEventListener('click',()=>{const current=parseInt(carmilla.querySelector('.carmilla-count').textContent)-1;const i=(current+d+4)%4;const pin=carmilla.querySelector('.a2-pin');scrollTo({top:scrollY+carmilla.getBoundingClientRect().top-(parseFloat(getComputedStyle(pin).top)||0)+(i+.4)/4*(carmilla.offsetHeight-pin.offsetHeight),behavior:'smooth'});});}

// v0.13: scroll-driven cinema, photographs, recording and film strip.
const a3Scenes=[...document.querySelectorAll('[data-a3]')];
function updateAct3(){
 if(reduceMotion.matches)return;
 for(const el of a3Scenes){const pin=el.querySelector('.a3-pin'),p=clamp(((parseFloat(getComputedStyle(pin).top)||0)-el.getBoundingClientRect().top)/Math.max(1,el.offsetHeight-pin.offsetHeight));const q=s=>el.querySelector(s),set=(s,v)=>{const n=q(s);if(n)n.style.opacity=String(v)};
 switch(el.dataset.a3){
 case 'screen':{const t=smoothstep(.04,.18,p),f=clamp((p-.16)/.76)*3;set('.a3-projection',t);set('.a3-grain',.11*t);el.querySelectorAll('.a3-projection figure').forEach((n,i)=>{n.style.opacity=String((i===0?1:smoothstep(i-.18,i+.08,f))*(i===2?1:1-smoothstep(i+.80,i+1.05,f)));});q('.a3-screen').style.transform=`scale(${1+.17*smoothstep(.75,1,p)})`;break;}
 case 'photos':{const t=smoothstep(.16,.27,p),freeze=smoothstep(.35,.47,p),fade=smoothstep(.48,.62,p);set('.a3-hide',t*(1-fade));set('.a3-pose',1-t);set('.a3-no-photo',t*(1-freeze));set('.a3-flash',Math.max(0,1-Math.abs(p-.35)/.035)*.85);q('.a3-hide').style.filter=`grayscale(${freeze})`;const pos=[[38,7,-8],[8,6,-13],[67,3,12],[22,40,9],[55,38,-10],[3,42,-7],[77,39,12]];el.querySelectorAll('.a3-print').forEach((n,i)=>{const a=smoothstep(.39+i*.06,.51+i*.06,p),b=pos[i];n.style.left=b[0]+'%';n.style.top=b[1]+'%';n.style.opacity=String(a*(1-smoothstep(.94,1,p)));n.style.transform=`translate(${(1-a)*(i%2?-75:75)}vw,${(1-a)*-25}vh) rotate(${b[2]*a}deg) scale(${i===0?1.12-.12*a:1})`;});break;}
 case 'record':{const t=smoothstep(.19,.62,p);set('.a3-recorder',t);set('.a3-rec-dot',smoothstep(.65,.8,p)*(.75+.25*Math.sin(p*90)));break;}
 case 'strip':{const n=q('.a3-strip'),w=q('.a3-strip-window');n.style.transform=`translateX(${-Math.max(0,n.scrollWidth-w.clientWidth)*smoothstep(.04,.96,p)}px)`;break;}
 } }
}
let a3Tick=false;addEventListener('scroll',()=>{if(!a3Tick){a3Tick=true;requestAnimationFrame(()=>{updateAct3();a3Tick=false;});}},{passive:true});addEventListener('resize',updateAct3);reduceMotion.addEventListener?.('change',updateAct3);updateAct3();

// Act IV — cinematic film-to-digital transition, then synchronized screen and reactions.
(()=>{const transition=document.querySelector('.a4-transition');if(transition&&!reduceMotion.matches&&'IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){transition.classList.add('is-live');observer.disconnect()}},{threshold:.32});observer.observe(transition)}})();
(()=>{const root=document.querySelector('.a4-reactions');if(!root)return;const pin=root.querySelector('.a4-sticky'),steps=[...root.querySelectorAll('.a4-step')],frames=[...root.querySelectorAll('.a4-frame')],poses=[...root.querySelectorAll('.a4-pose')],buttons=[...root.querySelectorAll('[data-a4-pick]')],subtitle=root.querySelector('.a4-subtitle');let active=-1,queued=false;function select(i){if(i===active)return;active=i;frames.forEach((f,j)=>f.classList.toggle('active',j===i));poses.forEach((f,j)=>f.classList.toggle('active',j===i));buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));subtitle.textContent=steps[i].textContent;pin.classList.remove('glitch');void pin.offsetWidth;pin.classList.add('glitch')}function tick(){queued=false;const y=innerHeight*.45;let i=0;steps.forEach((s,j)=>{if(s.getBoundingClientRect().top<=y)i=j});select(i)}function request(){if(!queued){queued=true;requestAnimationFrame(tick)}}buttons.forEach((b,i)=>b.addEventListener('click',()=>{steps[i].scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});select(i)}));addEventListener('scroll',request,{passive:true});addEventListener('resize',request);select(0);request();const grid=document.querySelector('.a4-mag-grid');if(grid&&'IntersectionObserver'in window){grid.classList.add('animated');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){[...grid.children].forEach((el,i)=>setTimeout(()=>el.classList.add('visible'),i*180));observer.disconnect()}}),{threshold:.15});observer.observe(grid)}})();

// v0.15 — scroll-driven gallery, two rose poses and cinematic closing.
(()=>{
 const ep=document.querySelector('#epilogue');if(!ep)return;
 const gallery=ep.querySelector('.ep-gallery-scroll'),gp=gallery.querySelector('.ep-gallery-pin'),win=gallery.querySelector('.ep-gallery-window'),wall=gallery.querySelector('.ep-wall'),label=gallery.querySelector('.ep-gallery-label'),steps=[...gallery.querySelectorAll('.ep-gallery-step')];
 const rose=ep.querySelector('.ep-rose-scroll'),smile=rose.querySelector('.ep-smile'),last=rose.querySelector('.ep-rose-text .voice:last-child'),end=ep.querySelector('.ep-end-scroll'),pin=end.querySelector('.ep-end-pin'),credits=end.querySelector('.ep-credits');
 const centers=[311,640,970,1298,1626].map(x=>x/1920);let queued=false,active=-1;
 function progressOf(el,sticky){return clamp(((parseFloat(getComputedStyle(sticky).top)||0)-el.getBoundingClientRect().top)/Math.max(1,el.offsetHeight-sticky.offsetHeight));}
 function render(){queued=false;if(reduceMotion.matches){credits.classList.add('is-ready');return;}
  for(const shot of ep.querySelectorAll('.ep-wide')){const r=shot.getBoundingClientRect();shot.style.setProperty('--ep-zoom',1+.045*clamp((innerHeight-r.top)/(innerHeight+r.height)));}
  const p=progressOf(gallery,gp),q=p*4,i=Math.min(4,Math.round(q)),j=Math.min(3,Math.floor(q)),t=smoothstep(.35,.65,q-j),center=centers[j]*(1-t)+centers[j+1]*t;
  // Keep the selected frame centered, including the first and last portraits.
  const view=win.clientWidth,h=win.clientHeight,ratio=wall.naturalWidth/wall.naturalHeight||2.5;
  const width=Math.max(view*3.15,h*ratio*1.35),height=width/ratio;
  wall.style.width=width+'px';wall.style.height=height+'px';
  wall.style.transform=`translate(${view/2-center*width}px,${h/2-height*.465}px)`;
  if(i!==active){active=i;label.querySelector('span').textContent=steps[i].querySelector('span').textContent;label.querySelector('p').textContent=steps[i].querySelector('p').textContent;}
  rose.classList.toggle('ep-show-smile',(innerHeight-last.getBoundingClientRect().top)/innerHeight > .35);
  const f=progressOf(end,pin),a=smoothstep(0,.22,f)*(1-smoothstep(.55,.84,f)),c=smoothstep(.73,.96,f);pin.style.setProperty('--end-art',a);pin.style.setProperty('--end-scale',1+.065*f);pin.style.setProperty('--end-shade',smoothstep(.38,.75,f));pin.style.setProperty('--end-credits',c);pin.style.setProperty('--end-offset',`${(1-c)*15}px`);credits.classList.toggle('is-ready',c>.75);credits.querySelector('a').tabIndex=c>.75?0:-1;
  end.querySelectorAll('.ep-petals img').forEach((im,k)=>{const u=clamp((f-k*.025)/.50);im.style.opacity=String(smoothstep(0,.12,u)*(1-smoothstep(.7,1,u))*.7);im.style.transform=`translate(${Math.sin(k*2+u*5)*45}px,${u*innerHeight*1.22}px) rotate(${u*190+k*35}deg)`;});
 }
 function request(){if(!queued){queued=true;requestAnimationFrame(render)}}addEventListener('scroll',request,{passive:true});addEventListener('resize',request);wall.addEventListener('load',request);reduceMotion.addEventListener?.('change',request);request();
})();

// Optional originals: retain local artwork when a third-party host is unavailable.
document.querySelectorAll('img[data-optional-preview]').forEach(img=>{
 const probe=new Image();
 probe.onload=()=>{if(probe.naturalWidth>120){img.src=probe.src;img.alt=img.dataset.previewAlt;img.parentElement.querySelector('.preview-note')?.remove();}};
 probe.src=img.dataset.optionalPreview;
});
