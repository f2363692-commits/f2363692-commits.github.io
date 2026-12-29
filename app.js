(()=>{
const here=document.currentScript.src;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const calm=root.classList.contains('calm'),fine=matchMedia('(hover:hover) and (pointer:fine)').matches,motion=!calm&&window.gsap&&window.ScrollTrigger;
root.classList.add('js');$('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue('--night').trim();
const rtl=root.dir==='rtl',R=()=>parseFloat(getComputedStyle(root).fontSize)/16,small=()=>innerWidth<=900||innerHeight<=520;
/* weak devices keep the look without live blur */
if((navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<=2)root.classList.add('lite');

/* Liquid glass: a displacement map shaped like the element bends the page behind its rim.
   Only Chromium accepts an SVG filter in backdrop-filter; other browsers keep the CSS blur. */
function lens(el,id){
  const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('class','defs');svg.setAttribute('aria-hidden','true');document.body.append(svg);
  let last='';
  const draw=()=>{
    if(small()){el.style.backdropFilter='';last='';return}const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h||last===w+'x'+h)return;last=w+'x'+h;
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),r=Math.min(w,h)/2,rim=r*.55;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const px=i+.5,py=j+.5,dx=px-Math.max(r,Math.min(w-r,px)),dy=py-Math.max(r,Math.min(h-r,py)),d=Math.hypot(dx,dy)||1,depth=r-d;
      const k=depth<0?0:Math.max(0,1-depth/rim)**2.2,o=(j*w+i)*4;
      im.data[o]=128-dx/d*k*126;im.data[o+1]=128-dy/d*k*126;im.data[o+2]=128;im.data[o+3]=255}
    x.putImageData(im,0,0);
    svg.innerHTML=`<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="${el.dataset.lens||3}" result="b"/><feDisplacementMap in="b" in2="m" scale="${Math.min(70,h*.8)}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    el.style.backdropFilter=`url(#${id}) saturate(1.5) brightness(1.06)`};
  draw();let q;new ResizeObserver(()=>{clearTimeout(q);q=setTimeout(draw,140)}).observe(el)}
if(navigator.userAgentData&&fine&&!root.classList.contains('lite'))$$('[data-lens]').forEach((e,i)=>lens(e,'lens'+i));

/* smooth scroll on the same clock as ScrollTrigger */
let lenis;
if(motion){gsap.registerPlugin(ScrollTrigger);
  if(window.Lenis&&fine){lenis=new Lenis({lerp:.11,anchors:true});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}}

/* nav pill, bus line */
const nav=$('.nav'),links=$$('.nav a'),rail=$('.rail'),line=$('.line'),stops=$$('.rail i'),slots=$$('.slot');
const pin=(box,a)=>{if(a){box.style.setProperty('--px',a.offsetLeft+'px');box.style.setProperty('--pw',a.offsetWidth+'px')}};
const place=()=>pin(nav,$('.nav a.on'));new ResizeObserver(place).observe(nav);links.forEach(a=>new ResizeObserver(place).observe(a));
/* the droplet stretches while it travels */
const stretch=box=>{if(!calm)$('.pill',box).animate([{scale:'1 1'},{scale:'1.14 .84',offset:.35},{scale:'.97 1.04',offset:.72},{scale:'1 1'}],{duration:620,easing:'ease-out'})};
/* phone: the bar shrinks to the current section while reading on, and opens again on the way back */
let py=scrollY,cur='';const mini=()=>{const y=scrollY,d=y-py;if(Math.abs(d)<7)return;py=y;nav.classList.toggle('mini',small()&&d>0&&y>320&&innerHeight+y<root.scrollHeight-60)};
nav.addEventListener('click',e=>{if(nav.classList.contains('mini')){e.preventDefault();e.stopPropagation();nav.classList.remove('mini')}},true);nav.addEventListener('focusin',e=>e.target.matches(':focus-visible')&&nav.classList.remove('mini'));
let q=0;const track=()=>{q=0;root.classList.toggle('past',scrollY>innerHeight*.55);
  let on='home';for(const s of['screens','work','stack','contact'])if($('#'+s).getBoundingClientRect().top<innerHeight*.45)on=s==='screens'?'work':s;
  if(innerHeight+scrollY>=root.scrollHeight-4)on='contact';
  links.forEach(a=>{const o=a.hash==='#'+on;a.classList.toggle('on',o);o?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});if(cur!==on){cur&&stretch(nav);cur=on}place();mini();
  const b=line.getBoundingClientRect(),p=Math.max(0,Math.min(1,(96*R()-b.top)/(b.height-innerHeight+60*R())));rail.style.setProperty('--p',p);stops.forEach((s,i)=>s.classList.toggle('y',p>=i/(stops.length-1)-.02))};
const ask=()=>{q||(q=requestAnimationFrame(track))};addEventListener('scroll',ask,{passive:true});

/* phones: every card takes the height of the tallest, so they all stop at one line; if that cannot fit, they simply scroll.
   Wide screens: a card taller than the screen sticks only once its end has been read */
const fit=()=>{const k=R();if(small()){line.style.removeProperty('--ch');slots.forEach(s=>s.style.top='');const m=Math.ceil(Math.max(...slots.map(s=>s.offsetHeight)));line.style.setProperty('--ch',m+'px');line.classList.toggle('flat',m>innerHeight-(66+76)*k)}
  else{line.classList.remove('flat');slots.forEach(s=>s.style.top=Math.min(96*k,innerHeight-s.offsetHeight-20*k)+'px')}ask()};
fit();let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw||fine){lw=innerWidth;fit()}});addEventListener('load',()=>{fit();motion&&ScrollTrigger.refresh()});document.fonts.ready.then(fit);track();

/* tabs */
$$('.seg').forEach(seg=>{const b=$$('button',seg),p=$$('.parts>*',seg.parentNode);
  const go=(i,f)=>{seg.style.setProperty('--i',i);b.forEach((x,k)=>{x.setAttribute('aria-selected',k===i);x.tabIndex=k===i?0:-1;p[k].classList.toggle('on',k===i)});f&&b[i].focus()};
  b.forEach((x,i)=>{x.onclick=()=>go(i);x.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const s=(e.key==='ArrowLeft')===rtl?1:-1;go((i+s+b.length)%b.length,1)}}});go(0)});

/* open a screenshot */
const dlg=$('.zoom'),big=$('img',dlg),cap=$('.zc',dlg);let from,set=[],at=0;
const put=async(i,d)=>{at=(i+set.length)%set.length;from=$('img',set[at]);const s=from.currentSrc||from.src,n=new Image();n.src=s;try{await n.decode()}catch{}big.src=s;big.alt=from.alt;cap.textContent=set.length>1?from.alt+'  '+(at+1)+' / '+set.length:from.alt;$$('.zv',dlg).forEach(b=>b.hidden=set.length<2);const ce=set[at].closest('.cert'),za=$('.za',dlg);za.hidden=!ce;if(ce){const l=$('.dl',za);l.href=ce.dataset.pdf;l.download=ce.dataset.save;$('.vf',za).href=ce.dataset.v}if(d){dlg.style.setProperty('--zd',d*(root.dir==='rtl'?-1:1));big.classList.remove('nx');void big.offsetWidth;big.classList.add('nx');const g=set[at].closest('.strip');g&&set[at].scrollIntoView({block:'nearest',inline:'nearest'})}};
const swap=(f,a,b)=>{if(calm||!document.startViewTransition)return f();root.classList.add('zt');a.style.viewTransitionName='shot';const t=document.startViewTransition(()=>{a.style.viewTransitionName='';f();b.style.viewTransitionName='shot'});t.finished.finally(()=>{b.style.viewTransitionName='';root.classList.remove('zt')})};
$$('[data-zoom]').forEach(b=>b.onclick=async()=>{set=$$('[data-zoom]',b.closest('.strip,.devs,.fan,.certs,.reel')||b.parentNode);big.classList.remove('nx');await put(set.indexOf(b));swap(()=>{dlg.showModal();lenis&&lenis.stop()},from,big)});
$$('[data-cert]').forEach(b=>b.onclick=()=>$('[data-zoom]',b.closest('.cert')).click());
const shut=()=>{if(dlg.open)swap(()=>{dlg.close();lenis&&!$('.pp[open]')&&lenis.start()},big,from)};
$('button',dlg).onclick=shut;$$('.zv',dlg).forEach(b=>b.onclick=()=>put(at+ +b.dataset.z,+b.dataset.z));
dlg.addEventListener('keydown',e=>{if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&set.length>1){e.preventDefault();const d=(e.key==='ArrowLeft')===(root.dir==='rtl')?1:-1;put(at+d,d)}});let zx=null;big.style.touchAction='pan-y';big.draggable=false;big.addEventListener('pointerdown',e=>zx=e.clientX);addEventListener('pointerup',e=>{if(zx===null)return;const m=e.clientX-zx;zx=null;if(Math.abs(m)>45&&set.length>1&&dlg.open){const d=(m>0)===(root.dir==='rtl')?1:-1;put(at+d,d)}});
$$('.pp .parts>ul').forEach(u=>[...u.children].forEach((l,i)=>l.style.setProperty('--d',i)));dlg.onclick=e=>{e.target===dlg&&shut()};dlg.oncancel=e=>{e.preventDefault();shut()};

/* project sheets: the card grows into its own page; Back, swipe down or Escape puts it back */
const sheets=$$('.pp'),ids=sheets.map(d=>d.id.slice(2)),cardOf=s=>$(`.card[data-p="${s}"]`),openNow=()=>sheets.find(d=>d.open);
const vt=(cls,f,done)=>{if(calm||!document.startViewTransition){f();done&&done();return}root.classList.add(cls);const v=document.startViewTransition(f);v.finished.finally(()=>{root.classList.remove(cls);done&&done()})};
const near=(s)=>{const r=cardOf(s).getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};
const show=d=>{d.showModal();$('h2',d).focus({preventScroll:true});$('.body',d).scrollTop=0;$('.strip',d).scrollLeft=0;lenis&&lenis.stop();root.style.overflow='hidden'};
const hide=d=>{d.close();if(!openNow()){root.style.overflow='';lenis&&lenis.start()}};
const open=(s,push)=>{const d=$('#p-'+s),c=cardOf(s),b=$('.box',d),was=openNow();if(!d||was===d)return;if(push)history.pushState({p:s},'','#project-'+s);
  if(was){hide(was);show(d);return}
  if(near(s))c.style.viewTransitionName='sheet';vt('po',()=>{c.style.viewTransitionName='';b.style.viewTransitionName='sheet';show(d)},()=>b.style.viewTransitionName='')};
const close=()=>{const d=openNow();if(!d)return;const s=d.id.slice(2),c=cardOf(s),b=$('.box',d);b.style.viewTransitionName='sheet';
  vt('po',()=>{b.style.viewTransitionName='';hide(d);if(near(s))c.style.viewTransitionName='sheet'},()=>{c.style.viewTransitionName='';const o=$('[data-open]',c);o&&near(s)&&o.focus({preventScroll:true})})};
const leave=()=>{if(history.state&&history.state.p)history.back();else{history.replaceState(null,'',location.pathname+location.search);close()}};
const step=(d,n)=>{const i=ids.indexOf(d.id.slice(2)),s=ids[(i+n+ids.length)%ids.length],e=$('#p-'+s),a=$('.box',d),b=$('.box',e);history.replaceState(history.state?{p:s}:null,'','#project-'+s);
  root.style.setProperty('--go',n*(rtl?-1:1));a.style.viewTransitionName='sheet';vt('ps',()=>{a.style.viewTransitionName='';d.close();b.style.viewTransitionName='sheet';show(e);$(`[data-step="${n}"]`,e).focus()},()=>b.style.viewTransitionName='')};
$$('[data-open]').forEach(b=>b.onclick=()=>open(b.dataset.open,true));
addEventListener('popstate',e=>{const s=e.state&&e.state.p;s?open(s):openNow()&&close()});
sheets.forEach(d=>{$('[data-close]',d).onclick=leave;$$('[data-step]',d).forEach(b=>b.onclick=()=>step(d,+b.dataset.step));d.oncancel=e=>{if(e.target===d){e.preventDefault();leave()}};d.onclick=e=>{e.target===d&&leave()};
  d.addEventListener('keydown',e=>{if(e.target.closest('.seg,.strip')||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(d,(e.key==='ArrowLeft')===rtl?1:-1)}});
  const bar=$('.bar',d),b=$('.box',d);let y0=null,dy=0,t0;bar.addEventListener('pointerdown',e=>{if(e.target.closest('button')||!small())return;y0=e.clientY;t0=e.timeStamp;dy=0;bar.setPointerCapture(e.pointerId)});
  bar.addEventListener('pointermove',e=>{if(y0===null)return;dy=Math.max(0,e.clientY-y0);b.style.translate=`0 ${dy}px`});
  const end=e=>{if(y0===null)return;y0=null;const go=dy>130||dy/(e.timeStamp-t0)>.6&&dy>30;if(go){const a=b.animate([{translate:`0 ${dy}px`},{translate:'0 100%'}],{duration:calm?1:260,easing:'cubic-bezier(.3,.7,.4,1)'});a.onfinish=()=>{b.style.translate='';hide(d);history.state&&history.state.p?history.back():history.replaceState(null,'',location.pathname+location.search)}}
    else{b.animate([{translate:`0 ${dy}px`},{translate:'0 0'}],{duration:calm?1:420,easing:'cubic-bezier(.34,1.45,.64,1)'});b.style.translate=''}};bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end)});
const h0=location.hash.match(/^#project-(\w+)$/);if(h0&&ids.includes(h0[1])){history.replaceState(null,'',location.href);show($('#p-'+h0[1]))}

/* app screen reels: arrows move most of a page and switch off at the ends */
$$('#screens .app').forEach(a=>{const r=$('.reel',a),bs=$$('[data-mv]',a),d=root.dir==='rtl'?-1:1,on=()=>{const x=Math.abs(r.scrollLeft),m=r.scrollWidth-r.clientWidth;bs[0].disabled=x<4;bs[1].disabled=x>m-4;$('.mv',a).hidden=m<8};
  bs.forEach(b=>b.onclick=()=>r.scrollBy({left:d*b.dataset.mv*r.clientWidth*.8,behavior:calm?'auto':'smooth'}));r.addEventListener('scroll',on,{passive:true});new ResizeObserver(on).observe(r);on()});
/* smaller projects: a few first, all on request */
const few=$('.more.few');if(few)$('.all',few).onclick=()=>{few.classList.remove('few');$('.all',few).remove();const b=$('.flt button',few);b&&b.focus({preventScroll:true});motion&&ScrollTrigger.refresh()};
/* filter the smaller projects */
const flt=$('.flt'),items=$$('.more [data-c]');if(flt){const bs=$$('button',flt),on=()=>pin(flt,$('[aria-pressed=true]',flt));on();new ResizeObserver(on).observe(flt);
  bs.forEach(b=>b.onclick=()=>{if(b.getAttribute('aria-pressed')==='true')return;bs.forEach(x=>x.setAttribute('aria-pressed',x===b));on();stretch(flt);const f=b.dataset.f;
    const go=()=>{items.forEach(e=>{const s=f!=='all'&&e.dataset.c!==f,was=e.classList.contains('gone');e.classList.toggle('gone',s);e.classList.toggle('pop',was&&!s)});$$('.shelf,.list').forEach(g=>{g.scrollLeft=0;g.hidden=!$('[data-c]:not(.gone)',g)});motion&&ScrollTrigger.refresh()};
    const seen=items.filter(e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight});if(calm||!document.startViewTransition)return go();seen.forEach((e,i)=>e.style.viewTransitionName='i'+i);root.classList.add('ft');document.startViewTransition(go).finished.finally(()=>{root.classList.remove('ft');seen.forEach(e=>e.style.viewTransitionName='')})})}

/* tanks: a row of springs is the surface; the pointer pushes it, a press splashes it */
const tanks=$$('.tank').map((t,i)=>{const c=$('.liq',t),x=c.getContext('2d'),S={t,seen:false,fill:calm||!motion?1:0,drops:[]};let w,h,n,y,v,k;
  const C=i%2?['#5b9bf2','#1f57b4','#8fbcff']:['#ffdf7e','#eeb02a','#fff1bd'];
  const size=()=>{const d=Math.min(2,devicePixelRatio||1);w=c.clientWidth;h=c.clientHeight;if(!w)return;k=R();c.width=w*d;c.height=h*d;x.setTransform(d,0,0,d,0,0);n=Math.max(12,Math.round(w/8));y=new Float32Array(n+1);v=new Float32Array(n+1);S.b=[...Array(7)].map(()=>({x:Math.random()*w,y:h*(.6+Math.random()*.4),r:(1+Math.random()*2.4)*k,s:.15+Math.random()*.35}));S.draw(0)};
  const curve=(top,ph,amp,T)=>{x.beginPath();x.moveTo(0,h);for(let j=0;j<=n;j++)x.lineTo(j/n*w,top+y[j]*amp+Math.sin(T*1.25+j*.24+ph)*2.6*k+Math.sin(T*.8-j*.13+ph)*2*k);x.lineTo(w,h);x.closePath()};
  S.push=(px,f,r=2)=>{if(!n)return;const j=Math.round(px/w*n);for(let q=-r*2;q<=r*2;q++)if(v[j+q]!==undefined)v[j+q]+=f*Math.exp(-(q*q)/(r*r))};
  S.tilt=f=>{for(let j=0;j<=n;j++)v[j]+=(j/n-.5)*f};
  S.step=()=>{for(let j=0;j<=n;j++){v[j]+=-.016*y[j]-.03*v[j];y[j]+=v[j]}for(let p=0;p<3;p++)for(let j=0;j<=n;j++){const l=y[Math.max(0,j-1)],q=y[Math.min(n,j+1)];v[j]+=(l+q-2*y[j])*.055}
    S.drops=S.drops.filter(d=>(d.vy+=.32*k,d.x+=d.vx,d.y+=d.vy,d.y<h))};
  S.draw=T=>{if(!w)return;x.clearRect(0,0,w,h);const top=h-(h*.56)*S.fill;x.globalAlpha=.42;x.fillStyle=C[1];curve(top-9*k,2.2,.7,T*.8);x.fill();x.globalAlpha=1;
    const g=x.createLinearGradient(0,top-10*k,0,h);g.addColorStop(0,C[0]);g.addColorStop(1,C[1]);x.fillStyle=g;curve(top,0,1,T);x.fill();
    x.save();x.clip();x.lineWidth=5*k;x.strokeStyle=C[2];x.stroke();x.fillStyle='rgba(255,255,255,.4)';S.b.forEach(b=>{if(!calm){b.y-=b.s*k;b.x+=Math.sin(T+b.r*9)*.15}if(b.y<top)b.y=h+4*k;x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.fill()});x.restore();
    x.fillStyle=C[0];S.drops.forEach(d=>{x.beginPath();x.arc(d.x,d.y,d.r,0,7);x.fill()})};
  size();let q;new ResizeObserver(()=>{clearTimeout(q);q=setTimeout(size,80)}).observe(c);
  if(!calm){let lx,ly;t.addEventListener('pointermove',e=>{const b=c.getBoundingClientRect(),px=e.clientX-b.left;if(lx!==undefined){const dx=e.clientX-lx,dy=e.clientY-ly;S.tilt(Math.max(-1,Math.min(1,dx*.03)));if(e.clientY>b.top)S.push(px,Math.max(-3.4,Math.min(3.4,dy*.25+Math.abs(dx)*.07)))}lx=e.clientX;ly=e.clientY},{passive:true});t.addEventListener('pointerleave',()=>lx=undefined);
    t.addEventListener('click',e=>{const b=c.getBoundingClientRect(),px=e.clientX-b.left;S.push(px,9*k,3);for(let j=0;j<9;j++)S.drops.push({x:px,y:h*.42,vx:(Math.random()-.5)*5*k,vy:-(2.500+Math.random()*4.500)*k,r:(1.6+Math.random()*2.8)*k})})}
  return S});
if(!calm&&tanks.length){let run=0;const tick=T=>{run=0;const a=tanks.filter(s=>s.seen);a.forEach(s=>{s.step();s.draw(T/1000)});if(a.length)run=requestAnimationFrame(tick)};
  const see=new IntersectionObserver(es=>{es.forEach(e=>tanks.find(s=>s.t===e.target).seen=e.isIntersecting);run||(run=requestAnimationFrame(tick))});tanks.forEach(s=>see.observe(s.t))}

/* skills: the flat logos turn into solid ones you can spin, once they come near the screen */
const tis=$$('.ti[data-ic]');if(tis.length&&!root.classList.contains('lite')&&!(navigator.connection&&navigator.connection.saveData)){const io3=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io3.disconnect();import(new URL('hero3d.js',here).href).then(m=>m.badges(tis.map(el=>({el,name:el.dataset.ic})),{calm})).catch(()=>{})},{rootMargin:'500px'});io3.observe($('.tanks'))}

/* pointer: light follows the hand, cards tilt */
if(fine&&!calm)$$('.card,.shine,.cert').forEach(c=>{c.onpointermove=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%');c.style.setProperty('--rx',(.5-y)*9+'deg');c.style.setProperty('--ry',(x-.5)*12+'deg')};c.onpointerleave=()=>{c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}});

if(!calm)$('.mo').setAttribute('aria-label',$('.mo').dataset.off);$('.mo').onclick=()=>{try{localStorage.setItem('motion',calm?'on':'off')}catch{}location.replace(location.pathname+(calm?'?motion=on':'?motion=off'))};
/* copy, clock, store links for the visitor's phone */
const toast=$('.toast');let tq;$$('[data-copy]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.copy)}catch{return}toast.textContent=toast.dataset.ok;toast.classList.add('on');clearTimeout(tq);tq=setTimeout(()=>toast.classList.remove('on'),1700)});
if(!navigator.clipboard)$$('.cp').forEach(b=>b.hidden=true);
const ck=$('.clock');if(ck){const f=new Intl.DateTimeFormat(rtl?'ar-u-nu-latn':'en',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Aden'}),set=()=>{$('time',ck).textContent=f.format(new Date())};set();ck.hidden=false;setInterval(set,10000)}
if(/Android/i.test(navigator.userAgent))$$('[data-play]').forEach(a=>a.href=a.dataset.play);
const dock=$('.dock ul');if(dock&&fine&&!calm){const as=$$('a',dock);dock.addEventListener('pointermove',e=>as.forEach(a=>{const r=a.parentNode.getBoundingClientRect(),d=(e.clientX-r.left-r.width/2)/(62*R()),k=Math.exp(-d*d);a.style.scale=1+.3*k;a.style.translate=`0 ${-5*k}px`}));dock.addEventListener('pointerleave',()=>as.forEach(a=>{a.style.scale='';a.style.translate=''}))}

/* one road through the page: it leaves the opening scene, hands its bus to the project rail, picks it up again and parks beside the last heading */
const main=$('main'),NSV='http://www.w3.org/2000/svg',rt=document.createElementNS(NSV,'svg');rt.setAttribute('class','route');rt.setAttribute('aria-hidden','true');main.append(rt);
let seg=[],rs=null;const lay=()=>{const m=main.getBoundingClientRect(),k=R(),W=m.width,q=s=>{const b=$(s).getBoundingClientRect();return{t:b.top-m.top,b:b.bottom-m.top,l:b.left-m.left,r:b.right-m.left,c:(b.left+b.right)/2-m.left}};
  const w=q('#about .wrap'),gl=Math.max(9*k,w.l-34*k),gr=Math.min(W-9*k,w.r+34*k),st=rtl?gr:gl,en=rtl?gl:gr,ph=innerWidth<=900?(o=>({c:(o.l+o.r)/2,b:o.b+10*k}))(q('.do ul')):q('.phones'),ab=q('#about'),sc=q('#screens'),ln=q('.line'),sk=q('#stack'),co=q('#contact h2'),big=innerWidth>900&&innerHeight>520,rx=big?(rtl?ln.r-29*k:ln.l+29*k):(ln.l+ln.r)/2;
  const S=(x0,y0,x1,y1)=>`C${x0} ${(y0+y1)/2} ${x1} ${(y0+y1)/2} ${x1} ${y1}`,A=`M${ph.c} ${ph.b-8*k}${S(ph.c,ph.b-8*k,en,ab.t+90*k)}L${en} ${ab.b-40*k}${S(en,ab.b-40*k,st,ab.b+70*k)}${S(st,ab.b+70*k,rx,ln.t+4*k)}`,
  B=`M${rx} ${ln.b-6*k}${S(rx,ln.b-6*k,en,sc.t+88*k)}L${en} ${sk.t-10*k}${S(en,sk.t-10*k,st,sk.t+92*k)}L${st} ${co.t+26*k}`;
  rt.setAttribute('viewBox',`0 0 ${W} ${m.height}`);rt.innerHTML=[A,B].map(d=>`<path class="bed" d="${d}"/><path class="go" d="${d}"/>`).join('')+`<circle class="ping" cx="${st}" cy="${co.t+26*k}" r="${8*k}"/><circle class="end" cx="${st}" cy="${co.t+26*k}" r="${8*k}"/><g class="mk"><g transform="scale(${(big?.95:.6)*k}) translate(-19 -19)"><rect width="38" height="38" rx="12" fill="#ffca3f"/><g transform="translate(5 5) scale(.875)">${$('.bus svg').innerHTML}</g></g></g>`;
  seg=$$('.go',rt).map(p=>{const L=p.getTotalLength(),N=260,s=[];for(let i=0;i<=N;i++){const o=p.getPointAtLength(L*i/N);s.push([o.y,o.x])}p.style.strokeDasharray=L;return{p,L,N,s}});rs=null;go(1)};
const go=f=>{if(!seg.length)return;const goal=innerHeight+scrollY>=root.scrollHeight-6?1e9:scrollY+innerHeight*.62-(main.getBoundingClientRect().top+scrollY);if(rs===null||calm)rs=goal;else rs+=(Math.min(goal,main.offsetHeight)-rs)*.13;if(!f&&Math.abs(goal-rs)<.3)return;
  let mk=null;seg.forEach((g,n)=>{const s=g.s;let i=0,hi=g.N;while(i<hi){const c=(i+hi)>>1;s[c][0]<rs?i=c+1:hi=c}const e=i&&s[i][0]>=rs?i-1+(rs-s[i-1][0])/((s[i][0]-s[i-1][0])||1):rs>s[g.N][0]?g.N:0;g.p.style.strokeDashoffset=calm?0:g.L*(1-e/g.N);if(rs>=s[0][0]&&(n||rs<=s[g.N][0])){const a=s[Math.floor(e)],b=s[Math.min(g.N,Math.ceil(e))],u=e%1;mk=[a[1]+(b[1]-a[1])*u,a[0]+(b[0]-a[0])*u,n&&e>=g.N]}});
  const b=$('.mk',rt);if(b){b.style.opacity=mk&&!mk[2]&&!calm?1:0;mk&&b.setAttribute('transform',`translate(${mk[0]} ${mk[1]})`);rt.classList.toggle('here',!!(mk&&mk[2]))}};
let rq;new ResizeObserver(()=>{clearTimeout(rq);rq=setTimeout(lay,160)}).observe(main);document.fonts.ready.then(lay);addEventListener('load',lay);if(!calm){const f=()=>{go();requestAnimationFrame(f)};requestAnimationFrame(f)}

/* the laptop: it types a little code, then shows the projects from the CV one after another. One canvas feeds both the 3D laptop and the plain one */
const DECK=[['مسارات واصل','Masarat Wasel','#fcd116','#0b1f45',['masarat-site'],'trip_tracker.dart',['class TripTracker {','  Stream<Bus> follow(int id) =>','    socket.channel("trip.$id")','      .map(Bus.fromJson);','','  bool isNear(Stop s) =>','    distanceTo(s) < 500;','}']],
['أنوار العلى','Anwar Al-Ola','#1f4fc0','#ffffff',['anwar-reports'],'ReportController.php',['public function index()','{','  return Report::query()','    ->forYear($this->year)','    ->with("sections")','    ->latest()','    ->paginate(20);','}']],
['دفتري','Daftari','#f3ead8','#17264d',['daftari-home','daftari-invoices','daftari-sale'],'ledger.dart',['Future<void> post(Sale s) =>','  db.transaction(() async {','    await debit(s.account);','    await credit(s.income);','    await stock.move(s.items);','  });']],
['الحارس','Al-Haris','#0b5a5e','#ffffff',['alharis-home','alharis-message','alharis-hide'],'envelope.rs',['pub fn seal(msg: &[u8])','  -> Result<Envelope> {','  let key = Key::random();','  let body = aes.encrypt(msg)?;','  let sig = rsa.sign(&body)?;','  Ok(Envelope::new(body, sig))','}']],
['حارس الصور','Photo Guard','#13294f','#ffffff',['photoguard-vault','pg-lock','pg-setup'],'Vault.kt',['class Vault(val key: Key) {','  fun add(photo: Uri) =','    cipher.encrypt(photo)','      .also(store::save)','','  fun lock() = key.clear()','}']],
['منصة SHEP','SHEP platform','#17233d','#ffffff',['shep-encrypt'],'encrypt.py',['def encrypt(path, public_key):','    key = new_session_key()','    data = aes_gcm(path, key)','    return Run(','        data=data,','        key=wrap(key, public_key),','    )']],
['PulseFit','PulseFit','#0f7f78','#ffffff',['pulsefit-home','pulsefit-muscles'],'activity.dart',['final today = watch(steps);','','return Ring(','  value: today / goal,','  child: Text("$today"),',');']],
['Quotely','Quotely','#e9dcc3','#33260f',['quotely-home','quotely-library'],'quotes.dart',['List<Quote> search(String q) =>','  quotes.where(','    (e) => e.text.contains(q),','  ).toList();']],
['LinguaFlow','LinguaFlow','#4b3fa8','#ffffff',['linguaflow-home','linguaflow-dictionary'],'lesson.dart',['void answer(Word w) {','  if (w.isRight) streak++;','  review.schedule(w);','  next();','}']],
['Flashcard Quiz','Flashcard Quiz','#2459b8','#ffffff',['flashcard-card','flashcard-stats'],'deck.dart',['final card = deck.next();','','onTap: () => setState(','  () => flipped = !flipped,','),']]];
const deck=()=>{const W=1024,H=640,BAR=112,c=document.createElement('canvas'),x=c.getContext('2d'),base=new URL('img/',here).href,pics={};const Q=innerWidth<=900?.75:1;/* a phone needs fewer pixels here */c.width=W*Q;c.height=H*Q;x.scale(Q,Q);
  const font=(z,w)=>`${w} ${z}px 'Readex Pro',sans-serif`,get=i=>pics[i]||(pics[i]=Promise.all(DECK[i][4].map(n=>new Promise(ok=>{const m=new Image();m.onload=()=>(m.decode?m.decode():Promise.resolve()).then(()=>ok(m),()=>ok(m));m.onerror=()=>ok(null);m.src=base+n+'.webp'}))).then(a=>pics[i].ok=a.filter(Boolean)));
  /* a small highlighter: strings, numbers, keywords, types, calls */
  const inks=[[/^(\/\/.*)/,'#7d8fb3'],[/^("[^"]*"?)/,'#9be3b0'],[/^(\d+)/,'#ffb27a'],[/^(class|final|return|void|bool|int|if|for|await|async|public|function|pub|fn|let|def|fun|val|Future|Stream|List)\b/,'#c6a5ff'],[/^([A-Z]\w*)/,'#ffd879'],[/^(\w+)(?=\()/,'#7fc4ff'],[/^(\w+|\s+|[^\w\s"]+?)/,'#dbe6ff']];
  const code=(i,n,X,Y,z)=>{const d=DECK[i];x.font=`500 ${z}px ui-monospace,Consolas,Menlo,monospace`;x.textAlign='left';x.direction='ltr';x.textBaseline='alphabetic';let cx=X,cy=Y,left=n;
    d[6].forEach((l,k)=>{if(left<=0)return;const y=Y+k*z*1.62;x.fillStyle='#4d6394';x.fillText(k+1,X-z*1.7,y);let s=l.slice(0,left);left-=l.length+1;cx=X;cy=y;while(s){const [r,col]=inks.find(q=>q[0].test(s)),t=r.exec(s)[1];x.fillStyle=col;x.fillText(t,cx,y);cx+=x.measureText(t).width;s=s.slice(t.length)}});
    x.fillStyle='#ffca3f';x.fillRect(cx+3,cy-z*.82,z*.14,z*1.05)};
  const editor=(i,n)=>{x.fillStyle='#0a1734';x.fillRect(0,0,W,H);x.fillStyle='#122449';x.fillRect(0,0,W,62);['#ff6b5e','#ffca3f','#4fd18b'].forEach((q,k)=>{x.fillStyle=q;x.beginPath();x.arc(36+k*34,31,10,0,7);x.fill()});
    x.fillStyle='#0a1734';x.beginPath();x.roundRect(150,12,380,60,[14,14,0,0]);x.fill();x.font=font(26,500);x.textAlign='left';x.direction='ltr';x.textBaseline='middle';x.fillStyle='#dbe6ff';x.fillText(DECK[i][5],174,40);code(i,n,96,132,37)};
  const project=i=>{const d=DECK[i],im=pics[i]&&pics[i].ok||[],h=H-BAR,g=x.createLinearGradient(0,0,W,h);g.addColorStop(0,d[2]);g.addColorStop(1,`color-mix(in srgb,${d[2]} 78%,#081a3a)`);x.fillStyle=g;x.fillRect(0,0,W,H);
    if(im.length&&im[0].width>im[0].height){const m=im[0],s=W/m.width;x.drawImage(m,0,0,W,m.height*s)}
    else im.forEach((m,k)=>{const n=im.length,w=n>2?270:300,ph=w*m.height/m.width,mid=n>2?k===1:k===0,X=W/2+(k-(n-1)/2)*(w+36)-w/2,Y=mid?34:72;x.save();x.shadowColor='rgba(0,5,20,.5)';x.shadowBlur=34;x.shadowOffsetY=14;x.fillStyle='#0b1a38';x.beginPath();x.roundRect(X-8,Y-8,w+16,ph+16,34);x.fill();x.restore();x.save();x.beginPath();x.roundRect(X,Y,w,ph,27);x.clip();x.drawImage(m,X,Y,w,ph);x.restore()});
    x.fillStyle=d[2];x.fillRect(0,h,W,BAR);x.fillStyle=d[3];x.globalAlpha=.16;x.fillRect(0,h,W,3);x.globalAlpha=1;x.textBaseline='middle';x.font=font(62,700);x.direction=rtl?'rtl':'ltr';x.textAlign=rtl?'right':'left';x.fillText(d[rtl?0:1],rtl?W-44:44,h+BAR/2+3);
    /* where we are in the round */DECK.forEach((_,k)=>{const q=rtl?44+(DECK.length-1-k)*27:W-44-(DECK.length-1-k)*27;x.globalAlpha=k===i?1:.35;x.beginPath();x.arc(q,h+BAR/2,k===i?9:6,0,7);x.fill()});x.globalAlpha=1};
  const D={canvas:c,on:true,change:()=>{},at:-1},ease=t=>1-(1-t)**3;
  const slide=(i,t)=>{editor(i,1e4);const p=ease(t);x.save();x.shadowColor='rgba(0,5,20,.6)';x.shadowBlur=40;x.beginPath();x.rect(0,H*(1-p),W,H);x.fillStyle='#000';x.fill();x.shadowColor='transparent';x.clip();x.translate(0,H*(1-p));project(i);x.restore()};
  /* a moment of typing opens each round; every project then holds for two seconds */
  let i=0,mode='type',t0=0,ld=0,last=null;const HOLD=2000,OPEN=1700;
  const step=now=>{if(!t0)t0=now;const t=now-t0;if(mode==='type'){if(now-ld<42)return;ld=now;editor(0,Math.floor(Math.min(1,t/(OPEN-350))*DECK[0][6].join('\n').length));D.change();if(t>OPEN&&pics[0]&&pics[0].ok){mode='in';t0=now;last=null}return}
    if(mode==='in'){if(now-ld<30)return;ld=now;const p=Math.min(1,t/420);if(last){project(i);const e=ease(p);x.drawImage(last,-W*e*(rtl?-1:1),0,W,H);if(p<1){x.save();x.globalAlpha=.25*(1-e);x.fillStyle='#000';x.fillRect(0,0,W,H);x.restore()}}else slide(i,p);if(p===1){project(i);mode='hold';get((i+1)%DECK.length)}D.at=i;D.change();return}
    if(t<HOLD)return;const n=(i+1)%DECK.length;if(!(pics[n]&&pics[n].ok)){get(n);return}
    if(n===0){i=0;mode='type';t0=now;return}last=last||document.createElement('canvas');last.width=c.width;last.height=c.height;last.getContext('2d').drawImage(c,0,0);i=n;mode='in';t0=now};
  let raf=0;const loop=n=>{raf=0;step(n);if(D.on&&!document.hidden)raf=requestAnimationFrame(loop)};D.go=()=>{if(D.on&&!raf&&!document.hidden){t0=0;raf=requestAnimationFrame(loop)}};document.addEventListener('visibilitychange',D.go);
  editor(0,1e4);const first=get(0);if(calm)Promise.all([first,document.fonts.load(font(62,700),'مA')]).then(()=>{project(0);D.change()});else Promise.all(['500','700'].map(w=>document.fonts.load(font(62,w),'مA'))).then(D.go,D.go);
  return D};
const lap=document.createElement('div');lap.className='lap';lap.setAttribute('aria-hidden','true');lap.innerHTML='<div class="ls"></div><div class="lb"></div>';const reelTv=deck();$('.ls',lap).append(reelTv.canvas);$('.phones').append(lap);
new IntersectionObserver(e=>{reelTv.on=e[0].isIntersecting;if(!calm)reelTv.go()}).observe($('.phones'));

/* pause loops that are off screen */
const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('off',!e.isIntersecting)));$$('.phones').forEach(e=>io.observe(e));
if(!motion)return;

/* arrival: the road draws, phones and chips follow, then the words */
if(!root.classList.contains('vt')&&scrollY<200){const h=$('h1');h.innerHTML=h.textContent.trim().split(/\s+/).map(w=>`<span class="w">${w}</span>`).join(' ');
  gsap.timeline({defaults:{ease:'power4.out',duration:1.1}})
   .fromTo('.road .l',{strokeDashoffset:1},{strokeDashoffset:0,duration:1.7,ease:'power2.inOut'},0)
   .from('.me',{y:70,opacity:0},.1).from('.phones .b',{x:130,rotation:9,opacity:0},.35).from('.lap',{y:60,opacity:0},.35)
   .from('.chip',{scale:0,opacity:0,stagger:.09,duration:.9,ease:'back.out(1.8)'},.75)
   .from('h1 .w',{yPercent:60,opacity:0,stagger:.06,duration:.9},.15).from('.role,.hero .lead,.act',{y:18,opacity:0,stagger:.1,duration:.8},.45)}
if(fine){const L=[['.sky svg',-14],['.me',7],['.chip',24]].map(([s,k])=>[gsap.quickTo(s,'x',{duration:.9,ease:'power3'}),k]);$('.hero').addEventListener('pointermove',e=>{const x=e.clientX/innerWidth-.5;L.forEach(([f,k])=>f(x*k))})}

/* the opening scene in 3D, loaded once the page is readable; the pictures stay if the device cannot carry it */
const host=$('.phones'),t0=performance.now(),gl2=()=>{try{return!!document.createElement('canvas').getContext('webgl2')}catch{return false}};
if(!root.classList.contains('lite')&&!(navigator.connection&&navigator.connection.saveData)&&gl2()){const src=n=>{const i=$(n,host);return i.currentSrc||i.src},TECH={flutter:['Flutter','تطبيقات Android وiOS','Android and iOS apps'],dart:['Dart','لغة تطبيقات Flutter','the language behind my apps'],laravel:['Laravel','خوادم وواجهات API','backends and APIs'],react:['React','لوحات الإدارة والويب','dashboards and web'],firebase:['Firebase','إشعارات وبيانات لحظية','notifications and live data'],rust:['Rust','نواة التشفير في الحارس','the Al-Haris security core']};
  const boot=()=>import(new URL('hero3d.js',here).href).then(m=>m.start(host,{portrait:src('.me'),phones:[src('.b img')],screen:reelTv,
    onFail:()=>{host.classList.remove('g3');$('.gl',host)?.remove()},
    onReady:({S,laid,hit,icons,names,unit})=>{const wait=Math.max(0,1950-(performance.now()-t0)),say=document.createElement('p');say.className='tl glass';say.setAttribute('role','status');host.append(say);let sq;
      const tell=(h,ms)=>{say.innerHTML=h;say.classList.add('on');clearTimeout(sq);if(ms)sq=setTimeout(()=>say.classList.remove('on'),ms)},of=i=>`<b dir="ltr">${TECH[names[i]][0]}</b>${TECH[names[i]][rtl?1:2]}`;
      setTimeout(()=>{host.classList.add('g3');gsap.to(S,{lay:1,duration:2,ease:'power2.inOut',onUpdate:()=>laid(S.lay)});gsap.to(S,{speed:.24,delay:1.2,duration:1.6,ease:'power2.out'});setTimeout(()=>S.used||tell(rtl?'اسحب الأيقونات أو اضغط واحدة':'Drag the icons, or press one',4200),2600)},wait);
      const hero=$('.hero');if(fine){hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();S.tx=((e.clientX-r.left)/r.width-.5)*2;S.ty=((e.clientY-r.top)/r.height-.5)*2});hero.addEventListener('pointerleave',()=>{S.tx=S.ty=0})}else gsap.fromTo(S,{tx:-.55},{tx:.55,duration:5.5,ease:'sine.inOut',yoyo:true,repeat:-1});
      const jump=i=>{const c=icons[i];S.used=1;S.over=i;clearTimeout(c.q);c.q=setTimeout(()=>{if(S.over===i&&!fine)S.over=-1},3200);tell(of(i),3200);gsap.killTweensOf(c);gsap.timeline().to(c,{hop:.42,duration:.24,ease:'power2.out'}).to(c,{hop:0,duration:.7,ease:'bounce.out'});gsap.fromTo(c,{pop:0},{pop:Math.PI*2,duration:1.1,ease:'power3.out',onComplete:()=>{c.pop=0}})};
      host.addEventListener('dragstart',e=>e.preventDefault());let x0=null,m=0,t1=0;host.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button,a'))return;x0=e.clientX;m=0;t1=e.timeStamp;S.vel=0});
      addEventListener('pointermove',e=>{if(x0===null){if(fine&&S.on&&e.target.closest&&e.target.closest('.phones')){const i=hit(e.clientX,e.clientY);if(i!==S.over){S.over=i;host.classList.toggle('tap',i>=0);if(i>=0){S.used=1;tell(of(i))}else say.classList.remove('on')}}else if(fine&&S.over>=0){S.over=-1;host.classList.remove('tap');say.classList.remove('on')}return}
        const d=e.clientX-x0;m+=Math.abs(d);if(m>5){S.held=true;S.used=1;host.classList.add('drag');const a=-d/unit(),dt=Math.max(8,e.timeStamp-t1);S.ang+=a;S.vel=Math.max(-6,Math.min(6,S.vel*.6+a/dt*400))}x0=e.clientX;t1=e.timeStamp},{passive:true});
      const up=e=>{if(x0===null)return;x0=null;S.held=false;host.classList.remove('drag');if(e.type==='pointerup'&&m<=5){const i=hit(e.clientX,e.clientY);i>=0&&jump(i)}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
      ScrollTrigger.create({trigger:hero,start:'top top',end:'bottom top',onUpdate:s=>S.scroll=s.progress})}})).catch(()=>{});
  const idle=window.requestIdleCallback||(f=>setTimeout(f,200));if(document.readyState==='complete')idle(boot);else addEventListener('load',()=>idle(boot))}

/* the introduction lights up at reading pace; headings rise once */
const words=e=>{const o=[];[...e.childNodes].forEach(n=>{if(n.nodeType!==3)return;const f=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(w=>{if(!w.trim()){f.append(w);return}const s=document.createElement('span');s.className='w';s.textContent=w;o.push(s);f.append(s)});n.replaceWith(f)});return o};
gsap.fromTo($$('#about p').flatMap(words),{opacity:.3},{opacity:1,stagger:.05,ease:'none',scrollTrigger:{trigger:'#about p',start:'top 84%',end:()=>'+='+innerHeight*.62,scrub:.4}});
$$('main h2').forEach(h=>gsap.from(words(h),{yPercent:55,opacity:0,duration:.95,stagger:.06,ease:'power4.out',scrollTrigger:{trigger:h,start:'top 88%'}}));
if(fine)$$('.btn.f,.btn.o,.ct a').forEach(b=>{const x=gsap.quickTo(b,'x',{duration:.5,ease:'power3'}),y=gsap.quickTo(b,'y',{duration:.5,ease:'power3'});b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();x((e.clientX-r.left-r.width/2)*.14);y((e.clientY-r.top-r.height/2)*.22)});b.addEventListener('pointerleave',()=>{x(0);y(0)})});

/* stacking */
gsap.matchMedia().add('(min-width:901px) and (min-height:521px)',()=>{const ds=[];slots.forEach((s,i)=>{const n=slots[i+1];if(!n)return;const c=$('.card',s),d=document.createElement('div');d.className='dim';c.append(d);ds.push(d);
  gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:n,start:'top bottom',end:()=>'top '+96*R(),scrub:true,invalidateOnRefresh:true}}).fromTo(c,{scale:1},{scale:.93},0).fromTo(d,{opacity:0},{opacity:.4},0)});return()=>ds.forEach(d=>d.remove())});
slots.forEach((s,i)=>{if(i)gsap.from($$('.dev',s),{opacity:0,duration:.6,stagger:.09,scrollTrigger:{trigger:s,start:'top 65%'}});});
gsap.to('.sky svg',{yPercent:-9,rotation:7,ease:'none',scrollTrigger:{trigger:document.body,start:0,end:'max',scrub:1}});
gsap.from('.frame',{scale:.86,ease:'none',scrollTrigger:{trigger:'#about',start:'top bottom',end:'top 25%',scrub:true}});

$$('#screens .reel').forEach(r=>gsap.from($$('figure',r).slice(0,7),{y:70,opacity:0,duration:.9,stagger:.07,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:r,start:'top 86%'}}));
/* tanks fill on arrival */
tanks.forEach((s,i)=>gsap.to(s,{fill:1,duration:1.7,delay:i*.12,ease:'power3.out',scrollTrigger:{trigger:s.t,start:'top 82%'},onStart:()=>s.push(s.t.offsetWidth*.3,6,5)}));
})()
