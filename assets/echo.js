
const progress=document.createElement('div');progress.className='progress';document.body.append(progress);
function scrollLine(){progress.style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')'}
addEventListener('scroll',scrollLine,{passive:true});addEventListener('resize',scrollLine);scrollLine();
for(const host of document.querySelectorAll('.case-header h1,.profile h1,#capabilities .section-head,#about,.next')){
 const light=document.createElement('span');light.className='echo';light.setAttribute('aria-hidden','true');light.innerHTML='<canvas></canvas>';host.appendChild(light);
{
// Continuous light field. Only the gentle colour gradients need to be redrawn.
// Grain stays at display resolution and the type is always live HTML.
const canvas=light.querySelector('canvas');
const ctx=canvas.getContext('2d',{alpha:false}),motion=$('#motion');
const bands=[[0,255,255,255],[.1,255,244,236],[.29,255,200,161],[.53,255,121,60],[.75,255,75,28],[1,246,47,12]];
const palette=new Uint32Array(1025);
const curve=new Float32Array(1025);
for(let i=0;i<=1024;i++){
 const u=i/1024;
 curve[i]=Math.exp(-8*u*u);
 let n=1;
 while(bands[n][0]<u)n++;
 const a=bands[n-1],b=bands[n],v=(u-a[0])/(b[0]-a[0]);
 const ch=k=>Math.round(a[k]+(b[k]-a[k])*v);
 palette[i]=0xff000000|(ch(3)<<16)|(ch(2)<<8)|ch(1);
}
function addGrain(){
 const tile=document.createElement('canvas');
 tile.width=tile.height=192;
 const surface=tile.getContext('2d'),img=surface.createImageData(192,192);
 let seed=6582;
 for(let i=0;i<img.data.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const grey=seed>>>24;
  img.data[i]=img.data[i+1]=img.data[i+2]=grey;
  img.data[i+3]=255;
 }
 surface.putImageData(img,0,0);
 light.style.setProperty('--grain','url('+tile.toDataURL('image/webp',.85)+')');
}
addGrain();
let W,H,frame,rgba,haze,fade;
let playing=!reduced.matches, visible=false, raf=0, last=null, seconds=1.6;
let xTarget=0,yTarget=0,xMove=0,yMove=0;
function resizeLight(){
 W=canvas.width=Math.max(1,Math.min(600,Math.round(light.clientWidth*.55)));
 H=canvas.height=Math.max(1,Math.min(400,Math.round(light.clientHeight*.55)));
 frame=ctx.createImageData(W,H);
 rgba=new Uint32Array(frame.data.buffer);
 haze=new Float32Array(H);fade=new Float32Array(H);
 for(let j=0;j<H;j++){
  const y=j/H;
  haze[j]=.265*Math.exp(-(((y-.81)/.099)**2));
  const edge=Math.min(1,y*5.5,(1-y)*10);
  fade[j]=edge*edge*(3-2*edge);
 }
 drawLight(seconds);
}
function drawLight(time){
 const t=time*Math.PI*2/9.6;
 const crest=1.03-.165*Math.sin(t)+xMove*.1;
 const spread=.38+.055*Math.sin(t*2);
 const swell=.335+.11*Math.sin(t*2-.15);
 for(let i=0;i<W;i++){
  const x=i/W;
  const k=Math.exp(-(((x-crest)/spread)**2));
  const ripple=.078*Math.sin(x*6.8-t+.42)+.042*Math.sin(x*10-2*t);
  const peak=.795-swell*k-ripple+yMove*(.05+.04*k);
  const top=256/(.073+.09*k+.039*(1-x)+.021*Math.sin(5*x-t));
  const base=256/(.056+.215*k);
  const strength=.74+.265*k+.065*Math.cos(6*x-2*t);
  for(let j=0;j<H;j++){
   const d=j/H-peak;
   const value=curve[Math.min(1024,Math.round(d<0?-d*top:d*base))]*strength+haze[j];
   rgba[j*W+i]=palette[Math.round(Math.min(1,value)*fade[j]*1024)];
  }
 }
 ctx.putImageData(frame,0,0);
}
function tick(now){
 if(last===null)last=now-34;
 const dt=now-last;
 if(dt>=1000/22){
  last=now;
  const delta=Math.min(dt/1000,.1);
  seconds+=delta*.56;
  const ease=1-Math.exp(-delta*3.4);
  xMove+=(xTarget-xMove)*ease;
  yMove+=(yTarget-yMove)*ease;
  drawLight(seconds);
 }
 raf=requestAnimationFrame(tick);
}
function sync(){
 cancelAnimationFrame(raf);
 last=null;
 if(playing&&visible&&!document.hidden)raf=requestAnimationFrame(tick);
}

function refresh(){playing=motion?!motion.classList.contains('still'):!reduced.matches;sync()}
motion?.addEventListener('click',refresh);
reduced.addEventListener('change',refresh);
document.addEventListener('visibilitychange',sync);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(light);
new ResizeObserver(resizeLight).observe(light);resizeLight();refresh();
}
}
{
let overlay=document.createElement('dialog'),zoom=document.createElement('img'),close=document.createElement('button');
close.innerText='×';close.setAttribute('aria-label','关闭 / Close');overlay.append(close);
for(let im of document.querySelectorAll('.photo img')){
 const button=document.createElement('button');button.setAttribute('aria-label','放大 / Zoom · '+im.alt);im.replaceWith(button);button.append(im);
 button.onclick=()=>{document.body.append(overlay);overlay.prepend(zoom);zoom.src=im.src;zoom.alt=im.alt;overlay.showModal();close.focus()};
}
overlay.onclick=()=>overlay.close();
}
