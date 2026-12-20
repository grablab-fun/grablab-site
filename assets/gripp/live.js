/* Gripp's desk, lower half: the parts that are not data still move.
   Reveal on scroll, a focus that walks through the end goal, and five small cell-drawn scenes,
   one above each machine job, so the picture always sits on the sentence it explains. */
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

  /* 4. one scene per machine job */
  const steps=all(".g-end-live>div");if(!steps.length)return;
  const STEP=3400,N=8,C=5,BLUE="#5d8cff",EYE="#6fe3ff",GOLD="#ffd27a";
  const O=[-1,-.72,-.43,-.14,.14,.43,.72,1];
  const DOT=[[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[1,3],[2,3]];
  const ease=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
  const sc=steps.map(el=>{const cv=document.createElement("canvas");cv.className="g-scene";cv.setAttribute("aria-hidden","true");el.insertBefore(cv,el.firstChild);return {cv,x:cv.getContext("2d"),W:0,H:0}});
  function size(){sc.forEach(s=>{const r=s.cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);s.W=r.width;s.H=r.height;s.cv.width=r.width*d;s.cv.height=r.height*d;s.x.setTransform(d,0,0,d,0,0)})}
  function cell(x,px,py,w,hh){x.fillRect(Math.round(px),Math.round(py),(w||1)*C-1,(hh||1)*C-1)}
  function cap(x,px,py,col,a){x.globalAlpha=a;x.fillStyle=col;DOT.forEach(([i,j])=>cell(x,px+(i-2)*C,py+(j-4)*C))}
  /* p is 0..1 while the job is running, null when it rests */
  function draw(k,s,p){const x=s.x,W=s.W,H=s.H,mid=W/2,floor=H-C*2,tight=Math.min(W*.32,C*13),wide=Math.min(W*.46,C*24),run=p!=null;
    x.clearRect(0,0,W,H);x.globalAlpha=.4;x.fillStyle="#3b5bb5";for(let i=0;i*C*2<W;i++)cell(x,i*C*2,floor+C);
    const pos=(i,sp)=>[mid+O[i]*sp,floor-(i%2)*C*4];
    if(k===0){ /* stocks: a hopper drops new capsules in */
      x.globalAlpha=1;x.fillStyle=EYE;cell(x,mid-C*3,0,6,1);cell(x,mid-C*3,C,1,1);cell(x,mid+C*2,C,1,1);
      for(let i=0;i<N;i++){let [px,py]=pos(i,tight);if(i%2===1&&run){const q=Math.min(1,Math.max(0,p*5.2-(i>>1)));if(q<=0)continue;px=mid+(px-mid)*ease(q);py=C*5+(py-C*5)*ease(q)}cap(x,px,py,BLUE,.95)}}
    if(k===1){ /* checks: each capsule read in turn, a tick over it */
      const cur=run?Math.min(N-1,Math.floor(p*N)):-1;
      for(let i=0;i<N;i++){const [px,py]=pos(i,tight);cap(x,px,py,i===cur?EYE:BLUE,run&&i>cur?.45:.95);
        if(i===cur){x.globalAlpha=1;x.fillStyle=EYE;const tx=px-C*2,ty=py-C*8;cell(x,tx,ty+C);cell(x,tx+C,ty+C*2);cell(x,tx+C*2,ty+C);cell(x,tx+C*3,ty)}}}
    if(k===2){ /* reloads: one capsule leaves, comes back gold with a new tag */
      for(let i=0;i<N;i++){let [px,py]=pos(i,tight),col=BLUE;
        if(i===4){if(!run)col=GOLD;else{const up=floor-C*9;if(p<.35)py+=(up-py)*ease(p/.35);else if(p<.6){py=up;col=GOLD;x.globalAlpha=1;x.fillStyle=EYE;const r=Math.floor((p-.35)/.25*3);for(let j=0;j<=r;j++){cell(x,px+C*(3+j*2),py-C*(3+j));cell(x,px+C*(3+j*2),py-C*(1-j));}x.font="9px ui-monospace,Menlo,monospace";x.fillText("NEW TAG",px+C*9,py-C)}else{col=GOLD;py=up+(py-up)*ease((p-.6)/.4)}}}
        cap(x,px,py,col,.95)}}
    if(k===3){ /* watches: a camera sweeps the bed */
      for(let i=0;i<N;i++){const [px,py]=pos(i,tight+(run?(wide-tight)*.45*ease(p):0));cap(x,px,py,BLUE,.95)}
      x.globalAlpha=1;x.fillStyle=EYE;cell(x,mid-C*2,0,4,2);cell(x,mid-C,C*2,2,1);
      const tx=mid+Math.sin((run?p:.25)*Math.PI*4)*W*.36;x.globalAlpha=.55;
      for(let j=1;j<=10;j++){const q=j/10;cell(x,mid+(tx-mid)*q,C*3+(floor-C*3)*q)}}
    if(k===4){ /* resets: play pauses, two pushers bring the bed back together */
      const f=!run?0:p<.3?1:1-ease((p-.3)/.7),sp=tight+(wide-tight)*f;
      for(let i=0;i<N;i++){const [px,py]=pos(i,sp);cap(x,px,py,BLUE,.95)}
      x.globalAlpha=1;x.fillStyle=EYE;for(let j=0;j<4;j++){cell(x,mid-sp-C*5,floor-j*C*2,2,1);cell(x,mid+sp+C*3,floor-j*C*2,2,1)}
      if(run&&p<.9){x.font="9px ui-monospace,Menlo,monospace";x.fillText("PLAY PAUSED",0,C*2)}}
    x.globalAlpha=1}
  let vis=false,t0=performance.now(),last=-1,lock=null;
  function frame(now){if(!vis)return;requestAnimationFrame(frame);
    const T=now-t0,k=lock!=null?lock:Math.floor(T/STEP)%5,p=lock!=null?(now%STEP)/STEP:(T%STEP)/STEP;
    if(k!==last){last=k;steps.forEach((e,i)=>{e.classList.toggle("act",i===k);e.style.setProperty("--t",STEP+"ms")})}
    sc.forEach((s,i)=>draw(i,s,i===k?p:null))}
  size();addEventListener("resize",size);
  steps.forEach((e,i)=>{e.addEventListener("mouseenter",()=>{lock=i});e.addEventListener("mouseleave",()=>{lock=null;t0=performance.now()-i*STEP})});
  if(calm){sc.forEach((s,i)=>draw(i,s,null));steps.forEach(e=>e.classList.add("act","still"));return}
  new IntersectionObserver(es=>{const v=es.some(e=>e.isIntersecting);if(v&&!vis){vis=true;size();requestAnimationFrame(frame)}else if(!v)vis=false},{threshold:.05}).observe(document.querySelector(".g-end-live"));
})();
