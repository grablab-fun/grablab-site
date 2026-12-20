/* Gripp's desk, lower half: the parts that are not data still move.
   Reveal on scroll, a focus that walks through the end goal, and one small looping scene per machine job. */
(function(){
  const calm=false; /* the page always moves, like the token page */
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

  /* 4. the five machine jobs: one small looping scene per card, same build as the token page scenes */
  const cards=all(".g-end-live>div");if(!cards.length)return;
  const TAU=Math.PI*2,W=260,H=150,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>x*x*(3-2*x),seg=(t,a,b)=>ease(clamp((t-a)/(b-a)));
  const MONO="ui-monospace,SFMono-Regular,Menlo,monospace",ANT="Anton,Impact,sans-serif",INK="#f3f4fb",MUTE="#a7b0cc",BLUE="#7db0ff",CY="#6fe3ff",LINE="rgba(180,196,255,.22)";
  const CAM=new Image();CAM.src="assets/gripp/ic-watches.webp";
  const spr=document.createElement("canvas");spr.width=spr.height=64;{const x=spr.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(125,176,255,.85)");g.addColorStop(1,"rgba(59,123,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64)}
  const glow=(c,x,y,r,a=1)=>{c.save();c.globalCompositeOperation="lighter";c.globalAlpha=clamp(a);c.drawImage(spr,x-r,y-r,r*2,r*2);c.restore()};
  const tx=(c,s,x,y,size,font=MONO,color=MUTE,align="center",ls=0)=>{c.font=`400 ${size}px ${font}`;c.fillStyle=color;c.textAlign=align;c.textBaseline="middle";if("letterSpacing" in c)c.letterSpacing=ls+"px";c.fillText(s,x,y);if("letterSpacing" in c)c.letterSpacing="0px"};
  const chrome=(c,x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,"#fff");g.addColorStop(.3,"#d6e4ff");g.addColorStop(.5,"#3b7bff");g.addColorStop(.62,"#e8f0ff");g.addColorStop(1,"#1f4fd1");return g};
  const cap=(c,x,y,r,lit=1,a=1)=>{c.save();c.globalAlpha*=a;const body=(cols,al)=>{const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.08,x,y,r);cols.forEach((k,i)=>g.addColorStop([0,.3,.72,1][i],k));c.globalAlpha=a*al;c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
    body(["#eef1fa","#9aa4c2","#4f5878","#232a47"],1);if(lit>0)body(["#fff","#a9c8ff","#3b7bff","#12276e"],lit);c.globalAlpha=a;c.strokeStyle="rgba(7,16,41,.5)";c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,r,r*.2,0,0,Math.PI);c.stroke();c.restore()};
  const hole=(c,x,y,r)=>{c.save();c.strokeStyle=LINE;c.setLineDash([3,3]);c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();c.restore()};
  const line=(c,x0,y0,x1,y1,col=LINE,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()};
  const tick=(c,x,y,s,col,k=1)=>{c.save();c.strokeStyle=col;c.lineWidth=2.2;c.lineCap="round";c.lineJoin="round";c.beginPath();c.moveTo(x-s,y);c.lineTo(x-s*.25,y+s*.7);if(k>.5)c.lineTo(x+s,y-s*.7);c.stroke();c.restore()};
  const S=[
  /* stocks: the hopper drops capsules into the empty places */
  (c,t)=>{const P=6,u=t%P,a=1-seg(u,5.4,6),X=[42,86,130,174,218],y=116,r=15,d=[[1,.6,1.5],[4,2,2.9]];c.globalAlpha=a;
    c.fillStyle=chrome(c,100,4,160,40);c.beginPath();c.moveTo(102,6);c.lineTo(158,6);c.lineTo(141,34);c.lineTo(119,34);c.closePath();c.fill();c.fillRect(123,34,14,9);
    line(c,18,y+r+4,242,y+r+4);let n=3;
    X.forEach((x,i)=>{const q=d.find(e=>e[0]===i);if(!q){cap(c,x,y,r,1,a);return}const k=clamp((u-q[1])/(q[2]-q[1]));if(k<=0){hole(c,x,y,r);return}if(k<1){hole(c,x,y,r);cap(c,lerp(130,x,k),lerp(50,y,k*k),r,1,a)}else{n++;const b=seg(u,q[2],q[2]+.5);glow(c,x,y,r*2.4,.6*(1-b)*a);cap(c,x,y,r,1,a)}});
    tx(c,"TRAY",252,12,8,MONO,MUTE,"right",1.6);tx(c,n+" / 5",252,29,18,ANT,n===5?INK:MUTE,"right",.5)},
  /* checks: a scan passes, each capsule matches its prize */
  (c,t)=>{const P=6,u=t%P,a=1-seg(u,5.4,6),X=[54,130,206],L=["USDC","NFT","SOL"],y=72,r=22,sx=lerp(14,246,clamp((u-.5)/3));c.globalAlpha=a;
    X.forEach((x,i)=>{const k=seg(u,.5+(x-14)/232*3,.9+(x-14)/232*3);cap(c,x,y,r,k,a);tx(c,L[i],x,y+r+16,9,MONO,k>.5?"#9cc0ff":MUTE,"center",1.6);
      if(k>0){c.save();c.globalAlpha=a*k;c.fillStyle=CY;c.beginPath();c.arc(x+17,y-17,9,0,TAU);c.fill();tick(c,x+17,y-17,4.2,"#071029");c.restore()}});
    if(u>.5&&u<3.5){glow(c,sx,y,26,.5*a);line(c,sx,26,sx,124,CY,1.5)}
    const done=seg(u,3.5,4);tx(c,done>.5?"3 OF 3 CORRECT":"CHECKING PRIZES",130,16,9,MONO,done>.5?INK:MUTE,"center",1.8)},
  /* reloads: an empty capsule gets a new tag, so it holds a new prize */
  (c,t)=>{const P=6.4,u=t%P,a=1-seg(u,5.8,6.4),x=130,y=62,r=30,wr=u>1.3&&u<3.3,lit=seg(u,3,3.6);c.globalAlpha=a;
    if(lit>0)glow(c,x,y,r*2.3,.5*lit*a);cap(c,x,y,r,lit,a);
    if(wr){const g=(u-1.3)*3.2;c.save();c.strokeStyle=CY;c.lineWidth=2.4;c.lineCap="round";c.beginPath();c.arc(x,y,r+11,g,g+4.2);c.stroke();[0,1,2].forEach(i=>{c.globalAlpha=a*clamp(Math.sin((u-1.3)*5-i*.9));c.lineWidth=1.8;c.beginPath();c.arc(x+r+18,y,7+i*7,-.7,.7);c.stroke()});c.restore()}
    const s=u<1.3?"OLD TAG, EMPTY":wr?"WRITING NEW TAG":"NEW TAG, NEW PRIZE",on=u>=3.3;c.strokeStyle=on?CY:LINE;c.lineWidth=1;c.beginPath();c.roundRect(52,113,156,22,11);c.stroke();tx(c,s,130,124.5,9,MONO,on?INK:MUTE,"center",1.6)},
  /* watches: the camera goes over every capsule */
  (c,t)=>{const P=6.2,u=t%P,a=1-seg(u,5.6,6.2),T=[[110,118],[142,118],[174,118],[206,118],[126,92],[158,92],[190,92]],r=15,st=.45,i=Math.floor((u-.6)/st);c.globalAlpha=a;
    c.save();const g=c.createLinearGradient(48,40,180,136);g.addColorStop(0,"rgba(111,227,255,.22)");g.addColorStop(1,"rgba(111,227,255,.02)");c.fillStyle=g;c.beginPath();c.moveTo(50,28);c.lineTo(84,137);c.lineTo(246,137);c.closePath();c.fill();c.restore();
    line(c,70,137,250,137);[4,5,6,0,1,2,3].forEach(k=>cap(c,T[k][0],T[k][1],r,i>k||u<.6&&0?1:i>k?1:.25,a));
    if(CAM.complete&&CAM.naturalWidth){c.save();c.translate(60,6);c.scale(-1,1);c.drawImage(CAM,0,0,50,50);c.restore()}
    c.fillStyle=CY;c.globalAlpha=a*(.4+.6*(Math.sin(t*5)>0));c.beginPath();c.arc(76,14,3,0,TAU);c.fill();c.globalAlpha=a;tx(c,"LIVE",84,14.5,8,MONO,"#9cc0ff","left",1.6);
    if(i>=0&&i<7){const [x,y]=T[i],b=r+4,q=6;c.save();c.strokeStyle=CY;c.lineWidth=1.8;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([dx,dy])=>{c.beginPath();c.moveTo(x+dx*b,y+dy*(b-q));c.lineTo(x+dx*b,y+dy*b);c.lineTo(x+dx*(b-q),y+dy*b);c.stroke()});c.restore()}
    if(i>=7)tx(c,"ALL IN PLACE",250,14.5,9,MONO,INK,"right",1.6)},
  /* resets: play pauses, the capsules that drifted apart are pushed back to the middle */
  (c,t)=>{const P=7,u=t%P,a=1-seg(u,6.4,7),A=[30,80,130,180,230],B=[78,104,130,156,182],y=106,r=13,m=seg(u,1.5,3.5),back=seg(u,3.9,4.7),pm=m*(1-back),on=u>4.7;c.globalAlpha=a;
    line(c,10,y+r+3,250,y+r+3);A.forEach((s,i)=>cap(c,lerp(s,B[i],m),y,r,on?1:.55,a));
    [[lerp(4,57,pm),1],[lerp(248,195,pm),-1]].forEach(([x])=>{c.fillStyle=chrome(c,x,y-26,x+8,y+r);c.beginPath();c.roundRect(x,y-26,8,26+r+2,3);c.fill()});
    if(on)glow(c,130,y,60,.35*a);
    const p=u>.5;tx(c,on?"PLAY ON":p?"PLAY PAUSED":"TOO FAR APART",130,26,17,ANT,on?INK:p?CY:MUTE,"center",1)}];
  const sc=cards.map((el,i)=>{const cv=document.createElement("canvas");cv.className="g-sc";const im=el.querySelector("img");if(im)im.remove();el.prepend(cv);return{el,cv,c:cv.getContext("2d"),f:S[i],on:false,t:0}});
  const size=s=>{const w=s.cv.clientWidth||W,d=Math.min(2,devicePixelRatio||1);s.cv.width=Math.round(w*d);s.cv.height=Math.round(w*H/W*d);s.k=w*d/W};
  const paint=s=>{const c=s.c;c.setTransform(s.k,0,0,s.k,0,0);c.clearRect(0,0,W,H);c.globalAlpha=1;s.f(c,s.t)};
  sc.forEach(size);addEventListener("resize",()=>sc.forEach(s=>{size(s);paint(s)}));
  const io2=new IntersectionObserver(es=>es.forEach(e=>{const s=sc.find(x=>x.el===e.target);if(s)s.on=e.isIntersecting}),{rootMargin:"80px"});sc.forEach(s=>io2.observe(s.el));
  let last=performance.now();(function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;sc.forEach(s=>{if(s.on){s.t+=dt;paint(s)}});requestAnimationFrame(loop)})(last);
})();
