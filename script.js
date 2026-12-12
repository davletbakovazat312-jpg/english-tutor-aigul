const menuButton=document.querySelector('.menu');const nav=document.querySelector('#nav');menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')==='true';menuButton.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open);menuButton.textContent=open?'Меню':'Закрыть'});nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.textContent='Меню'}));
const caption=document.querySelector('.learn-caption');if(caption&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){const words=['one','two','three','four','five','six'];let step=0;caption.textContent=words[0];window.setInterval(()=>{step=(step+1)%words.length;caption.textContent=words[step]},1000)}

const gameButton=document.querySelector('.game-play');
if(gameButton){
 const screen=gameButton.closest('.screen-frame');
 const gameCaption=screen.querySelector('.game-caption');
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const timers=[];
 const clearGameTimers=()=>{timers.forEach(timer=>window.clearTimeout(timer));timers.length=0};
 const removeGamePhases=()=>screen.classList.remove('is-playing','is-greeting','is-apple','is-phrase','is-thumb','is-wave');
 const setPhase=(delay,caption,addClass,removeClasses=[])=>timers.push(window.setTimeout(()=>{
  removeClasses.forEach(className=>screen.classList.remove(className));
  if(addClass)screen.classList.add(addClass);
  gameCaption.textContent=caption;
 },delay));
 gameButton.addEventListener('click',()=>{
  clearGameTimers();removeGamePhases();
  gameButton.disabled=false;gameButton.innerHTML='<span aria-hidden="true">▶</span> Смотреть игру';
  if(reducedMotion){screen.classList.add('is-playing','is-apple','is-phrase');gameCaption.textContent='APPLE! — Яблоко! Сюжет показан без движения.';return;}
  screen.classList.add('is-playing','is-greeting');
  gameCaption.textContent='Hello! — Привет!';
  setPhase(4500,'Look! An apple — Смотри, яблоко!','is-apple',['is-greeting']);
  setPhase(9000,'APPLE! — Яблоко!','is-phrase',[]);
  setPhase(15500,'Great! — Отлично!','is-thumb',['is-phrase','is-apple']);
  setPhase(20500,'Bye-bye! — Пока!','is-wave',['is-thumb']);
  timers.push(window.setTimeout(()=>{
   removeGamePhases();gameCaption.textContent='Анимация закончилась. Нажмите «Смотреть игру» ещё раз.';
   gameButton.disabled=false;gameButton.innerHTML='<span aria-hidden="true">▶</span> Смотреть игру';
  },27000));
 });
}

const mapPanel=document.querySelector('.map-visual');
if(mapPanel){
 const mapPins=[...mapPanel.querySelectorAll('.map-pin')];
 const thought=mapPanel.querySelector('.map-thought');
 const thoughtMeta=thought.querySelector('.thought-meta');
 const thoughtTime=thought.querySelector('.thought-time-value');
 const thoughtStage=thought.querySelector('.thought-stage');
 const thoughtTitle=thought.querySelector('.thought-title');
 const thoughtText=thought.querySelector('.thought-text');
 const questCar=mapPanel.querySelector('.quest-car');
 const routeSvg=mapPanel.querySelector('.map-route');
 const routePath=mapPanel.querySelector('.map-route-path');
 const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let selectedPin=null,lastAutoPin=null,manualSelection=false,raf=0,startTime=null,visible=false;
 const closeStageThought=()=>{thought.hidden=true;mapPins.forEach(pin=>{pin.classList.remove('is-active');pin.setAttribute('aria-expanded','false')});selectedPin=null};
 const placeThought=(pin)=>{
  if(!pin)return;
  const mapRect=mapPanel.getBoundingClientRect(),pad=12;
  thought.dataset.side='below';
  thought.style.left=`${pad}px`;
  thought.style.top=`${mapRect.height+12}px`;
  thought.style.setProperty('--pointer-length','0px');
  mapPanel.style.marginBottom='248px';
 };
 const openStageThought=(pin)=>{
  if(!pin)return;
  mapPins.forEach(item=>{item.classList.toggle('is-active',item===pin);item.setAttribute('aria-expanded',String(item===pin))});
  selectedPin=pin;thoughtStage.textContent=`ЭТАП ${String(Number(pin.dataset.stage)+1).padStart(2,'0')}`;thoughtTime.textContent=pin.dataset.time;
  thoughtTitle.textContent=pin.dataset.title;thoughtText.textContent=pin.dataset.copy;thought.hidden=false;
  requestAnimationFrame(()=>placeThought(pin));
 };
 mapPanel.style.marginBottom='248px';
 mapPins.forEach(pin=>pin.addEventListener('click',()=>{
  manualSelection=true;
  if(selectedPin===pin){lastAutoPin=pin;return}
  openStageThought(pin);lastAutoPin=pin;
 }));
 openStageThought(mapPins[0]);lastAutoPin=mapPins[0];
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!thought.hidden){const pin=selectedPin;closeStageThought();lastAutoPin=pin;pin?.focus()}});
 window.addEventListener('resize',()=>{if(selectedPin&&!thought.hidden)placeThought(selectedPin)});
 if(questCar&&routeSvg&&routePath&&!reduceMotion&&'IntersectionObserver'in window){
  const duration=32000,pathLength=routePath.getTotalLength();
  const animateCar=now=>{
   raf=0;if(!visible)return;
   if(startTime===null){
    startTime=now;
    const firstPin=mapPins[0],endPin=mapPins[mapPins.length-1],mapRect=mapPanel.getBoundingClientRect(),firstRect=firstPin.getBoundingClientRect(),endRect=endPin.getBoundingClientRect();
    const firstX=firstRect.left+firstRect.width/2-mapRect.left,firstY=firstRect.top+firstRect.height/2-mapRect.top;
    window.mapCarStartDistance=0;
    for(let d=0;d<pathLength;d+=.25){const p=routePath.getPointAtLength(d);const px=p.x*mapRect.width/100,py=p.y*mapRect.height/100;if(Math.hypot(px-firstX,py-firstY)>=64){window.mapCarStartDistance=d;break}}
    const endX=endRect.left+endRect.width/2-mapRect.left,endY=endRect.top+endRect.height/2-mapRect.top;
    window.mapCarStopDistance=pathLength;
    for(let d=pathLength;d>0;d-=.25){const p=routePath.getPointAtLength(d);const px=p.x*mapRect.width/100,py=p.y*mapRect.height/100;if(Math.hypot(px-endX,py-endY)>=72){window.mapCarStopDistance=d;break}}
   }
   const phase=((now-startTime)%duration)/duration*Math.PI*2;
   const progress=(1-Math.cos(phase))/2,direction=Math.sin(phase)>=0?1:-1;
   const distance=pathLength*progress,point=routePath.getPointAtLength(distance);
   const displayDistance=Math.max(window.mapCarStartDistance||0,Math.min(distance,window.mapCarStopDistance||pathLength));
   const displayPoint=routePath.getPointAtLength(displayDistance);
   let sampleDistance=Math.max(0,Math.min(window.mapCarStopDistance||pathLength,displayDistance+direction*.35));
   let sample=routePath.getPointAtLength(sampleDistance);
   if(Math.abs(sample.x-displayPoint.x)+Math.abs(sample.y-displayPoint.y)<.001){sample=routePath.getPointAtLength(Math.max(0,displayDistance-.35))}
   const dx=(sample.x-displayPoint.x)*routeSvg.clientWidth/100,dy=(sample.y-displayPoint.y)*routeSvg.clientHeight/100;
   questCar.style.left=`${displayPoint.x}%`;questCar.style.top=`${displayPoint.y}%`;
   questCar.style.transform=`translate(-50%,-50%) rotate(${Math.atan2(dy,dx)*180/Math.PI}deg) translateY(-30%)`;
   let nearest=null,nearestDistance=Infinity;
   for(const pin of mapPins){const x=parseFloat(pin.style.left||getComputedStyle(pin).left)/mapPanel.clientWidth*100;const y=parseFloat(pin.style.top||getComputedStyle(pin).top)/mapPanel.clientHeight*100;const delta=Math.hypot(point.x-x,point.y-y);if(delta<nearestDistance){nearestDistance=delta;nearest=pin}}
   if(!manualSelection&&nearestDistance<6.5&&nearest!==lastAutoPin){openStageThought(nearest);lastAutoPin=nearest}
   raf=requestAnimationFrame(animateCar);
  };  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!raf){startTime=null;raf=requestAnimationFrame(animateCar)}else if(!visible){cancelAnimationFrame(raf);raf=0;startTime=null}},{threshold:.01});
  observer.observe(mapPanel);
 }
}
const demoBookingForm=document.querySelector("#trial-form");
if(demoBookingForm){demoBookingForm.addEventListener("submit",event=>{event.preventDefault();const status=document.querySelector("#form-status");if(status)status.textContent="Заявка не отправлена: форма демонстрационная. Напишите Айгуль в сообщество ВКонтакте."})}

// Keep the opened FAQ question at its original viewport position while its answer expands.
const faqList=document.querySelector(".faq-new .faq-list");
if(faqList){
 let pendingFaqOpen=null;
 faqList.addEventListener("click",event=>{
  const summary=event.target instanceof Element?event.target.closest("summary"):null;
  if(!summary)return;
  const details=summary.closest("details");
  if(!details||details.open)return;
  pendingFaqOpen={summary,top:summary.getBoundingClientRect().top};
 },true);
 faqList.addEventListener("toggle",event=>{
  const details=event.target,pending=pendingFaqOpen;
  if(!(details instanceof HTMLDetailsElement)||!details.open||!pending||!details.contains(pending.summary))return;
  pendingFaqOpen=null;
  const deadline=performance.now()+320;
  const restoreQuestionPosition=()=>{
   const delta=pending.summary.getBoundingClientRect().top-pending.top;
   if(Math.abs(delta)>1){
    const root=document.documentElement,previousBehavior=root.style.scrollBehavior;
    root.style.scrollBehavior="auto";
    window.scrollTo(window.scrollX,window.scrollY+delta);
    root.style.scrollBehavior=previousBehavior;
   }
   if(performance.now()<deadline)requestAnimationFrame(restoreQuestionPosition);
  };
  requestAnimationFrame(restoreQuestionPosition);
 },true);
}
