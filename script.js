(()=>{
const d=document,rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// boot intro
const boot=d.querySelector('.boot');
if(boot&&!rm&&!sessionStorage.getItem('mm-boot')){
  sessionStorage.setItem('mm-boot','1');boot.hidden=false;
  const done=()=>{boot.classList.add('out');setTimeout(()=>boot.remove(),500);removeEventListener('keydown',done)};
  boot.addEventListener('click',done);addEventListener('keydown',done);setTimeout(done,2300);
}else if(boot){boot.remove()}
// scroll meter
const root=d.documentElement;let tick=false;
const onS=()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{const h=root.scrollHeight-innerHeight;root.style.setProperty('--sp',h>0?Math.min(1,scrollY/h):0);tick=false;cure()})};
addEventListener('scroll',onS,{passive:true});
// mobile menu
const bg=d.querySelector('.burger'),menu=d.querySelector('.menu');
if(bg){bg.addEventListener('click',()=>{const o=bg.getAttribute('aria-expanded')==='true';bg.setAttribute('aria-expanded',!o);menu.classList.toggle('open',!o);d.body.style.overflow=o?'':'hidden'});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){bg.click();bg.focus()}})}
// dropdown
d.querySelectorAll('.dd').forEach(dd=>{
  const btn=dd.querySelector('.dd-btn');const hov=matchMedia('(hover:hover) and (min-width:1021px)');
  const set=o=>{if(o)dd.setAttribute('data-open','');else dd.removeAttribute('data-open');btn.setAttribute('aria-expanded',o)};
  btn.addEventListener('click',e=>{e.stopPropagation();set(!dd.hasAttribute('data-open'))});
  dd.addEventListener('mouseenter',()=>{if(hov.matches)set(true)});
  dd.addEventListener('mouseleave',()=>{if(hov.matches)set(false)});
  dd.addEventListener('focusin',()=>{if(hov.matches)set(true)});
  dd.addEventListener('focusout',e=>{if(!dd.contains(e.relatedTarget))set(false)});
  dd.addEventListener('keydown',e=>{if(e.key==='Escape'&&dd.hasAttribute('data-open')){set(false);btn.focus();e.stopPropagation()}});
  d.addEventListener('click',e=>{if(!dd.contains(e.target))set(false)});
});
// reveal
const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{threshold:.12,rootMargin:'0px 0px -40px 0px'});
d.querySelectorAll('[data-r]').forEach(el=>rm?el.classList.add('in'):io.observe(el));
// odometers
const odo=el=>{const v=el.dataset.v;el.textContent='';[...v].forEach(ch=>{if(/\d/.test(ch)){const c=d.createElement('span');c.className='col';for(let i=0;i<=9;i++){const s=d.createElement('span');s.textContent=i;c.appendChild(s)}el.appendChild(c);const go=()=>c.style.transform='translateY(-'+ch+'em)';rm?go():el._go=(el._go||[]).concat(go)}else{const s=d.createElement('span');s.textContent=ch;el.appendChild(s)}})};
const oio=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){(en.target._go||[]).forEach((f,i)=>setTimeout(f,i*120));oio.unobserve(en.target)}}),{threshold:.4});
d.querySelectorAll('.odo').forEach(el=>{odo(el);if(!rm)oio.observe(el)});
// process: steps light & cure meter
const steps=d.querySelector('.steps');
const sio=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('on');sio.unobserve(en.target)}}),{threshold:.5});
d.querySelectorAll('.step').forEach(s=>rm?s.classList.add('on'):sio.observe(s));
function cure(){if(!steps)return;const r=steps.getBoundingClientRect();const p=Math.max(0,Math.min(1,(innerHeight*.6-r.top)/r.height));steps.style.setProperty('--cp',rm?1:p)}
cure();onS();
// form-prop carousel
d.querySelectorAll('.car').forEach(car=>{
  const sl=[...car.querySelectorAll('.sl')],cap=car.parentElement.querySelector('[aria-live]'),wrap=car.closest('.formprop');let i=0,t,paused=false;
  const show=n=>{const nx=(n+sl.length)%sl.length;if(nx===i)return;const img=sl[nx].querySelector('img');img.loading='eager';
    sl.forEach(s=>s.classList.remove('in'));sl[nx].classList.add('in');
    if(!rm){car.classList.remove('wiping');void car.offsetWidth;car.classList.add('wiping')}
    const prev=i;i=nx;setTimeout(()=>{sl[prev].classList.remove('on');sl[i].classList.remove('in');sl[i].classList.add('on')},rm?0:900);
    sl.forEach((s,k)=>s.setAttribute('aria-hidden',k!==nx));if(cap)cap.textContent=sl[nx].dataset.cap};
  wrap.querySelector('.prev').addEventListener('click',()=>show(i-1));
  wrap.querySelector('.next').addEventListener('click',()=>show(i+1));
  // preload next
  const run=()=>{clearInterval(t);if(!rm)t=setInterval(()=>{if(!paused&&!d.hidden)show(i+1)},5200)};
  wrap.addEventListener('mouseenter',()=>paused=true);wrap.addEventListener('mouseleave',()=>paused=false);
  wrap.addEventListener('focusin',()=>paused=true);wrap.addEventListener('focusout',()=>paused=false);
  run();
});
// gallery tabs + lightbox
const tabs=[...d.querySelectorAll('.tab')],items=[...d.querySelectorAll('.grid button')];
tabs.forEach((tb,k)=>{tb.addEventListener('click',()=>sel(k));tb.addEventListener('keydown',e=>{let n=null;if(e.key==='ArrowRight')n=(k+1)%tabs.length;if(e.key==='ArrowLeft')n=(k-1+tabs.length)%tabs.length;if(n!==null){e.preventDefault();sel(n);tabs[n].focus()}})});
function sel(k){tabs.forEach((t,j)=>{t.setAttribute('aria-selected',j===k);t.tabIndex=j===k?0:-1});const c=tabs[k].dataset.c;items.forEach(b=>{b.hidden=!(c==='all'||b.dataset.c.split(' ').includes(c));if(!b.hidden)b.querySelector('img').loading='eager'})}
const lb=d.querySelector('.lb');
if(lb&&items.length){const li=lb.querySelector('img'),lp=lb.querySelector('p');let cur=0,last;
  const vis=()=>items.filter(b=>!b.hidden);
  const open=b=>{last=d.activeElement;const v=vis();cur=v.indexOf(b);draw();lb.hidden=false;d.body.style.overflow='hidden';lb.querySelector('.x').focus()};
  const draw=()=>{const b=vis()[cur];li.src=b.dataset.full;li.alt=b.querySelector('img').alt;if(lp)lp.textContent=b.querySelector('img').alt};
  const close=()=>{lb.hidden=true;d.body.style.overflow='';last&&last.focus()};
  const step=n=>{const v=vis();cur=(cur+n+v.length)%v.length;draw()};
  items.forEach(b=>b.addEventListener('click',()=>open(b)));
  lb.querySelector('.x').onclick=close;lb.querySelector('.pv').onclick=()=>step(-1);lb.querySelector('.nx').onclick=()=>step(1);
  lb.addEventListener('click',e=>{if(e.target===lb)close()});
  lb.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);
    if(e.key==='Tab'){const f=[...lb.querySelectorAll('button')];const a=f.indexOf(d.activeElement);e.preventDefault();f[(a+(e.shiftKey?-1:1)+f.length)%f.length].focus()}});
  let sx=null;lb.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});lb.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)step(dx<0?1:-1);sx=null});
}
// mix calculator
const mc=d.getElementById('mix');
if(mc){const f=k=>parseFloat(mc.querySelector('[name='+k+']').value)||0;
  const calc=()=>{const sf=f('len')*f('wid');const cy=sf*(f('thk')/12)/27;mc.querySelector('.sf').textContent=sf?Math.round(sf).toLocaleString():'0';mc.querySelector('.cy').textContent=cy?cy.toFixed(2):'0.00';return{sf,cy}};
  mc.addEventListener('input',calc);calc();
  mc.querySelector('.addto').addEventListener('click',()=>{const {sf,cy}=calc();const sz=d.querySelector('#ticket [name=size]');if(sz){sz.value=Math.round(sf)+' sq ft at '+f('thk')+' in (about '+cy.toFixed(2)+' cu yd)';sz.focus()}});
}
// job ticket
const tk=d.getElementById('ticket');
if(tk){tk.addEventListener('submit',e=>{e.preventDefault();const g=n=>(tk.querySelector('[name='+n+']').value||'').trim();
  const body='Project: '+g('proj')+'\nProperty: '+g('prop')+'\nApprox. size: '+(g('size')||'-')+'\nTiming: '+g('when')+'\nLocation: '+(g('city')||'-')+'\nName: '+(g('nm')||'-')+'\nPhone: '+(g('ph')||'-')+'\n\nDetails:\n'+(g('det')||'-');
  location.href='mailto:'+tk.dataset.to+'?subject='+encodeURIComponent('Estimate request: '+g('proj'))+'&body='+encodeURIComponent(body)})}
// pre-select project from query
const q=new URLSearchParams(location.search).get('job');if(q&&tk){const s=tk.querySelector('[name=proj]');[...s.options].forEach(o=>{if(o.value.toLowerCase().startsWith(q))s.value=o.value})}
// tilt (hover devices)
if(matchMedia('(hover:hover)').matches&&!rm){d.querySelectorAll('[data-tilt]').forEach(c=>{c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(900px) rotateY('+x*6+'deg) rotateX('+(-y*6)+'deg) translateY(-4px)'});c.addEventListener('mouseleave',()=>c.style.transform='')})}
// open badge (open 24/7)
d.querySelectorAll('[data-open-badge]').forEach(b=>b.textContent='Open now');
})();
