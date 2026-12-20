/* Gripp's desk, lower half: the parts that are not data still move.
   Reveal on scroll, a focus that walks through the end goal, and a cell-drawn capsule bed
   that acts out the five machine jobs in step with the strip under it. */
(function(){
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const all=(s,r)=>[...(r||document).querySelectorAll(s)];

  /* 1. reveal */
  if(!calm&&"IntersectionObserver" in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12});
    [".g-end-head",".g-ec",".g-end-live>div",".gd-low .cell"].forEach(s=>all(s).forEach((el,i)=>{el.classList.add("rv");el.style.setProperty("--d",(i%5)*70+"ms");io.observe(el)}));
    all(".g-bar").forEach(el=>{el.classList.add("grow");io.observe(el)});
  }

  /* 2. headline types itself once */
  const h=document.querySelector(".g-end-head h2");
  if(h&&!calm){const full=h.textContent;h.setAttribute("aria-label",full);h.textContent="";let n=0,go=false;
    new IntersectionObserver((es,o)=>{if(es[0].isIntersecting&&!go){go=true;o.disconnect();const t=setInterval(()=>{h.textContent=full.slice(0,++n);if(n>=full.length)clearInterval(t)},55)}},{threshold:.4}).observe(h)}

  /* 3. focus walks 01 to 04 */
  const ecs=all(".g-ec"),grid=document.querySelector(".g-end-grid");
  if(ecs.length&&!calm){let k=0,hold=false;const set=i=>ecs.forEach((e,j)=>e.classList.toggle("act",j===i));
    grid.classList.add("cyc");set(0);setInterval(()=>{if(!hold){k=(k+1)%ecs.length;set(k)}},2600);
    ecs.forEach((e,i)=>{e.addEventListener("mouseenter",()=>{hold=true;k=i;set(i)});e.addEventListener("mouseleave",()=>hold=false)})}

  /* 4. capsule bed */
  const cv=document.getElementById("gLive"),steps=all(".g-end-live>div");
  if(!cv||!steps.length)return;
  const STEP=3200,N=16,x=cv.getContext("2d");
  const caps=Array.from({length:N},(_,i)=>({o:((i*7)%N)/(N-1)*2-1,row:i%2,gold:false}));
  let W=0,H=0,c=6,vis=false,t0=performance.now(),last=-1,pick=3,lock=null,flipped=false;
  function size(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);c=W<520?5:6}
  const ease=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
  const DOT=[[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[1,3],[2,3]];
  function cap(px,py,col,a){x.globalAlpha=a;x.fillStyle=col;const g=c-1;
    DOT.forEach(([i,j])=>x.fillRect(Math.round(px+(i-2)*c),Math.round(py+(j-4)*c),g,g))}
  function frame(now){
    if(!vis)return;requestAnimationFrame(frame);
    const T=now-t0,s=lock!=null?lock:Math.floor(T/STEP)%5,p=lock!=null?(now%STEP)/STEP:(T%STEP)/STEP;
    if(s!==last){last=s;steps.forEach((e,i)=>{e.classList.toggle("act",i===s);e.style.setProperty("--t",STEP+"ms")});if(s===2){pick=(pick+5)%N;flipped=false}}
    x.clearRect(0,0,W,H);const floor=H-c*2,mid=W/2;
    x.globalAlpha=.35;x.fillStyle="#3b5bb5";for(let i=0;i*c*2<W;i++)x.fillRect(i*c*2,floor+c,c-1,c-1);
    const tight=Math.min(W*.3,N*c*1.5),wide=W*.44;let f=0;if(s===3)f=ease(p);if(s===4)f=p<.3?1:1-ease((p-.3)/.7);const spread=tight+(wide-tight)*f;
    const half=N/2;
    caps.forEach((k,i)=>{
      let px=mid+k.o*spread,py=floor-k.row*c*4,col=k.gold?"#ffd27a":"#5d8cff",a=.9;
      if(s===0&&i>=half){const q=Math.min(1,Math.max(0,p*1.4*half-(i-half)));if(q<=0)return;py=-c*4+(py+c*4)*ease(q)}
      if(s===1){const cur=Math.floor(p*N);if(i===cur){col="#6fe3ff";a=1}else if(i>cur)a=.5}
      if(s===2&&i===pick){if(p<.4)py-=ease(p/.4)*(H+c*4);else{if(!flipped){flipped=true;k.gold=!k.gold}col=k.gold?"#ffd27a":"#5d8cff";py-=(1-ease((p-.4)/.6))*(H+c*4)}}
      cap(px,py,col,a)});
    if(s===3){const sx=((p*2)%1)*W;x.globalAlpha=.9;x.fillStyle="#6fe3ff";for(let j=0;j*c<H;j++)x.fillRect(Math.round(sx),j*c,c-1,c-1);x.globalAlpha=.12;x.fillRect(sx-c*8,0,c*8,H)}
    if(s===4){const e=spread,lx=mid-e-c*5,rx=mid+e+c*3;x.globalAlpha=.95;x.fillStyle="#6fe3ff";
      for(let j=0;j<5;j++){x.fillRect(lx,floor-j*c*1.5-c,c*2-1,c-1);x.fillRect(rx,floor-j*c*1.5-c,c*2-1,c-1)}
      if(p<.88){x.globalAlpha=1;x.font="10px ui-monospace,Menlo,monospace";x.fillText("PLAY PAUSED",c*2,c*3)}}
    x.globalAlpha=1}
  size();addEventListener("resize",size);
  steps.forEach((e,i)=>{e.addEventListener("mouseenter",()=>{lock=i});e.addEventListener("mouseleave",()=>{lock=null;t0=performance.now()-i*STEP})});
  if(calm){vis=true;lock=3;frame(performance.now());vis=false;steps.forEach(e=>e.classList.add("act","still"));return}
  new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v&&!vis){vis=true;size();requestAnimationFrame(frame)}else if(!v)vis=false},{threshold:.05}).observe(cv);
})();
