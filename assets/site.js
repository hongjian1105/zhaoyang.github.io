const $=s=>document.querySelector(s), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const titleZh=document.title,langs=Array.from(document.querySelectorAll('[data-lang]'));
function language(code){
 const en=code==='en';
 document.documentElement.lang=en?'en':'zh-CN';
 document.title=en?document.body.dataset.title:titleZh;
 langs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===code));
 for(const a of document.querySelectorAll('a[href$=".pdf"],a[href*=".html"]')){
  const href=a.getAttribute('href');
  if(a.hasAttribute('data-cv')){a.href='assets/docs/chen-'+code+'.pdf';continue}
  if(/^https?:/i.test(href))continue;
  const [file,hash]=href.split('#');
  a.setAttribute('href',file.split('?')[0]+(en?'?lang=en':'')+(hash?'#'+hash:''));
 }
 window.refreshMotion?.();
}
language(new URLSearchParams(location.search).get('lang')==='en'?'en':'zh');
for(const b of langs)b.onclick=()=>{
 const uri=new URL(location.href);
 if(b.dataset.lang==='en')uri.searchParams.set('lang','en');else uri.searchParams.delete('lang');
 language(b.dataset.lang);
 try{history.replaceState(history.state,'',uri)}catch{}
};
const opening=$('.opening');
if(opening){
 const head=$('.display'),line=head.firstElementChild;
 function fit(){
 const mobile=matchMedia('(max-width:670px)').matches;
 line.innerHTML=mobile?'ZHAOYANG <span>CHEN</span>':'ZHAOYANG CHEN';
 const font=getComputedStyle(head),probe=document.createElement('canvas').getContext('2d');
 const spacing=parseFloat(font.letterSpacing)/parseFloat(font.fontSize);
 probe.font='700 500px '+font.fontFamily;
 const str=mobile?'ZHAOYANG':'ZHAOYANG CHEN',ink=probe.measureText(str);
 const w=ink.actualBoundingBoxLeft+ink.actualBoundingBoxRight+500*(spacing*(str.length-1)+(mobile?0:.026));
 const size=$('.intro').clientWidth*499/w;
 head.style.fontSize=size+'px';line.style.marginLeft=ink.actualBoundingBoxLeft/500+'em';
 }
 fit();document.fonts.ready.then(fit);window.addEventListener('resize',fit);
 const fmt=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Asia/Shanghai'});
 const now=()=>$('time').textContent=fmt.format(new Date());now();setInterval(now,1000);
 const slides=Array.from(document.querySelectorAll('.stage>div'));
 let current=0;
 const shift=d=>{current=(current+d+slides.length)%slides.length;slides.forEach((el,i)=>el.hidden=i!==current);$('.switch span').textContent='0'+(current+1)+' / 03'};
 document.querySelectorAll('.switch button').forEach((el,i)=>el.onclick=()=>shift(i?1:-1));
 let start;
 $('.stage').addEventListener('touchstart',e=>start=e.touches[0]);
 $('.stage').addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-start.clientX;if(Math.abs(dx)>60&&Math.abs(e.changedTouches[0].clientY-start.clientY)<50)shift(dx<0?1:-1)});
 for(const group of document.querySelectorAll('details[name]'))group.addEventListener('toggle',()=>{if(group.open&&group.getBoundingClientRect().top<0)group.scrollIntoView({block:'start'})});
}
{
 const modal=document.querySelector('#artview');
 if(modal){
 let active=null;
 const find=(el,q)=>el.querySelector(q);
 const bind=(root,fn)=>{root.querySelectorAll('.controls button').forEach((btn,i)=>btn.onclick=()=>fn(i?1:-1))};
 const swipe=(el,move)=>{let start;
 el.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
 el.addEventListener('touchend',e=>{if(!start||e.touches.length)return;
 const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
 if(Math.abs(dx)>58&&Math.abs(dy)<45){if(e.cancelable)e.preventDefault();move(dx>0?-1:1)}start=null})};
 document.querySelectorAll('.collection').forEach(c=>{
 const frames=[...c.querySelectorAll('figure')];let n=0;
 function show(step){
 n=(n+step+frames.length)%frames.length;
 frames.forEach((f,i)=>f.hidden=n!==i);
 const frame=frames[n],image=find(frame,'img'),num='0'+(n+1)+' / 0'+frames.length;
 find(c,'.controls span').textContent=num;
 if(active===show){
 find(modal,'strong').textContent=find(c,'h4').textContent;
 find(modal,'img').src=image.src;find(modal,'img').alt=image.alt;
 find(modal,'.viewtext').innerHTML=find(frame,'figcaption').innerHTML;
 find(modal,'.controls span').textContent=num
 }
 }
 bind(c,show);swipe(find(c,'.art'),show);
 frames.forEach(f=>find(f,'button').onclick=()=>{active=show;show(0);modal.showModal()});
 modal.addEventListener('close',()=>{if(active===show){active=null;find(frames[n],'button').focus({preventScroll:true})}})
 });
 bind(modal,d=>active?.(d));swipe(find(modal,'img'),d=>active?.(d));
 find(modal,'.closeview').onclick=()=>modal.close();
 modal.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();active(e.key==='ArrowRight'?1:-1)}})
 }
}