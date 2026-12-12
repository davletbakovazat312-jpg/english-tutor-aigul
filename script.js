const menuButton=document.querySelector('.menu');const nav=document.querySelector('#nav');menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')==='true';menuButton.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open);menuButton.textContent=open?'Меню':'Закрыть'});nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.textContent='Меню'}));
const caption=document.querySelector('.learn-caption');if(caption&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){const words=['one','two','three','four','five','six'];let step=0;caption.textContent=words[0];window.setInterval(()=>{step=(step+1)%words.length;caption.textContent=words[step]},1000)}

const gameButton=document.querySelector('.game-play');if(gameButton){const screen=gameButton.closest('.screen-frame');const gameCaption=screen.querySelector('.game-caption');let phraseTimer,finishTimer;const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;const speakEnglish=(line)=>{if('speechSynthesis'in window){window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(line);utterance.lang='en-US';utterance.rate=.86;window.speechSynthesis.speak(utterance)}};gameButton.addEventListener('click',()=>{window.clearTimeout(phraseTimer);window.clearTimeout(finishTimer);if('speechSynthesis'in window)window.speechSynthesis.cancel();gameButton.disabled=true;gameButton.innerHTML='<span aria-hidden="true">▶</span> Слушаем…';screen.classList.remove('is-phrase');screen.classList.add('is-playing','is-apple');gameCaption.textContent='Apple — Яблоко';speakEnglish('Apple.');phraseTimer=window.setTimeout(()=>{screen.classList.remove('is-apple');screen.classList.add('is-phrase');gameCaption.textContent='I like apples — Я люблю яблоки';speakEnglish('I like apples.');},1600);finishTimer=window.setTimeout(()=>{screen.classList.remove('is-playing','is-phrase','is-apple');gameCaption.textContent='Нажмите Play, чтобы повторить';gameButton.disabled=false;gameButton.innerHTML='<span aria-hidden="true">↻</span> Play ещё раз';},4300)})}

const mapPanel=document.querySelector('.map-visual');
if(mapPanel){
 const mapPins=[...mapPanel.querySelectorAll('.map-pin')];
 const thought=mapPanel.querySelector('.map-thought');
 const thoughtMeta=thought.querySelector('.thought-meta');
 const thoughtStage=thought.querySelector('.thought-stage');
 const thoughtIcon=thought.querySelector('.thought-icon');
 const thoughtTitle=thought.querySelector('.thought-title');
 const thoughtText=thought.querySelector('.thought-text');
 const questCar=mapPanel.querySelector('.quest-car');
 const routeSvg=mapPanel.querySelector('.map-route');
 const routePath=mapPanel.querySelector('.map-route-path');
 const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let selectedPin=null,lastAutoPin=null,raf=0,startTime=null,visible=false;
 const closeStageThought=()=>{thought.hidden=true;mapPins.forEach(pin=>{pin.classList.remove('is-active');pin.setAttribute('aria-expanded','false')});selectedPin=null};
 const placeThought=(pin)=>{
  const mapRect=mapPanel.getBoundingClientRect(),pinRect=pin.getBoundingClientRect();
  const width=thought.offsetWidth,height=thought.offsetHeight,pad=10,gap=16;
  const pinX=pinRect.left+pinRect.width/2-mapRect.left,pinY=pinRect.top+pinRect.height/2-mapRect.top;
  const clamp=(value,max)=>Math.max(pad,Math.min(max-pad,value));
  const candidates=[
   {left:pad,top:pad},{left:mapRect.width-width-pad,top:pad},
   {left:pad,top:mapRect.height-height-pad},{left:mapRect.width-width-pad,top:mapRect.height-height-pad},
   {left:pinX+gap,top:pinY-height/2},{left:pinX-width-gap,top:pinY-height/2},
   {left:pinX-width/2,top:pinY-height-gap},{left:pinX-width/2,top:pinY+gap}
  ].map(point=>({left:clamp(point.left,mapRect.width-width),top:clamp(point.top,mapRect.height-height)}));
  const samples=Array.from({length:80},(_,i)=>routePath.getPointAtLength(routePath.getTotalLength()*i/79));
  const scaleX=routeSvg.clientWidth/100,scaleY=routeSvg.clientHeight/100;
  const score=rect=>{
   const hitRoute=samples.reduce((hits,point)=>{
    const x=point.x*scaleX,y=point.y*scaleY;
    return hits+(x>=rect.left-12&&x<=rect.left+width+12&&y>=rect.top-12&&y<=rect.top+height+12?1:0);
   },0);
   const overlaps=mapPins.filter(item=>item!==pin).filter(item=>{
    const box=item.getBoundingClientRect(),x=box.left+box.width/2-mapRect.left,y=box.top+box.height/2-mapRect.top;
    return x>=rect.left-24&&x<=rect.left+width+24&&y>=rect.top-24&&y<=rect.top+height+24;
   }).length;
   const carBox=questCar?.getBoundingClientRect(),carHit=carBox&&carBox.width>0&&carBox.right>mapRect.left+rect.left&&carBox.left<mapRect.left+rect.left+width&&carBox.bottom>mapRect.top+rect.top&&carBox.top<mapRect.top+rect.top+height;
   const dx=Math.max(rect.left-pinX,0,pinX-(rect.left+width)),dy=Math.max(rect.top-pinY,0,pinY-(rect.top+height));
   return hitRoute*4+overlaps*100+(carHit?500:0)+Math.hypot(dx,dy)*.08;
  };
  const best=candidates.reduce((chosen,item)=>score(item)<score(chosen)?item:chosen,candidates[0]);
  const anchorX=Math.max(best.left+12,Math.min(best.left+width-12,pinX));
  const anchorY=Math.max(best.top+12,Math.min(best.top+height-12,pinY));
  const dx=pinX-anchorX,dy=pinY-anchorY;
  thought.dataset.side=pinX<best.left?'right':pinX>best.left+width?'left':pinY<best.top?'bottom':'top';
  thought.style.left=`${best.left}px`;thought.style.top=`${best.top}px`;
  thought.style.setProperty('--pointer-x',`${anchorX-best.left}px`);
  thought.style.setProperty('--pointer-y',`${anchorY-best.top}px`);
  thought.style.setProperty('--pointer-length',`${Math.hypot(dx,dy)}px`);
  thought.style.setProperty('--pointer-angle',`${Math.atan2(dy,dx)}rad`);
 };
 const openStageThought=(pin)=>{
  if(!pin)return;
  mapPins.forEach(item=>{item.classList.toggle('is-active',item===pin);item.setAttribute('aria-expanded',String(item===pin))});
  selectedPin=pin;thoughtStage.textContent=`ЭТАП ${String(Number(pin.dataset.stage)+1).padStart(2,'0')}`;thoughtMeta.textContent=pin.dataset.time;
  thoughtIcon.textContent=['☀','✦','“','★'][Number(pin.dataset.stage)]||'✦';thoughtTitle.textContent=pin.dataset.title;thoughtText.textContent=pin.dataset.copy;thought.hidden=false;
  requestAnimationFrame(()=>placeThought(pin));
 };
 mapPins.forEach(pin=>pin.addEventListener('click',()=>{
  if(selectedPin===pin){closeStageThought();lastAutoPin=pin;return}
  openStageThought(pin);lastAutoPin=pin;
 }));
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!thought.hidden){const pin=selectedPin;closeStageThought();lastAutoPin=pin;pin?.focus()}});
 window.addEventListener('resize',()=>{if(selectedPin&&!thought.hidden)placeThought(selectedPin)});
 if(questCar&&routeSvg&&routePath&&!reduceMotion&&'IntersectionObserver'in window){
  const duration=24000,pathLength=routePath.getTotalLength();
  const animateCar=now=>{
   raf=0;if(!visible)return;if(startTime===null)startTime=now;
   const phase=((now-startTime)%duration)/duration*Math.PI*2;
   const progress=(1-Math.cos(phase))/2,direction=Math.sin(phase)>=0?1:-1;
   const distance=pathLength*progress,point=routePath.getPointAtLength(distance);
   const sample=routePath.getPointAtLength(Math.max(0,Math.min(pathLength,distance+direction*.35)));
   const dx=(sample.x-point.x)*routeSvg.clientWidth/100,dy=(sample.y-point.y)*routeSvg.clientHeight/100;
   questCar.style.left=`${point.x}%`;questCar.style.top=`${point.y}%`;
   questCar.style.transform=`translate(-50%,-50%) rotate(${Math.atan2(dy,dx)*180/Math.PI}deg)`;
   let nearest=null,nearestDistance=Infinity;
   for(const pin of mapPins){const x=parseFloat(pin.style.left||getComputedStyle(pin).left)/mapPanel.clientWidth*100;const y=parseFloat(pin.style.top||getComputedStyle(pin).top)/mapPanel.clientHeight*100;const delta=Math.hypot(point.x-x,point.y-y);if(delta<nearestDistance){nearestDistance=delta;nearest=pin}}
   if(nearestDistance<6.5&&nearest!==lastAutoPin){openStageThought(nearest);lastAutoPin=nearest}
   raf=requestAnimationFrame(animateCar);
  };
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!raf){startTime=null;raf=requestAnimationFrame(animateCar)}else if(!visible){cancelAnimationFrame(raf);raf=0;startTime=null}},{threshold:.01});
  observer.observe(mapPanel);
 }
}
const demoBookingForm=document.querySelector("#trial-form");
if(demoBookingForm){demoBookingForm.addEventListener("submit",event=>{event.preventDefault();const status=document.querySelector("#form-status");if(status)status.textContent="Заявка не отправлена: форма демонстрационная. Напишите Айгуль в сообщество ВКонтакте."})}

