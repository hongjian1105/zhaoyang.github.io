const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// Fit by measured ink bounds. Native letter shapes and aspect ratios are unchanged.
function typeset(){
 const element=$('.display'),span=element.firstElementChild;
 const font=getComputedStyle(element),probe=document.createElement('canvas').getContext('2d');
 const spacing=parseFloat(font.letterSpacing)/parseFloat(font.fontSize);
 probe.font='700 500px '+font.fontFamily;
 const ink=probe.measureText(span.textContent);
 const w=ink.actualBoundingBoxLeft+ink.actualBoundingBoxRight+500*(spacing*(span.textContent.length-1)+.026);
 const root=document.documentElement.style;
 root.setProperty('--factor',499/w);
 root.setProperty('--offset',ink.actualBoundingBoxLeft/500+'em');
}
typeset();
document.fonts.ready.then(typeset);
matchMedia('(max-width:700px)').addEventListener('change',typeset);

const chinese=document.title;
const langs=Array.from(document.querySelectorAll('[data-lang]'));
function language(code){
 const en=code==='en';
 document.documentElement.lang=en?'en':'zh-CN';
 document.title=en?document.body.dataset.title:chinese;
 langs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===code));
 for(const a of document.querySelectorAll('a[href*=".html"],a[data-cv]')){
  if(a.hasAttribute('data-cv')){
   a.href=a.getAttribute('href').replace(/chen-(zh|en).pdf/,'chen-'+code+'.pdf');continue;
  }
  const [file,hash]=a.getAttribute('href').split('#');
  a.setAttribute('href',file.split('?')[0]+(en?'?lang=en':'')+(hash?'#'+hash:''));
 }
 if(window.refreshMotion)window.refreshMotion();
}
language(new URLSearchParams(location.search).get('lang')==='en'?'en':'zh');
for(const b of langs)b.onclick=()=>{
 const uri=new URL(location.href);
 if(b.dataset.lang==='en')uri.searchParams.set('lang','en');else uri.searchParams.delete('lang');
 language(b.dataset.lang);
 try{history.replaceState(history.state,'',uri)}catch{}
};
for (const item of document.querySelectorAll('details[name]'))item.addEventListener('toggle',()=>{
 if(item.open)for(const other of document.getElementsByName(item.name))if(other!==item)other.open=false;
});
function revealFragment(){
 const dest=document.getElementById(location.hash.slice(1));
 if(!dest)return;
 if(dest.matches('details')){
  for(let p=dest;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
  requestAnimationFrame(()=>dest.scrollIntoView({block:'center'}));
 }
}
revealFragment();
window.addEventListener('hashchange',revealFragment);
for(const a of document.querySelectorAll('.brandlink'))a.addEventListener('click',()=>{
 try{history.replaceState(history.state,'','#'+a.closest('details').id)}catch{}
});
for(const target of document.querySelectorAll('[data-copy]')){
 const address=document.querySelector('.email');
 target.hidden=false;
 target.onclick=async()=>{
  try{await navigator.clipboard.writeText(address.textContent.trim())}
  catch{
   const range=document.createRange(),sel=window.getSelection();
   range.selectNodeContents(address.firstChild);sel.removeAllRanges();sel.addRange(range);
   if(!document.execCommand('copy'))return;
   sel.removeAllRanges();
  }
  target.classList.add('done');setTimeout(()=>target.classList.remove('done'),1600)
 };
}

const ruler=document.getElementById('ruler');
function showGrid(show){
 ruler.hidden=!show;
 if(show)ruler.innerHTML='<i></i>'.repeat(+getComputedStyle(ruler).getPropertyValue('--n'));
}
document.addEventListener('keydown',event=>{
 if(!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.repeat&&event.key.toLowerCase()==='g')showGrid(ruler.hidden);
 if(event.key==='Escape') showGrid(false);
});
window.addEventListener('resize',()=>{if(!ruler.hidden)showGrid(true)});

