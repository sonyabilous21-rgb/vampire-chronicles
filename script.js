const menu=document.querySelector('#menu'),nav=document.querySelector('#chapters'),era=document.querySelector('#era'),progress=document.querySelector('#progress');
const chapters=[...document.querySelectorAll('.chapter')];
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}
menu.addEventListener('click',()=>{let open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();menu.focus()}});
document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))closeMenu()});
function update(){const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?Math.min(100,Math.max(0,scrollY/max*100)):0)+'%';let active=null;for(const c of chapters){if(c.getBoundingClientRect().top<=innerHeight*.42)active=c;else break;}document.body.dataset.theme=active?active.id:'cover';era.textContent=active?active.dataset.era:'Вне времени';for(const a of nav.querySelectorAll('[data-section]')){const on=active&&a.dataset.section===active.id;a.classList.toggle('active',!!on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}}
let ticking=false;addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(()=>{update();ticking=false});ticking=true}},{passive:true});addEventListener('resize',update);update();
