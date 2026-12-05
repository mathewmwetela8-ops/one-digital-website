{
const d=document,root=d.documentElement;
/* intro logo reveal: once per visit */
const intro=d.querySelector('.intro');
if(intro){
  let seen=false;try{seen=sessionStorage.getItem('od-intro')==='1'}catch(e){}
  if(seen||location.hash){intro.remove()}else{
    d.body.classList.add('intro-on');
    const v=intro.querySelector('video');
    const done=()=>{if(!intro.isConnected)return;intro.classList.add('out');d.body.classList.remove('intro-on');try{sessionStorage.setItem('od-intro','1')}catch(e){}setTimeout(()=>intro.remove(),500)};
    v.addEventListener('ended',done);v.addEventListener('error',done);
    const p=v.play();if(p&&p.catch)p.catch(()=>setTimeout(done,900));
    intro.addEventListener('click',done);setTimeout(done,3000);
  }
}
/* nav */
const nav=d.querySelector('.nav'),menu=d.querySelector('.menu');
menu&&menu.addEventListener('click',()=>{const o=nav.classList.toggle('open');menu.setAttribute('aria-expanded',o)});
/* scroll progress + sticky cta */
const bar=d.querySelector('.progress'),stick=d.querySelector('.sticky');
const onScroll=()=>{const h=root.scrollHeight-innerHeight;bar&&bar.style.setProperty('--p',h>0?scrollY/h:0);
  if(stick){const nearEnd=scrollY>h-500;stick.classList.toggle('show',scrollY>500&&!nearEnd)}};
addEventListener('scroll',onScroll,{passive:true});onScroll();
/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
d.querySelectorAll('.rv').forEach(el=>io.observe(el));
/* magnetic glossy buttons and pods */
const fine=matchMedia('(pointer:fine)').matches;
if(fine){
  d.querySelectorAll('.btn,.pod .ball').forEach(b=>{
    const host=b.classList.contains('ball')?b.closest('.pod'):b;
    host.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*12+'px');b.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*12+'px')});
    host.addEventListener('pointerleave',()=>{b.style.removeProperty('--mx');b.style.removeProperty('--my')});
  });
  d.querySelectorAll('.pcard,.member').forEach(c=>{
    c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--rx',((e.clientX-r.left)/r.width-.5)*6+'deg');c.style.setProperty('--ry',(.5-(e.clientY-r.top)/r.height)*6+'deg')});
    c.addEventListener('pointerleave',()=>{c.style.removeProperty('--rx');c.style.removeProperty('--ry')});
  });
}
/* presenter videos: tap to play with sound, one at a time */
const vids=[...d.querySelectorAll('.phone video')];
d.querySelectorAll('.phone .play').forEach(btn=>btn.addEventListener('click',()=>{
  const ph=btn.closest('.phone'),v=ph.querySelector('video');
  vids.forEach(o=>{if(o!==v)o.pause()});
  v.muted=false;v.controls=true;ph.classList.add('playing');
  const p=v.play();if(p&&p.catch)p.catch(()=>{});
}));
/* demo clips: play only when visible */
const dio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){const p=v.play();if(p&&p.catch)p.catch(()=>{})}else v.pause()}),{threshold:.3});
d.querySelectorAll('video[data-auto]').forEach(v=>{v.muted=true;dio.observe(v)});
/* toast + copy */
const toast=d.createElement('div');toast.className='toast';toast.setAttribute('role','status');d.body.appendChild(toast);
const say=t=>{toast.textContent=t;toast.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove('on'),1800)};
d.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(b.dataset.copy);say('Copied '+b.dataset.copy)}catch(e){say(b.dataset.copy)}
}));
/* gallery filters + lightbox */
const tiles=[...d.querySelectorAll('.tile')];
d.querySelectorAll('.filters button').forEach(f=>f.addEventListener('click',()=>{
  d.querySelectorAll('.filters button').forEach(o=>o.setAttribute('aria-pressed',o===f));
  tiles.forEach(t=>t.hidden=!(f.dataset.f==='all'||t.dataset.k===f.dataset.f));
}));
const lb=d.querySelector('.lb');
if(lb){
  const st=lb.querySelector('.stage'),cap=lb.querySelector('.cap');let i=0;
  const vis=()=>tiles.filter(t=>!t.hidden);
  const show=k=>{const list=vis();i=(k+list.length)%list.length;const t=list[i];st.replaceChildren();
    if(t.dataset.v){const v=d.createElement('video');v.src=t.dataset.v;v.controls=true;v.playsInline=true;v.poster=t.querySelector('img').src;st.appendChild(v);const p=v.play();if(p&&p.catch)p.catch(()=>{})}
    else{const im=d.createElement('img');im.src=t.querySelector('img').src;im.alt=t.querySelector('img').alt;st.appendChild(im)}
    cap.textContent=t.dataset.c||'';};
  tiles.forEach(t=>t.addEventListener('click',()=>{show(vis().indexOf(t));lb.classList.add('open');lb.querySelector('.x').focus()}));
  const close=()=>{lb.classList.remove('open');st.replaceChildren()};
  lb.querySelector('.x').addEventListener('click',close);
  lb.querySelector('.pv').addEventListener('click',()=>show(i-1));
  lb.querySelector('.nx').addEventListener('click',()=>show(i+1));
  lb.addEventListener('click',e=>{if(e.target===lb)close()});
  d.addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)});
}
/* ads strip arrows */
d.querySelectorAll('[data-strip]').forEach(b=>b.addEventListener('click',()=>{const s=d.querySelector('.strip');s.scrollBy({left:(b.dataset.strip==='n'?1:-1)*s.clientWidth*.8,behavior:'smooth'})}));
/* contact message builder */
const form=d.querySelector('.form');
if(form){
  const out=form.querySelector('.send'),picks=[...form.querySelectorAll('.pick button')];
  const build=()=>{const n=form.querySelector('#nm').value.trim(),b=form.querySelector('#bz').value.trim();
    const w=picks.filter(p=>p.getAttribute('aria-pressed')==='true').map(p=>p.textContent);
    let t='Hi ONE DIGITAL'+(n?', this is '+n:'')+(b?' from '+b:'')+'. ';
    t+=w.length?'I am interested in: '+w.join(', ')+'. ':'';t+='Please send me my free growth plan.';
    out.href='https://wa.me/260779017002?text='+encodeURIComponent(t);};
  picks.forEach(p=>p.addEventListener('click',()=>{p.setAttribute('aria-pressed',p.getAttribute('aria-pressed')!=='true');build()}));
  form.addEventListener('input',build);form.addEventListener('submit',e=>e.preventDefault());build();
}
const y=d.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
}
{
const d=document;
/* offline simulator */
const sim=d.getElementById('sim');
if(sim){
  const net=sim.querySelector('.net'),st=sim.querySelector('.st'),stt=sim.querySelector('.stt'),ul=sim.querySelector('ul'),lbl=net.querySelector('.lbl');
  const items=[['Bread x2','K 36'],['Cooking oil 2L','K 95'],['Airtime','K 20'],['Sugar 2kg','K 52'],['Soap','K 18'],['Mealie meal','K 185']];let k=0;
  const sync=()=>{ul.querySelectorAll('span.wait').forEach((s,i)=>setTimeout(()=>{s.textContent='Synced ✓';s.className='ok'},250*(i+1)))};
  net.addEventListener('click',()=>{const on=net.getAttribute('aria-pressed')!=='true';net.setAttribute('aria-pressed',on);lbl.textContent=on?'Online':'Offline';
    st.classList.toggle('on',on);stt.textContent=on?'Back online. Everything is updating.':'No network. Sales are saved on your phone.';if(on)sync()});
  sim.querySelector('[data-sale]').addEventListener('click',()=>{const e=ul.querySelector('.empty');if(e)e.remove();
    const [n,p]=items[k++%items.length];const li=d.createElement('li');const on=net.getAttribute('aria-pressed')==='true';
    li.innerHTML='<b></b><span></span>';li.querySelector('b').textContent=n+' · '+p;const sp=li.querySelector('span');
    if(on){sp.textContent='Synced ✓';sp.className='ok'}else{sp.textContent='Saved offline';sp.className='wait'}
    ul.prepend(li);while(ul.children.length>4)ul.lastElementChild.remove()});
}
/* faq search */
const fs=d.querySelector('.faqsearch');
if(fs){
  const qs=[...d.querySelectorAll('details.q')],gs=[...d.querySelectorAll('.faqgrp')],nm=d.querySelector('.nomatch');
  fs.addEventListener('input',()=>{const t=fs.value.trim().toLowerCase();let any=false;
    qs.forEach(q=>{const m=!t||q.textContent.toLowerCase().includes(t);q.hidden=!m;if(t&&m)q.open=true;if(!t)q.open=false;any=any||m});
    gs.forEach(g=>g.hidden=!g.querySelector('details.q:not([hidden])'));nm.style.display=any?'none':'block'});
  if(location.hash){const g=d.getElementById(location.hash.slice(1));const f=g&&g.querySelector('details');if(f)f.open=true}
}
}
