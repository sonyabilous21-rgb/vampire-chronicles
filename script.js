const menu=document.querySelector('#menu'),nav=document.querySelector('#chapters'),era=document.querySelector('#era'),progress=document.querySelector('#progress');
const chapters=[...document.querySelectorAll('.chapter')];
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}
menu.addEventListener('click',()=>{let open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();menu.focus()}});
document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))closeMenu()});
function update(){const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?Math.min(100,Math.max(0,scrollY/max*100)):0)+'%';let active=null;for(const c of chapters){if(c.getBoundingClientRect().top<=innerHeight*.42)active=c;else break;}document.body.dataset.theme=active?active.id:'cover';era.textContent=active?active.dataset.era:'Вне времени';for(const a of nav.querySelectorAll('[data-section]')){const on=active&&a.dataset.section===active.id;a.classList.toggle('active',!!on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}}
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

// v0.5: scroll-driven portrait changes and fade through darkness.
const storySteps=[...document.querySelectorAll('.story-step')], poses=[...document.querySelectorAll('.pose')], passage=document.querySelector('.time-passage');
let activePose='skepticism';
function updatePrologue(){
 const line=innerHeight*(innerWidth<=600?.69:.52);let key='skepticism';
 for(const step of storySteps){if(step.getBoundingClientRect().top<=line)key=step.dataset.pose;else break;}
 if(key!==activePose){poses.forEach(img=>img.classList.toggle('is-active',img.dataset.image===key));activePose=key;}
 if(passage){const r=passage.getBoundingClientRect();const t=Math.max(0,Math.min(1,(innerHeight*.75-r.top)/(innerHeight*.9)));passage.style.setProperty('--cemetery-alpha',reduceMotion.matches?1:Math.max(0,(t-.25)/.75));}
}
let proTick=false;addEventListener('scroll',()=>{if(!proTick){proTick=true;requestAnimationFrame(()=>{updatePrologue();proTick=false;});}},{passive:true});addEventListener('resize',updatePrologue);updatePrologue();
