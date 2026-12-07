/* Portfolio Maru Garcia */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

(()=>{
const html=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile=()=>matchMedia('(max-width: 767px)').matches;
const hasGsap=true;
gsap.registerPlugin(ScrollTrigger);

if(html.classList.contains('booting')&&(reduce||!hasGsap||!document.getElementById('signal')))html.classList.remove('booting');

/* ruido */
const grain=(()=>{
  const c=document.createElement('canvas');
  c.id='grain';c.setAttribute('aria-hidden','true');
  document.body.appendChild(c);
  html.classList.add('has-grain');
  const g=c.getContext('2d');
  const T=192, tiles=[];
  for(let k=0;k<6;k++){
    const t=document.createElement('canvas');t.width=t.height=T;
    const tc=t.getContext('2d'), img=tc.createImageData(T,T), d=img.data;
    const blobs=Array.from({length:5},()=>[Math.random()*T,Math.random()*T,18+Math.random()*60]);
    for(let y=0;y<T;y++){
      const drop=Math.random()<.006?.15+Math.random()*.25:0;
      for(let x=0;x<T;x++){
        let m=.45;
        for(const [bx,by,br] of blobs){
          const dx=Math.min(Math.abs(x-bx),T-Math.abs(x-bx)), dy=Math.min(Math.abs(y-by),T-Math.abs(y-by));
          m+=.25*Math.exp(-(dx*dx+dy*dy)/(br*br));
        }
        const i=(y*T+x)*4, light=Math.random()>.45;
        const a=Math.pow(Math.random(),2.6)*m+(drop&&Math.random()<.75?drop:0);
        d[i]=light?211:6; d[i+1]=light?206:8; d[i+2]=light?195:12; d[i+3]=Math.min(255,a*130);
      }
    }
    tc.putImageData(img,0,0);
    tiles.push(g.createPattern(t,'repeat'));
  }
  const S={base:.12,hover:0,signal:0,burstUntil:0};
  let w=0,h=0,last=0;
  const pick=()=>tiles[(Math.random()*tiles.length)|0];
  function draw(now){
    const burst=now<S.burstUntil;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
    g.setTransform(1,0,0,1,(Math.random()*T)|0,(Math.random()*T)|0);
    g.fillStyle=pick();g.fillRect(-T,-T,w+T*2,h+T*2);
    g.setTransform(1,0,0,1,0,0);
    if(burst||S.signal>.05){
      const n=burst?4:2;
      for(let k=0;k<n;k++){
        g.save();
        g.translate((Math.random()-.5)*w*.3,Math.random()*h);
        g.scale(1+Math.random()*4,1);
        g.globalAlpha=.35+Math.random()*.35;g.fillStyle=pick();
        g.fillRect(-w,0,w*3,1+Math.random()*h*(burst?.06:.02));
        g.restore();
      }
    }
    c.style.opacity=Math.min(1,S.base+S.hover*.06+S.signal*.15+(burst?.12:0)).toFixed(3);
    c.style.filter=burst?`contrast(${(1.2+Math.random()*.4).toFixed(2)})`:'';
  }
  function resize(){
    const s=isMobile()?2:1.5;
    w=c.width=Math.ceil(innerWidth/s);h=c.height=Math.ceil(innerHeight/s);
    draw(performance.now());
  }
  function loop(now){
    const busy=now<S.burstUntil||S.hover>.02||S.signal>.02;
    if(now-last>(busy?33:83)){last=now;draw(now)}
    requestAnimationFrame(loop);
  }
  resize();addEventListener('resize',resize);
  if(!reduce)requestAnimationFrame(loop);
  return{
    set(k,v){S[k]=v},
    burst(ms){if(!reduce)S.burstUntil=Math.max(S.burstUntil,performance.now()+ms)}
  };
})();

/* scroll suave */
let lenis=null;
if(!reduce){
  lenis=new Lenis({lerp:.09});
  if(hasGsap){
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000));
    gsap.ticker.lagSmoothing(0);
  }else{(function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(performance.now())}
}
const headerH=()=>document.querySelector('.header').offsetHeight;
let navScroll=false; // scroll iniciado por un link del menú (no dispara el paso automático de la señal)
document.querySelectorAll('a[href*="#"]').forEach(a=>{
  const url=new URL(a.href,location.href);
  if(!url.hash||url.pathname!==location.pathname)return;
  const id=url.hash, target=id==='#top'?document.body:document.querySelector(id);
  if(!target)return;
  a.addEventListener('click',e=>{
    e.preventDefault();
    const off=id==='#top'?0:-headerH();
    if(lenis){navScroll=true;lenis.scrollTo(id==='#top'?0:target,{offset:off,duration:1.6,onComplete:()=>{navScroll=false}})}
    else window.scrollTo({top:id==='#top'?0:target.getBoundingClientRect().top+scrollY+off,behavior:reduce?'auto':'smooth'});
  });
});

/* ojo */
const eye=document.getElementById('eye');
if(!eye)return;
const pupil=document.getElementById('pupil'), tab=document.getElementById('click');
function look(x,y){
  const r=eye.getBoundingClientRect(), dx=x-(r.left+r.width/2), dy=y-(r.top+r.height/2), d=Math.hypot(dx,dy)||1;
  const k=Math.min(1,d/250)*12;
  pupil.style.transform=`translate(${(dx/d*k).toFixed(1)}px,${(dy/d*k).toFixed(1)}px)`;
}
addEventListener('pointermove',e=>look(e.clientX,e.clientY),{passive:true});
addEventListener('touchmove',e=>{const t=e.touches[0];if(t)look(t.clientX,t.clientY)},{passive:true});

const themes=['dark','bone','ink','petrol','oxide'];
let ti=0, tuneT, tabT;
try{const s=+localStorage.getItem('maru-theme');if(themes[s])ti=s}catch(e){}
const setTheme=()=>{html.classList.remove(...themes);html.classList.add(themes[ti])};
setTheme();
eye.addEventListener('click',()=>{
  ti=(ti+1)%themes.length;
  try{localStorage.setItem('maru-theme',ti)}catch(e){}
  if(!reduce){
    html.classList.remove('tuning');void html.offsetWidth;html.classList.add('tuning');
    clearTimeout(tuneT);tuneT=setTimeout(()=>html.classList.remove('tuning'),300);
    grain.burst(320);
  }
  setTheme();
  tab.textContent='ch 0'+(ti+1);tab.classList.add('show');
  clearTimeout(tabT);tabT=setTimeout(()=>{tab.classList.remove('show');setTimeout(()=>tab.textContent='change!',300)},1200);
});
if(matchMedia('(hover: none)').matches){setTimeout(()=>tab.classList.add('show'),900);setTimeout(()=>tab.classList.remove('show'),3400)}

/* copiar mail */
const mail=document.getElementById('email'), copied=document.getElementById('copied');
const copyText=t=>{
  if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t);
  return new Promise((ok,fail)=>{
    const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');
    ta.style.cssText='position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.appendChild(ta);ta.select();
    let r=false;try{r=document.execCommand('copy')}catch(e){}
    ta.remove();r?ok():fail();
  });
};
if(mail&&copied)mail.addEventListener('click',e=>{
  e.preventDefault();
  copyText(mail.textContent.trim()).then(()=>{
    copied.textContent='Mail copiado';copied.classList.add('show');
    grain.burst(160);
    clearTimeout(copied.t);copied.t=setTimeout(()=>copied.classList.remove('show'),1800);
  },()=>{location.href=mail.href});
});

/* preview de proyectos */
const feed=document.querySelector('.feed');
if(feed&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  const pv=document.createElement('div');
  pv.className='preview';pv.setAttribute('aria-hidden','true');
  pv.innerHTML='<div class="preview-in"><img alt="" decoding="async"></div>';
  document.body.appendChild(pv);
  const img=pv.querySelector('img'), links=[...feed.querySelectorAll('a[data-preview]')];
  new IntersectionObserver((en,ob)=>{
    if(!en.some(e=>e.isIntersecting))return;
    links.forEach(a=>{const i=new Image();i.decoding='async';i.src=a.dataset.preview});
    ob.disconnect();
  },{rootMargin:'600px'}).observe(feed);
  let x=0,y=0,r=0,tx=0,ty=0,on=false,raf=0;
  const tick=()=>{
    x+=(tx-x)*.14;y+=(ty-y)*.14;
    r+=(Math.max(-6,Math.min(6,(tx-x)*.05))-r)*.12; // se inclina un poco según la velocidad
    pv.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${r.toFixed(2)}deg)`;
    raf=(on||Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(r)>.3)?requestAnimationFrame(tick):0;
  };
  const move=e=>{tx=e.clientX;ty=e.clientY;if(!raf)raf=requestAnimationFrame(tick)};
  links.forEach(a=>a.addEventListener('pointerenter',e=>{
    if(!on&&!raf){x=tx=e.clientX;y=ty=e.clientY;r=0}
    if(img.getAttribute('src')!==a.dataset.preview){
      img.src=a.dataset.preview;
      if(on&&!reduce){pv.classList.remove('pop');void pv.offsetWidth;pv.classList.add('pop')}
    }
    on=true;pv.classList.add('on');move(e);
  }));
  feed.addEventListener('pointermove',move,{passive:true});
  feed.addEventListener('pointerleave',()=>{on=false;pv.classList.remove('on')});
}

/* tele */
const tv=document.getElementById('tv');
if(tv){
  html.classList.add('has-tv');
  const jobs=[...tv.querySelectorAll('.job')], presets=[...tv.querySelectorAll('.ch')];
  const NJ=jobs.length;
  let ch=-1, st=null, staticT;
  const show=n=>{
    n=Math.max(0,Math.min(NJ-1,n));
    if(n===ch)return;
    const first=ch<0; ch=n;
    jobs.forEach((j,k)=>{j.classList.toggle('on',k===n);j.setAttribute('aria-hidden',k!==n)});
    presets.forEach((b,k)=>b.setAttribute('aria-pressed',k===n));
        if(!first&&!reduce){
      tv.classList.remove('static-on');void tv.offsetWidth;tv.classList.add('static-on');
      clearTimeout(staticT);staticT=setTimeout(()=>tv.classList.remove('static-on'),420);
      grain.burst(380);
    }
  };
  const go=n=>{
    n=Math.max(0,Math.min(NJ-1,n));
    if(st&&st.isActive!==undefined&&st.end>st.start){
      const y=st.start+(st.end-st.start)*n/(NJ-1)+1;
      if(lenis)lenis.scrollTo(y,{duration:.8});else window.scrollTo({top:y,behavior:'smooth'});
    }
    show(n);
  };
  presets.forEach((b,k)=>b.addEventListener('click',()=>go(k)));
  document.getElementById('chprev').addEventListener('click',()=>go(ch-1));
  document.getElementById('chnext').addEventListener('click',()=>go(ch+1));
  show(0);
  if(hasGsap&&!reduce){
    const top=()=>headerH()+Math.max(16,(innerHeight-headerH()-tv.offsetHeight)/2);
    const fits=()=>tv.offsetHeight+headerH()+24<innerHeight;
    const setup=()=>{
      if(st){st.kill(true);st=null}
      if(!fits())return;
      st=ScrollTrigger.create({
        trigger:tv,pin:true,
        start:()=>'top '+top()+'px',
        end:()=>'+='+(NJ-1)*innerHeight*(isMobile()?.45:.55),
        onUpdate:s=>show(Math.round(s.progress*(NJ-1)))
      });
    };
    setup();
    let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{setup();ScrollTrigger.refresh()},250)});
  }
}

/* la señal */
if(reduce||!hasGsap||!document.getElementById('signal'))return;
html.classList.add('has-signal');

const BARS=['#C5C0B3','#A78E35','#376B73','#2F6656','#824360','#A34E36','#293C83'];
const ROW2=['#293C83','#11141B','#824360','#11141B','#376B73','#11141B','#C5C0B3'];
const ROW3=['#1E2B5C','#C5C0B3','#3B2650','#11141B','#07080C','#1C2029','#11141B'];
const N=BARS.length;

const cv=document.getElementById('signal'), ctx=cv.getContext('2d');
const off=document.createElement('canvas'), o=off.getContext('2d');
const fx=document.createElement('canvas'), f=fx.getContext('2d');
const slot=document.getElementById('slot'), heroText=document.querySelector('.hero-text');
let W=0,H=0,dpr=1,P=0,queued=false,mobile=isMobile();

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const seg=(p,a,b)=>clamp((p-a)/(b-a),0,1);
const inOut=gsap.parseEase('power2.inOut'), inCubic=gsap.parseEase('power3.in');
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};

/* estática analógica */
const SNOW=Array.from({length:4},()=>{
  const t=document.createElement('canvas');t.width=256;t.height=128;
  const tc=t.getContext('2d'), img=tc.createImageData(256,128), d=img.data;
  for(let y=0;y<128;y++){
    const row=.7+Math.random()*.6;
    let v=0,run=0;
    for(let x=0;x<256;x++){
      if(run--<=0){v=Math.random();run=(Math.random()*3)|0}
      const c=Math.min(255,Math.pow(v,1.3)*255*row), i=(y*256+x)*4;
      d[i]=c;d[i+1]=c*.97;d[i+2]=c*.93;d[i+3]=255;
    }
  }
  tc.putImageData(img,0,0);return t;
});
function snow(c,x,y,w,h,k){
  if(k<=.01)return;
  c.save();
  c.globalCompositeOperation='source-atop';
  const fill=(a,yy,hh)=>{
    const tx=x-Math.random()*512, ty=-Math.random()*192;
    c.save();c.globalAlpha=Math.min(1,a);c.translate(tx,ty);c.scale(2,1.5);
    c.fillStyle=c.createPattern(SNOW[(Math.random()*SNOW.length)|0],'repeat');
    c.fillRect(0,(yy-ty)/1.5,(x+w-tx)/2+2,hh/1.5+1);c.restore();
  };
  fill(.34*k,y,h);
  const n=2+((Math.random()*3)|0);
  for(let i=0;i<n;i++){
    const bh=h*(.03+Math.random()*.16);
    fill((.5+Math.random()*.45)*k,y+Math.random()*(h-bh),bh);
  }
  c.fillStyle='rgba(211,206,195,1)';
  for(let i=0;i<5;i++){c.globalAlpha=(.15+Math.random()*.35)*k;c.fillRect(x,y+Math.random()*h,w,1)}
  c.restore();
}

function size(){
  mobile=isMobile();
  dpr=Math.min(window.devicePixelRatio||1,mobile?1.5:2);
  W=innerWidth;H=innerHeight;
  for(const c of [cv,off,fx]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
  ctx.setTransform(dpr,0,0,dpr,0,0);o.setTransform(dpr,0,0,dpr,0,0);
  queue();
}

function scene(p){
  o.clearRect(0,0,W,H);
  const r=slot.getBoundingClientRect();
  const sw=r.width/N, bw=W/N;
  const strip=seg(p,.30,.38);
  for(let i=0;i<N;i++){
    const e=inOut(seg(p,.03+i*.016,.27+i*.016));
    const lift=-(H+40)*inCubic(seg(p,.54,.84));
    const x0=lerp(r.left+i*sw,i*bw,e), x1=lerp(r.left+(i+1)*sw,(i+1)*bw,e);
    const y0=lerp(r.top,-2,e)+lift, y1=lerp(r.bottom,H+2,e)+lift;
    o.fillStyle=BARS[i];o.fillRect(Math.floor(x0),y0,Math.ceil(x1)-Math.floor(x0),y1-y0);
    if(strip>0){
      o.globalAlpha=strip;
      const a=Math.floor(i*bw), w=Math.ceil((i+1)*bw)-a;
      o.fillStyle=ROW2[i];o.fillRect(a,H*.67+lift,w,H*.08);
      o.fillStyle=ROW3[i];o.fillRect(a,H*.75+lift,w,H*.25+2);
      o.globalAlpha=1;
    }
  }
}

/* hover */
const hv={E:0,target:0,x:.5,tx:.5,y:.5,ty:.5,g:null};
function overBars(x,y){
  const r=slot.getBoundingClientRect();
  return P<.02&&x>=r.left&&x<=r.right&&y>=r.top-24&&y<=r.bottom+24;
}
function aim(x,y){
  const r=slot.getBoundingClientRect();
  hv.tx=clamp((x-r.left)/r.width,0,1);hv.ty=clamp((y-r.top)/r.height,0,1);
}
addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return;
  const on=overBars(e.clientX,e.clientY);
  if(on)aim(e.clientX,e.clientY);
  if(on!==(hv.target===1)){hv.target=on?1:0;queue()}
},{passive:true});
html.addEventListener('mouseleave',()=>{hv.target=0;queue()});
addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||!overBars(e.clientX,e.clientY))return;
  aim(e.clientX,e.clientY);hv.x=hv.tx;hv.y=hv.ty;hv.E=1;hv.target=0;
  glitch(performance.now());queue();
},{passive:true});

function glitch(now){
  hv.g={until:now+70+Math.random()*130,type:(Math.random()*4)|0,y:Math.random()*.7,h:.12+Math.random()*.3,
        dx:(Math.random()<.5?-1:1)*(14+Math.random()*44),dy:(Math.random()-.5)*7};
  grain.burst(160);
}
function wave(yl,t){
  return .55*Math.sin(yl*.19+t*7.3)+.3*Math.sin(yl*.57-t*11.7)+.9*(hash(Math.floor(yl/5)*3.1+Math.floor(t*14))-.5);
}

function drawHover(now){
  const r=slot.getBoundingClientRect();
  if(r.bottom<0||r.top>H||r.width<1)return;
  const E=hv.E, t=now/1000;
  const cx=r.left+hv.x*r.width, R=Math.max(90,r.width*.2);
  const amp=Math.min(48,r.width*.04)*E;
  const segs=32, segW=r.width/segs, rowH=2;
  for(let y=r.top;y<r.bottom;y+=rowH){
    const yl=y-r.top, ey=.55+.45*Math.exp(-Math.pow(yl/r.height-hv.y,2)/.06);
    const wv=wave(yl,t)*ey;
    for(let j=0;j<segs;j++){
      const sx=r.left+j*segW, d=Math.abs(sx+segW/2-cx)/R;
      if(d>=1)continue;
      const wx=(1-d*d)*(1-d*d);
      ctx.drawImage(off,sx*dpr,y*dpr,segW*dpr,rowH*dpr,sx+amp*wx*wv,y,segW,rowH);
    }
  }
  const g=hv.g;
  if(g&&now>g.until)hv.g=null;
  else if(g){
    if(g.type===0){
      const by=r.top+g.y*r.height, bh=g.h*r.height;
      ctx.drawImage(off,r.left*dpr,by*dpr,r.width*dpr,bh*dpr,r.left+g.dx,by,r.width,bh);
    }else if(g.type===1){
      ctx.globalAlpha=.55;
      ctx.drawImage(off,r.left*dpr,r.top*dpr,r.width*dpr,r.height*dpr,r.left+g.dx*.35,r.top,r.width,r.height);
      ctx.globalAlpha=1;
    }else if(g.type===2){
      ctx.clearRect(r.left-2,r.top-10,r.width+4,r.height+20);
      ctx.drawImage(off,r.left*dpr,r.top*dpr,r.width*dpr,r.height*dpr,r.left+g.dx*.15,r.top+g.dy,r.width,r.height);
    }else{
      const seed=Math.floor(now/40);
      ctx.clearRect(r.left-20,r.top-2,r.width+40,r.height+4);
      for(let y=r.top;y<r.bottom;y+=2)
        ctx.drawImage(off,(r.left-20)*dpr,y*dpr,(r.width+40)*dpr,2*dpr,r.left-20+(hash(y*.41+seed)-.5)*14,y,r.width+40,2);
    }
    snow(ctx,r.left-60,r.top-12,r.width+120,r.height+24,g.type===3?1:.45);
  }
  const x0=Math.max(r.left,cx-R), x1=Math.min(r.right,cx+R);
  if(!mobile&&E>.05&&x1>x0){
    const k=(2+6*E)*dpr;
    const bx=Math.max(0,Math.floor((x0-12)*dpr)), by=Math.max(0,Math.floor((r.top-10)*dpr));
    const bw=Math.min(cv.width-bx,Math.ceil((x1-x0+24)*dpr)), bh=Math.min(cv.height-by,Math.ceil((r.height+20)*dpr));
    if(bw>0&&bh>0)for(const [tint,shift] of [['#ff3b1f',-k],['#1fd2ff',k]]){
      f.globalCompositeOperation='copy';f.drawImage(cv,bx,by,bw,bh,0,0,bw,bh);
      f.globalCompositeOperation='multiply';f.fillStyle=tint;f.fillRect(0,0,bw,bh);
      f.globalCompositeOperation='destination-in';f.drawImage(cv,bx,by,bw,bh,0,0,bw,bh);
      ctx.save();ctx.setTransform(1,0,0,1,0,0);
      ctx.globalCompositeOperation='screen';ctx.globalAlpha=.42*E;
      ctx.drawImage(fx,0,0,bw,bh,bx+shift,by,bw,bh);
      ctx.restore();
    }
  }
}

function render(now){
  queued=false;
  now=now||performance.now();
  if(P>=.02)hv.target=0;
  hv.E+=(hv.target-hv.E)*(hv.target>hv.E?.2:.06);
  if(hv.E<.003&&!hv.target)hv.E=0;
  hv.x+=(hv.tx-hv.x)*.16;hv.y+=(hv.ty-hv.y)*.16;
  if(hv.E>.35&&!hv.g&&Math.random()<.016)glitch(now);
  grain.set('hover',hv.E);

  const gb=Math.max(Math.sin(Math.PI*seg(P,.16,.40)),.85*Math.sin(Math.PI*seg(P,.49,.86)));
  if(P>=.999){cv.style.visibility='hidden';grain.set('signal',0);return}
  cv.style.visibility='visible';
  scene(P);
  ctx.clearRect(0,0,W,H);
  const b=gb;
  grain.set('signal',b<.02?0:b);
  if(b<.02){
    ctx.drawImage(off,0,0,W,H);
    if(hv.E>0||hv.g)drawHover(now);
    if(hv.E>0||hv.target||hv.g)queue();
    return;
  }
  const seed=Math.floor(P*420), rows=mobile?16:28, sh=H/rows, amp=W*.07*b, jit=(mobile?4:8)*b;
  ctx.save();
  ctx.translate(0,(hash(seed)-.5)*6*b);
  for(let y=0;y<H;y+=2){
    const s=Math.floor(y/sh);
    const shift=(hash(s*7+seed)>.74?(hash(s*13+seed*3)-.5)*2*amp:0)+(hash(y*.37+seed*1.3)-.5)*2*jit;
    ctx.drawImage(off,0,Math.floor(y*dpr),off.width,Math.ceil(2*dpr),shift,y,W,2);
  }
  if(!mobile){
    ctx.globalCompositeOperation='screen';ctx.globalAlpha=.16*b;
    ctx.drawImage(off,-7*b,0,W,H);ctx.drawImage(off,7*b,0,W,H);
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  }
  snow(ctx,0,0,W,H,b);
  ctx.restore();
}
function queue(){if(!queued){queued=true;requestAnimationFrame(render)}}

// las barras se quedan en su lugar: solo se redibujan al scrollear (siguen al hero) y con el hover
addEventListener('scroll',queue,{passive:true});
addEventListener('resize',size);
size();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(queue);

/* arranque */
function boot(){
  if(!html.classList.contains('booting'))return;
  if(scrollY>40){html.classList.remove('booting');return}
  if(lenis)lenis.stop();

  const el=document.createElement('div');
  el.id='boot';el.setAttribute('aria-hidden','true');
  el.innerHTML='<canvas></canvas><div class="boot-eye"><div class="boot-pupil"></div></div>';
  document.body.appendChild(el);
  html.classList.add('boot-on');
  html.classList.remove('booting');

  const bc=el.querySelector('canvas'), b=bc.getContext('2d');
  const eyeEl=el.querySelector('.boot-eye'), pupil=el.querySelector('.boot-pupil');
  const headerEye=document.getElementById('eye');
  let w=0,h=0;
  const fit=()=>{const d=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;bc.width=w*d;bc.height=h*d;b.setTransform(d,0,0,d,0,0)};
  fit();addEventListener('resize',fit);

  const st={line:0,lineW:0,dark:1,bars:0,glitch:0,collapse:0};
  const size=eyeEl.offsetWidth, R=size*.3, roll={a:0};
  let pt=null;
  const track=e=>{pt=[e.clientX,e.clientY]};
  addEventListener('pointermove',track,{passive:true});

  function draw(){
    b.clearRect(0,0,w,h);
    if(st.dark>0){b.globalAlpha=st.dark;b.fillStyle='#11141B';b.fillRect(0,0,w,h);b.globalAlpha=1}
    el.style.setProperty('--boot-a',st.dark.toFixed(3));
    if(st.line>0){
      const lw=st.lineW*w, th=1.5+st.line*1.5;
      b.save();b.globalAlpha=st.line;b.shadowColor='rgba(211,206,195,.85)';b.shadowBlur=20*st.line;
      b.fillStyle='#D3CEC3';b.fillRect(w/2-lw/2,h/2-th/2,lw,th);b.restore();
    }
    if(st.bars>0){
      const r=slot.getBoundingClientRect(), sw=r.width/N, bw=w/N;
      const seed=Math.floor(performance.now()/45), slices=st.glitch>0?16:1, sh=h/slices, rh=3;
      const rects=[];
      for(let i=0;i<N;i++){
        const e=inOut(clamp((st.collapse-i*.05)/.7,0,1));
        rects.push([lerp(i*bw,r.left+i*sw,e),lerp((i+1)*bw,r.left+(i+1)*sw,e),lerp(0,r.top,e),lerp(h,r.bottom,e)]);
      }
      b.globalAlpha=st.bars;
      rects.forEach(([x0,x1,y0,y1],i)=>{
        b.fillStyle=BARS[i];
        if(st.glitch<=0){b.fillRect(Math.floor(x0),y0,Math.ceil(x1)-Math.floor(x0),y1-y0);return}
        for(let y=Math.floor(y0);y<y1;y+=rh){
          const s=Math.floor(y/sh);
          const shift=(hash(s*7+seed)>.62?(hash(s*13+seed*3)-.5)*w*.14*st.glitch:0)+(hash(y*.29+seed*1.7)-.5)*16*st.glitch;
          b.fillRect(Math.floor(x0+shift),y,Math.ceil(x1-x0)+1,Math.min(rh,y1-y));
        }
      });
      if(st.glitch>0){
        b.globalCompositeOperation='screen';b.globalAlpha=.16*st.glitch;
        rects.forEach(([x0,x1,y0,y1],i)=>{b.fillStyle=BARS[i];b.fillRect(x0-10*st.glitch,y0,x1-x0,y1-y0);b.fillRect(x0+10*st.glitch,y0,x1-x0,y1-y0)});
        b.globalCompositeOperation='source-over';b.globalAlpha=1;
        snow(b,0,0,w,h,st.glitch);
      }
      b.globalAlpha=1;
    }
  }

  const aimAt=k=>{if(!pt)return 0;const dx=pt[0]-w/2, dy=pt[1]-h/2, d=Math.hypot(dx,dy)||1;return (k==='x'?dx:dy)/d*R*.7};
  const fly=()=>{
    const t=headerEye.getBoundingClientRect(), cs=getComputedStyle(headerEye), ps=getComputedStyle(headerEye.firstElementChild);
    return{x:t.left+t.width/2-w/2,y:t.top+t.height/2-h/2,s:t.width/size,bg:cs.backgroundColor,pb:ps.backgroundColor};
  };
  let to=null;
  const T=()=>to||(to=fly());

  gsap.set(eyeEl,{scaleY:.03});
  const tl=gsap.timeline({onUpdate:draw,onComplete:done});
  tl
    .to(st,{line:1,lineW:.55,duration:.28,ease:'power2.out'},.12)
    .to(st,{lineW:1,duration:.1,ease:'power1.in'})
    .to(st,{lineW:size/Math.max(w,1),duration:.22,ease:'power3.inOut'},'+=.06')
    .set(eyeEl,{autoAlpha:1})
    .to(st,{line:0,duration:.08})
    .to(eyeEl,{scaleY:1,duration:.32,ease:'back.out(2.4)'},'<')
    .to(pupil,{x:-R,duration:.07,ease:'power3.out'},'+=.12')
    .to(pupil,{x:R,duration:.07,ease:'power3.out'},'+=.12')
    .to(roll,{a:Math.PI*2,duration:.38,ease:'power1.inOut',onUpdate(){gsap.set(pupil,{x:Math.cos(roll.a)*R,y:Math.sin(roll.a)*R*.85})}},'+=.04')
    .to(pupil,{x:()=>aimAt('x'),y:()=>aimAt('y'),scale:1.6,duration:.14,ease:'back.out(3)'})
    .to(eyeEl,{scaleY:.06,duration:.06,yoyo:true,repeat:1,ease:'power2.in'},'+=.18')
    .to(pupil,{x:0,y:0,scale:1,duration:.14},'<')
    .addLabel('exit')
    .to(eyeEl,{x:()=>T().x,y:()=>T().y,scale:()=>T().s,backgroundColor:()=>T().bg,duration:.45,ease:'power3.inOut'})
    .to(pupil,{backgroundColor:()=>T().pb,duration:.45},'<')
    .add(()=>grain.burst(240),'-=.1')
    .to(st,{bars:1,glitch:1,duration:.05},'<')
    .to(st,{glitch:0,duration:.32,ease:'power2.out'},'+=.14')
    .to(st,{collapse:1,duration:.65,ease:'none'},'<')
    .to(st,{dark:0,duration:.4,ease:'power2.inOut'},'<.15')
    .to(eyeEl,{autoAlpha:0,duration:.1},'>-.1');

  const skip=()=>{if(tl.time()<tl.labels.exit)tl.seek('exit')};
  el.addEventListener('pointerdown',skip);
  addEventListener('keydown',skip);
  addEventListener('wheel',skip,{passive:true});
  addEventListener('touchmove',skip,{passive:true});

  function done(){
    removeEventListener('pointermove',track);removeEventListener('keydown',skip);
    removeEventListener('wheel',skip);removeEventListener('touchmove',skip);removeEventListener('resize',fit);
    el.remove();
    html.classList.remove('boot-on');
    if(lenis)lenis.start();
    queue();
  }
}
boot();
})();
