/* ABOUT / INTERESTS + FAVORITES. Infinite 5-card slider, no dependencies. */
(() => {
  'use strict';
  const root = document.getElementById('interests-carousel');
  const data = window.PORTFOLIO_INTERESTS;
  if (!root || !Array.isArray(data) || data.length < 5) return;
  const stage = root.querySelector('.interest-stage');
  const title = root.querySelector('#interest-selected-title');
  const description = root.querySelector('#interest-selected-description');
  const category = root.querySelector('#interest-selected-category');
  const counter = root.querySelector('#interest-selected-count');
  const live = root.querySelector('#interest-live-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  const mod = (x,n) => ((x%n)+n)%n;
  const fmt = n => String(n).padStart(2,'0');
  const smooth = (a,b,v) => {const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
  const N=data.length;
  const distance = (i,p) => {
    let d=i-mod(p,N);
    if(d>N/2)d-=N;
    else if(d< -N/2)d+=N;
    return d;
  };
  const theme = () => document.documentElement.dataset.theme==='pop'?'pop':'classic';
  const cards = data.map((item,i) => {
    const el=document.createElement('button');
    el.type='button';el.className='interest-card';el.dataset.index=String(i);
    el.setAttribute('aria-label',`${item.title}を選択`);
    el.style.setProperty('--card-accent',item.accent);
    const frame=document.createElement('span');frame.className='interest-card__frame';
    const number=document.createElement('span');number.className='interest-card__number';number.textContent=fmt(i+1);
    const img=document.createElement('img');img.className='interest-card__image';
    img.src=item.images[theme()];img.alt='';img.draggable=false;
    img.loading='eager';img.decoding='async';
    const caption=document.createElement('span');caption.className='interest-card__caption';caption.textContent=item.title;
    frame.append(number,img,caption);el.append(frame);stage.append(el);
    return {el,img,item,i};
  });
  let pos=0,target=0,velocity=0,step=200,raf=0,lastTime=0,drag=null,selected=-1;
  let wheelTimer=0,dragClick=false,announce=true;

  function render(){
    cards.forEach(({el,i})=>{
      const d=distance(i,pos),a=Math.abs(d);
      if(a>2.65){el.hidden=true;el.tabIndex=-1;el.setAttribute('aria-hidden','true');return;}
      el.hidden=false;
      const focus=Math.pow(1-smooth(0,1.16,a),1.3);
      const scale=.84+.15*(1-smooth(0,2.65,a))+.31*focus;
      const fade=(1-smooth(1.92,2.65,a))*(.76+.24*(1-smooth(0,2.65,a)));
      el.style.setProperty('--focus',focus.toFixed(4));
      el.style.transform=`translate3d(${(d*step).toFixed(2)}px,${(-13*focus).toFixed(2)}px,0) scale(${scale.toFixed(4)})`;
      el.style.opacity=fade.toFixed(4);
      el.style.zIndex=String(Math.round(300-a*80));
      const active=i===mod(Math.round(pos),N);
      el.classList.toggle('is-active',active);
      el.tabIndex=active?0:-1;
      el.setAttribute('aria-hidden',String(a>2.55));
    });
    const i=mod(Math.round(pos),N);
    if(i!==selected){title.textContent=data[i].title;description.textContent=data[i].description;
      category.textContent=data[i].category;counter.textContent=`${fmt(i+1)} / ${fmt(N)}`;selected=i;}
    if(announce&&Math.abs(pos-target)<.01&&Math.abs(velocity)<.04){
      live.textContent=`${data[i].title}。${data[i].description} ${i+1} / ${N}`;announce=false;}
  }
  function measure(){
    const viewport=root.querySelector('.interest-viewport');
    const width=cards[0].el.getBoundingClientRect().width/ (parseFloat(cards[0].el.style.transform.match(/scale\(([^)]+)/)?.[1])||1);
    const area=viewport.clientWidth;
    const base=isFinite(width)&&width>0?width:226;
    step=area>710?Math.min(base*1.09,Math.max(115,(area-base*.86)/4.5))
      :Math.min(base*.97,Math.max(112,(area-base*.60)/2));
    render();
  }
  function frame(t){
    raf=0;const dt=clamp((t-(lastTime||t)||16.67)/1000,.001,.033);lastTime=t;
    if(reduced.matches){pos=target;velocity=0;}
    else{velocity+=((target-pos)*118-velocity*23)*dt;pos+=velocity*dt;
      if(Math.abs(target-pos)<.0005&&Math.abs(velocity)<.008){pos=target;velocity=0;}}
    render();
    if(pos!==target)raf=requestAnimationFrame(frame);else lastTime=0;
  }
  function animate(){if(!raf){lastTime=0;raf=requestAnimationFrame(frame);}}
  function move(delta){target=Math.round(target)+delta;announce=true;animate();}
  function choose(i){target=Math.round(pos)+distance(i,Math.round(pos));announce=true;animate();}
  root.querySelector('[data-interest-prev]').addEventListener('click',()=>move(-1));
  root.querySelector('[data-interest-next]').addEventListener('click',()=>move(1));
  stage.addEventListener('click',e=>{
    if(dragClick){dragClick=false;return;}
    const button=e.target.closest('.interest-card');if(button)choose(Number(button.dataset.index));
  });
  // Horizontal swipe and mouse drag. Vertical touch gestures remain normal page scrolling.
  stage.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:target,axis:null,moved:false,
      lastX:e.clientX,lastAt:performance.now(),speed:0};
    stage.classList.add('is-dragging');stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.axis&&Math.hypot(dx,dy)>7)drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
    if(drag.axis!=='x')return;
    drag.moved=true;if(e.cancelable)e.preventDefault();
    target=drag.from-dx/step;
    const now=performance.now(),ms=Math.max(4,now-drag.lastAt);
    drag.speed=drag.speed*.6-(e.clientX-drag.lastX)/ms*.4;
    drag.lastAt=now;drag.lastX=e.clientX;announce=true;animate();
  });
  function endDrag(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(drag.moved&&!reduced.matches)target+=clamp(drag.speed*145/step,-.78,.78);
    const moved=drag.moved;drag=null;target=Math.round(target);
    stage.classList.remove('is-dragging');
    if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);
    if(moved){dragClick=true;setTimeout(()=>{dragClick=false;},0);}
    announce=true;animate();
  }
  stage.addEventListener('pointerup',endDrag);
  stage.addEventListener('pointercancel',endDrag);
  stage.addEventListener('lostpointercapture',e=>{
    if(drag&&e.pointerId===drag.id){drag=null;target=Math.round(target);stage.classList.remove('is-dragging');animate();}
  });
  window.addEventListener('blur',()=>{if(drag){drag=null;target=Math.round(target);stage.classList.remove('is-dragging');animate();}});
  root.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}
    if(e.key==='ArrowRight'){e.preventDefault();move(1);}
  });
  // Only horizontal trackpad motion is consumed; vertical mouse wheel scrolls the page.
  root.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
    e.preventDefault();target+=e.deltaX/220;announce=true;animate();
    clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>{target=Math.round(target);animate();},140);
  },{passive:false});
  const observer=new MutationObserver(()=>{
    const name=theme();cards.forEach(({item,img})=>{if(!img.src.endsWith(item.images[name]))img.src=item.images[name];});
  });
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(measure).observe(root);
  else window.addEventListener('resize',measure,{passive:true});
  reduced.addEventListener?.('change',()=>{if(reduced.matches){target=Math.round(target);animate();}});
  measure();
})();
