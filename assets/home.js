/* Home page motion, based on the portfolio */

/* ---- Intro: boot sequence ---- */
(function(){
  const L=document.getElementById('loader'),term=document.getElementById('term'),pct=document.getElementById('pct');
  if(document.documentElement.classList.contains('skip-intro')){L.classList.add('gone');document.body.classList.add('ready');return}
  const lines=[
    ['<span class="p">$</span> boot arcturus.club',''],
    ['  ↳ growing thalir ............ ','ok'],
    ['  ↳ starting worker_buddy ..... ','ok'],
    ['  ↳ mounting segro_bus ........ ','ok'],
    ['  ↳ waking members ×37 ........ ','ok'],
    ['<span class="p">$</span> launch',''],
  ];
  let done=false,timers=[];
  const T=(f,ms)=>timers.push(setTimeout(f,ms));
  function finish(){
    if(done)return;done=true;timers.forEach(clearTimeout);
    pct.textContent='100%';
    L.classList.add('out');
    setTimeout(()=>{L.classList.add('open');document.body.classList.add('ready')},480);
    setTimeout(()=>L.classList.add('gone'),1600);
  }
  L.addEventListener('click',finish);
  addEventListener('keydown',finish,{once:true});
  let html='',t=700;
  lines.forEach(([txt,ok],i)=>{
    T(()=>{html+=txt+(ok?'<span class="ok">['+ok+']</span>':'')+'\n';term.innerHTML=html.replace(/\n/g,'<br>')+'<span class="cur"></span>'},t);
    t+=i===0?380:260;
  });
  const total=t+250,t0=performance.now();
  (function tick(now){if(done)return;const p=Math.max(0,Math.min(1,(now-t0)/total));
    pct.textContent=String(Math.floor(p*p*(3-2*p)*100)).padStart(3,'0')+'%';
    if(p<1)requestAnimationFrame(tick)})(t0);
  T(finish,total);
})();

/* ---- Bus seats art ---- */
(function(){
  const s=document.getElementById('seats');
  for(let i=0;i<50;i++){const e=document.createElement('i');if(Math.random()>.6)e.className='on';s.appendChild(e)}
  if(!reducedMotion)setInterval(()=>{if(!motionPaused())s.children[Math.random()*50|0].classList.toggle('on')},400);
})();

/* ---- Reveal and counters ---- */
const io=new IntersectionObserver(es=>{es.forEach(e=>{
  if(!e.isIntersecting)return;
  const el=e.target;el.classList.add('in');io.unobserve(el);
  if(reducedMotion||motionPaused())return;
  el.querySelectorAll('.count').forEach(cnt=>{const to=+cnt.dataset.to,t0=performance.now();
    (function f(t){const p=Math.max(0,Math.min((t-t0)/1600,1));cnt.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)});
})},{threshold:.15});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* ---- 3D tilt on project cards and the logo ---- */
if(!reducedMotion&&matchMedia('(hover:hover)').matches){
  const tilt=(area,el,deg,lift)=>{
    area.addEventListener('mousemove',e=>{
      if(motionPaused())return;
      const r=area.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      el.style.transform=`perspective(1000px) rotateY(${x*deg}deg) rotateX(${-y*deg}deg) translateY(${lift}px)`;
    });
    area.addEventListener('mouseleave',()=>{el.style.transform=''});
  };
  document.querySelectorAll('.tilt').forEach(card=>tilt(card,card,14,-6));
  tilt(document.querySelector('.portrait'),document.querySelector('.hero .logo-wrap'),8,0);
}
