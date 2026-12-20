/* The machine, cell by cell. Each part of the build is a group of cells; a group lights up when the fees have paid for it.
   Drawn from our own machine: tall narrow cabinet, gantry on top, three-paddle claw on a line, white capsules, tray box front right, black base with plate and QR. */
window.GrippBuild=(function(){
  const W=46,H=73,G={};
  const put=(k,x,y)=>{G[x+","+y]=k};
  const box=(k,x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)put(k,x,y)};
  const ring=(k,x0,y0,x1,y1,t)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(x<x0+t||x>x1-t||y<y0+t||y>y1-t)put(k,x,y)};
  /* cabinet and base */
  ring("frame",6,7,39,46,2);ring("frame",6,47,39,66,2);box("frame",7,67,10,68);box("frame",35,67,38,68);
  box("frame",10,49,20,50);                                            // the plate
  [[19,58],[21,58],[20,59],[22,59],[19,60],[21,60],[20,61],[22,61],[19,59],[22,60]].forEach(p=>put("frame",p[0],p[1]));   // the QR
  /* gantry */
  box("gantry",9,2,36,2);box("gantry",7,4,38,4);box("gantry",4,2,7,5);box("gantry",38,2,41,5);box("gantry",20,1,25,5);
  /* claw */
  box("claw",22,6,23,20);box("claw",20,21,25,22);
  box("claw",19,23,19,27);put("claw",20,28);box("claw",22,23,23,28);box("claw",26,23,26,27);put("claw",25,28);
  /* wiring: coil cable, drag chain, loom in the base */
  for(let y=8;y<=19;y++)put("wiring",y%2?26:25,y);
  for(let x=10;x<=18;x++)put("wiring",x,x%2?6:5);
  box("wiring",9,62,27,62);box("wiring",17,57,17,61);box("wiring",28,58,28,62);
  /* brain and cameras */
  box("brain",8,9,10,10);box("brain",35,9,37,10);ring("brain",9,52,15,56,1);put("brain",11,54);put("brain",13,54);
  /* validation: the chip in the base, the beam at the chute */
  ring("val",23,52,27,56,1);put("val",25,54);put("val",30,34);put("val",36,34);
  /* capsules and the prize path */
  [[9,44],[12,44],[15,44],[18,44],[21,44],[24,44],[10,41],[13,41],[16,41],[19,41],[22,41],[25,41],[12,38],[15,38],[18,38],[21,38]].forEach(p=>box("caps",p[0],p[1],p[0]+1,p[1]+1));
  ring("caps",29,36,37,45,1);box("caps",32,47,34,50);ring("caps",30,58,36,63,1);
  /* development: the ground the machine stands on */
  for(let x=2;x<=43;x+=2)put("dev",x,71);
  const cells=Object.keys(G).map(s=>{const p=s.split(",");return {x:+p[0],y:+p[1],k:G[s]}});

  function mount(cv){
    const ctx=cv.getContext("2d");let lit={},part={},cur=null,hov=null,t0=performance.now(),cs=8,ox=0,oy=0,vis=false;
    const order={};cells.forEach(c=>{(order[c.k]=order[c.k]||[]).push(c)});Object.values(order).forEach(a=>a.sort((a,b)=>b.y-a.y||a.x-b.x));
    function size(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);cs=Math.floor(Math.min(cv.width/W,cv.height/H));ox=Math.round((cv.width-cs*W)/2);oy=Math.round((cv.height-cs*H)/2)}
    const chrome=y=>{const u=y/H,a=[214,228,255],b=[59,123,255],c=[236,242,255],m=u<.5?u*2:(u-.5)*2,[p,q]=u<.5?[a,b]:[b,c];return `rgb(${p.map((v,i)=>Math.round(v+(q[i]-v)*m)).join(",")})`};
    function frame(ts){
      if(vis){
        const g=Math.max(1,Math.round(cs*.18)),s=cs-g,reveal=(ts-t0)/14,pulse=.5+.5*Math.sin(ts/420);
        ctx.clearRect(0,0,cv.width,cv.height);
        for(const c of cells){
          if((H-c.y)*1.2+c.x*.2>reveal)continue;
          const on=lit[c.k]===1||(part[c.k]&&part[c.k].has(c));
          if(on)ctx.fillStyle=chrome(c.y);
          else if(hov&&hov.has(c.k))ctx.fillStyle="rgba(243,244,251,.8)";
          else if(cur&&cur.has(c.k))ctx.fillStyle=`rgba(125,176,255,${.3+.4*pulse})`;
          else ctx.fillStyle="rgba(160,176,230,.3)";
          ctx.fillRect(ox+c.x*cs,oy+c.y*cs,s,s);
        }
      }
      requestAnimationFrame(frame);
    }
    size();addEventListener("resize",size);
    if("IntersectionObserver" in window)new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!vis)t0=performance.now();vis=v}).observe(cv);
    requestAnimationFrame(frame);
    return {
      /* parts: [{k:[groups], f: 0..1 paid share}], current: index of the part being saved for */
      set(parts,current){lit={};part={};cur=null;
        parts.forEach((p,i)=>p.k.forEach(k=>{if(p.f>=1)lit[k]=1;else if(p.f>0){const a=order[k]||[];part[k]=new Set(a.slice(0,Math.round(a.length*p.f)))}}));
        if(parts[current])cur=new Set(parts[current].k)},
      hover(ks){hov=ks?new Set(ks):null},
      replay(){t0=performance.now()}
    };
  }
  return {mount};
})();
