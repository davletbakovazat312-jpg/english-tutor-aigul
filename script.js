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
 const thoughtTime=thought?.querySelector('.thought-time-value');
 const thoughtStage=thought?.querySelector('.thought-stage');
 const thoughtTitle=thought?.querySelector('.thought-title');
 const thoughtText=thought?.querySelector('.thought-text');
 const questCar=mapPanel.querySelector('.quest-car');
 const routeSvg=mapPanel.querySelector('.map-route');
 const routePath=mapPanel.querySelector('.map-route-path');
 const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let selectedPin=null,activeZonePin=null,manualUntil=0,raf=0,startTime=null,elapsedBeforePause=0,visible=false;
 let carStartDistance=0,carStopDistance=0,pinStops=[],pinWindows=[],metricsReady=false,resizeTimer=0;

 const closeStageThought=()=>{
  thought.hidden=true;
  mapPins.forEach(pin=>{pin.classList.remove('is-active');pin.setAttribute('aria-expanded','false')});
  selectedPin=null;
 };
 const placeThought=()=>{
  const mapRect=mapPanel.getBoundingClientRect();
  thought.dataset.side='below';
  thought.style.left='12px';
  thought.style.top=(mapRect.height+12)+'px';
  thought.style.setProperty('--pointer-length','0px');
  mapPanel.style.marginBottom='248px';
 };
 const openStageThought=(pin)=>{
  if(!pin)return;
  mapPins.forEach(item=>{item.classList.toggle('is-active',item===pin);item.setAttribute('aria-expanded',String(item===pin))});
  selectedPin=pin;
  thoughtStage.textContent='ЭТАП '+String(Number(pin.dataset.stage)+1).padStart(2,'0');
  thoughtTime.textContent=pin.dataset.time;
  thoughtTitle.textContent=pin.dataset.title;
  thoughtText.textContent=pin.dataset.copy;
  thought.hidden=false;
  if(!reduceMotion&&typeof thought.animate==='function'){
   thought.animate([
    {opacity:0,transform:'translateY(calc(-50% + 7px)) scale(.985)'},
    {opacity:1,transform:'translateY(-50%) scale(1)'}
   ],{duration:230,easing:'cubic-bezier(.2,.7,.25,1)'});
  }
  requestAnimationFrame(placeThought);
 };
 mapPanel.style.marginBottom='248px';
 mapPins.forEach(pin=>pin.addEventListener('click',()=>{
  manualUntil=performance.now()+6500;
  openStageThought(pin);
 }));
 openStageThought(mapPins[0]);
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!thought.hidden){
   const pin=selectedPin;
   closeStageThought();
   manualUntil=performance.now()+6500;
   pin?.focus();
  }
 });

 const refreshRouteMetrics=pathLength=>{
  const routeRect=routeSvg.getBoundingClientRect();
  if(!routeRect.width||!routeRect.height)return;
  pinStops=mapPins.map(pin=>{
   const pinRect=pin.getBoundingClientRect();
   const targetX=((pinRect.left+pinRect.width/2-routeRect.left)/routeRect.width)*100;
   const targetY=((pinRect.top+pinRect.height/2-routeRect.top)/routeRect.height)*100;
   let closestAlong=0,closestPixels=Infinity;
   for(let d=0;d<=pathLength;d+=.5){
    const point=routePath.getPointAtLength(Math.min(d,pathLength));
    const dx=(point.x-targetX)*routeRect.width/100;
    const dy=(point.y-targetY)*routeRect.height/100;
    const pixels=Math.hypot(dx,dy);
    if(pixels<closestPixels){closestPixels=pixels;closestAlong=d}
   }
   return {pin,distance:closestAlong};
  });
  const ordered=[...pinStops].sort((a,b)=>a.distance-b.distance);
  const gaps=ordered.slice(1).map((item,index)=>item.distance-ordered[index].distance).filter(gap=>gap>0);
  const minGap=gaps.length?Math.min(...gaps):pathLength/Math.max(1,mapPins.length);
  const baseWindow=Math.min(pathLength*.025,minGap*.3);

  const routeBounds=routeSvg.getBoundingClientRect();
  const firstRect=mapPins[0].getBoundingClientRect();
  const lastRect=mapPins[mapPins.length-1].getBoundingClientRect();
  const firstX=firstRect.left+firstRect.width/2-routeBounds.left;
  const firstY=firstRect.top+firstRect.height/2-routeBounds.top;
  carStartDistance=0;
  for(let d=0;d<=pathLength;d+=.25){
   const point=routePath.getPointAtLength(Math.min(d,pathLength));
   if(Math.hypot(point.x*routeBounds.width/100-firstX,point.y*routeBounds.height/100-firstY)>=64){carStartDistance=d;break}
  }
  const lastX=lastRect.left+lastRect.width/2-routeBounds.left;
  const lastY=lastRect.top+lastRect.height/2-routeBounds.top;
  carStopDistance=pathLength;
  for(let d=pathLength;d>0;d-=.25){
   const point=routePath.getPointAtLength(Math.max(0,d));
   if(Math.hypot(point.x*routeBounds.width/100-lastX,point.y*routeBounds.height/100-lastY)>=72){carStopDistance=d;break}
  }
  pinWindows=pinStops.map((stop,index)=>{
   let windowSize=baseWindow;
   if(index===0)windowSize=Math.max(windowSize,carStartDistance-stop.distance+1);
   if(index===pinStops.length-1)windowSize=Math.max(windowSize,stop.distance-carStopDistance+1);
   return Math.max(0,windowSize);
  });
  metricsReady=true;
 };

 window.addEventListener('resize',()=>{
  if(selectedPin&&!thought.hidden)placeThought();
  if(questCar&&routePath){
   window.clearTimeout(resizeTimer);
   resizeTimer=window.setTimeout(()=>{
    metricsReady=false;
    refreshRouteMetrics(routePath.getTotalLength());
   },120);
  }
 });

 if(questCar&&routeSvg&&routePath&&!reduceMotion&&'IntersectionObserver'in window){
  const duration=32000,pathLength=routePath.getTotalLength();
  const animateCar=now=>{
   raf=0;
   if(!visible)return;
   if(startTime===null)startTime=now-elapsedBeforePause;
   if(!metricsReady)refreshRouteMetrics(pathLength);

   const phase=((now-startTime)%duration)/duration*Math.PI*2;
   const progress=(1-Math.cos(phase))/2;
   const direction=Math.sin(phase)>=0?1:-1;
   const logicalDistance=pathLength*progress;
   const displayDistance=Math.max(carStartDistance,Math.min(logicalDistance,carStopDistance));
   const displayPoint=routePath.getPointAtLength(displayDistance);
   const sampleDistance=Math.max(0,Math.min(carStopDistance,displayDistance+direction*.35));
   let sample=routePath.getPointAtLength(sampleDistance);
   if(Math.abs(sample.x-displayPoint.x)+Math.abs(sample.y-displayPoint.y)<.001){
    sample=routePath.getPointAtLength(Math.max(0,displayDistance-.35));
   }
   const dx=(sample.x-displayPoint.x)*routeSvg.clientWidth/100;
   const dy=(sample.y-displayPoint.y)*routeSvg.clientHeight/100;
   questCar.style.left=displayPoint.x+'%';
   questCar.style.top=displayPoint.y+'%';
   questCar.style.transform='translate(-50%,-50%) rotate('+Math.atan2(dy,dx)*180/Math.PI+'deg) translateY(-30%)';

   const zoneIndex=pinStops.findIndex((stop,index)=>Math.abs(displayDistance-stop.distance)<=pinWindows[index]);
   const nextZone=zoneIndex<0?null:pinStops[zoneIndex].pin;
   if(nextZone!==activeZonePin){
    activeZonePin=nextZone;
    if(nextZone&&performance.now()>=manualUntil&&(selectedPin!==nextZone||thought.hidden))openStageThought(nextZone);
   }
   raf=requestAnimationFrame(animateCar);
  };
  const observer=new IntersectionObserver(entries=>{
   visible=entries[0].isIntersecting;
   if(visible&&!raf){
    if(!metricsReady)refreshRouteMetrics(pathLength);
    if(startTime===null)startTime=performance.now()-elapsedBeforePause;
    raf=requestAnimationFrame(animateCar);
   }else if(!visible&&raf){
    elapsedBeforePause=startTime===null?elapsedBeforePause:performance.now()-startTime;
    cancelAnimationFrame(raf);
    raf=0;
    startTime=null;
   }
  },{threshold:.01});
  observer.observe(mapPanel);
 }
}
const demoBookingForm=document.querySelector("#trial-form");
if(demoBookingForm){demoBookingForm.addEventListener("submit",event=>{event.preventDefault();const status=document.querySelector("#form-status");if(status)status.textContent="Заявка не отправлена: форма демонстрационная. Напишите Айгуль в сообщество ВКонтакте."})}

