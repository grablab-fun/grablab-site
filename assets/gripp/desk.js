/* Gripp's desk. fund.json and state.json are written by the agent; the inbox and the answered feed live on the worker (/api/v1/gripp/*).
   Everything he writes is typed out in the terminal, and his face follows what he is doing. The page asks again every 20 s. */
(function(){
  const $=id=>document.getElementById(id),usd=n=>(n<0?"-":"")+"$"+Math.abs(Math.round(n)).toLocaleString("en-US");
  const esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const get=u=>fetch(u,{cache:"no-store"}).then(r=>r.ok?r.json():null).catch(()=>null);
  const num=(n,d)=>Number(n||0).toLocaleString("en-US",{maximumFractionDigits:d});
  const stamp=d=>{d=new Date(d);const today=new Date().toDateString()===d.toDateString();return (today?"":d.toLocaleDateString("en-US",{month:"short",day:"numeric"})+" ")+d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})};
  const VERDICT={building:"building it",later:"later",no:"not doing it"};
  const calm=false; /* the page always moves, like the token page */

  /* ---- his face: two dot-matrix eyes on the visor. sleep = closed, type = looks at the terminal, listen = wide ---- */
  const face=(function(cv){
    const ctx=cv.getContext("2d");let mode="sleep",awake=false,lx=0,ly=0,tx=0,ty=0,blink=0,nextBlink=2500,px=null;
    function size(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=r.width*d;cv.height=r.height*d}
    size();addEventListener("resize",size);
    addEventListener("pointermove",e=>{const r=cv.getBoundingClientRect();px=[(e.clientX-(r.left+r.width/2))/innerWidth*2.4,(e.clientY-(r.top+r.height/2))/innerHeight*2.4]},{passive:true});
    function eye(cx,cy,rx,ry,open,ts){
      const s=Math.max(3,cv.width/46),dot=s*.62;
      for(let y=-ry;y<=ry;y+=s)for(let x=-rx;x<=rx;x+=s){
        let inside;
        if(open<.12)inside=Math.abs(y-(x*x)/(rx*rx)*s*1.6+s)<s*.6;          // closed: a soft curve
        else inside=(x*x)/(rx*rx)+(y*y)/((ry*open)*(ry*open))<=1;
        if(!inside)continue;
        const a=.75+.25*Math.sin(ts/300+x*.3+y*.2);
        ctx.fillStyle="rgba(111,227,255,"+((mode==="sleep"?.45:1)*a)+")";
        ctx.fillRect(cx+x-dot/2,cy+y-dot/2,dot,dot);
      }
    }
    function frame(ts){
      if(mode==="type"){tx=.9;ty=.25}else if(mode==="listen"){tx=.55;ty=.5}else if(mode==="sleep"){tx=0;ty=.2}else if(px){tx=Math.max(-1,Math.min(1,px[0]));ty=Math.max(-1,Math.min(1,px[1]))}
      lx+=(tx-lx)*.08;ly+=(ty-ly)*.08;
      if(mode!=="sleep"){nextBlink-=16;if(nextBlink<0){blink=1;nextBlink=2200+Math.random()*3200}blink=Math.max(0,blink-.09)}
      const open=mode==="sleep"?0:mode==="listen"?1.12:(1-Math.sin(Math.min(1,blink)*Math.PI))*(mode==="type"?.82:1);
      const w=cv.width,h=cv.height,rx=w*.085,ry=h*.17,ox=lx*w*.05,oy=ly*h*.05+(mode==="sleep"?Math.sin(ts/900)*h*.012:0);
      ctx.clearRect(0,0,w,h);ctx.shadowColor="rgba(111,227,255,.9)";ctx.shadowBlur=w*.03;
      eye(w*.34+ox,h*.52+oy,rx,ry,open,ts);eye(w*.66+ox,h*.52+oy,rx,ry,open,ts);
      if(mode==="sleep"){ctx.shadowBlur=0;ctx.fillStyle="rgba(111,227,255,.5)";ctx.font=(w*.05)+"px ui-monospace,monospace";for(let i=0;i<3;i++){const u=((ts/2600)+i/3)%1;ctx.globalAlpha=(1-u)*.8;ctx.fillText("z",w*.74+u*w*.1+i*w*.02,h*.3-u*h*.16)}ctx.globalAlpha=1}
      if(!calm||ts<400)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    const LABEL={sleep:"Sleeping",idle:"Watching",type:"Writing",listen:"Listening"};
    return {set(m){mode=m==="rest"?(awake?"idle":"sleep"):m;$("gMode").textContent=LABEL[mode]},awake(a){awake=a;if(mode==="sleep"||mode==="idle")this.set("rest")}};
  })($("gFace"));

  /* ---- the terminal: every entry is typed, one after the other ---- */
  const out=$("gOut"),seen=new Set(),queue=[];let typing=false,idleEl=null,idleText="watching the chain";
  const bottom=()=>{out.scrollTop=out.scrollHeight};
  function line(e,instant){
    const d=document.createElement("div");d.className="ln "+(e.cls||"");
    d.innerHTML='<span class="hd">'+esc(e.when)+"<b>"+esc(e.kind)+"</b></span><p></p>";
    if(idleEl)out.insertBefore(d,idleEl);else out.appendChild(d);
    const p=d.querySelector("p"),link=()=>{if(!e.url||!/^https:\/\/(github\.com\/grablab-fun\/gripp\/|x\.com\/grippbuilds\/)/.test(e.url))return;const a=document.createElement("a");a.href=e.url;a.target="_blank";a.rel="noopener";a.textContent=/github/.test(e.url)?"open on GitHub":"open on X";p.appendChild(a)};
    if(instant){p.textContent=e.text;link();return Promise.resolve()}
    return new Promise(done=>{let i=0;const c=document.createElement("span");c.className="cur";p.appendChild(c);face.set("type");
      (function step(){if(i>=e.text.length){c.remove();link();done();return}
        const ch=e.text[i++];c.before(ch);bottom();setTimeout(step,calm?0:/[.,]/.test(ch)?130:14+Math.random()*26)})()});
  }
  async function pump(){if(typing)return;typing=true;while(queue.length){const e=queue.shift();await line(e,e.instant);if(!e.instant)await new Promise(r=>setTimeout(r,380))}typing=false;face.set(document.activeElement===$("gText")?"listen":"rest");idle();bottom()}
  function idle(){if(!idleEl){idleEl=document.createElement("div");idleEl.className="ln idle";out.appendChild(idleEl)}idleEl.innerHTML="<p>"+esc(idleText)+'<span class="cur"></span></p>'}
  function say(list,first){list.forEach((e,i)=>{if(seen.has(e.id))return;seen.add(e.id);e.instant=first&&i<list.length-2;queue.push(e)});pump()}

  /* ---- the books ---- */
  const build=window.GrippBuild&&$("bCv")?GrippBuild.mount($("bCv")):null;const T={};
  /* the journey: one leg per machine goal, filled by the fees, and the place Gripp is headed */
  function tick(){const rows=T.rows||[];if(!rows.length)return;const ci=rows.findIndex(r=>r.got<r.x.cost);
    $("gTick").innerHTML=rows.map((r,i)=>{const f=Math.min(100,r.got/r.x.cost*100),st=f>=100?"done":i===ci?"now":"";
      return '<span class="gt-s '+st+'"><em>'+esc(r.x.name)+'</em><b>'+(f>=100?"Paid":i===ci?usd(r.x.cost-r.got)+" to go":usd(r.x.cost))+'</b><i><u style="width:'+f+'%"></u></i></span>'}).join("")
      +'<span class="gt-s end'+(ci<0?" now":"")+'"><em>Gripp runs it all</em><b>The goal</b><i><u></u></i></span>'}
  (function clock(){const el=$("gClock");if(!el)return;const M=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"],z=n=>String(n).padStart(2,"0");
    const go=()=>{const d=new Date();el.textContent=z(d.getUTCDate())+" "+M[d.getUTCMonth()]+" "+z(d.getUTCHours())+":"+z(d.getUTCMinutes())+":"+z(d.getUTCSeconds())+" UTC"};go();setInterval(go,1000)})();
  function fund(f){
    if(!f)return;
    const g=f.goals||[],c=f.collected_usd||0,p1=g[0]?g[0].cost:0,share=Math.min(c,p1)+Math.max(0,c-p1)*(f.split.machines/100); /* Prototype 01 takes every fee in full, the split starts after it */
    let left=share;const rows=g.map(x=>{const got=Math.max(0,Math.min(left,x.cost));left-=got;return {x,got}});
    const open=rows.find(r=>r.got<r.x.cost)||rows[rows.length-1];
    const paid=rows.reduce((n,r)=>n+(r.got>=r.x.cost?(r.x.units||1):0),0),all=rows.reduce((n,r)=>n+(r.x.units||1),0);
    T.need=$("gBal").textContent=usd(open?open.x.cost-open.got:0);$("bPct").textContent=Math.floor(open?open.got/open.x.cost*100:100)+"%";
    T.fee=$("gIn").textContent=usd(f.collected_usd||0);T.mach=paid+" of "+all;T.rows=rows;$("gMachK").textContent=paid+" of "+all+" paid";
    const wp=open&&open.x.parts?open:rows.find(r=>r.x.parts);
    if(wp){let l=wp===open?open.got:0;const ps=wp.x.parts.map(p=>{const got=Math.max(0,Math.min(l,p.usd));l-=got;return {n:p.n,usd:p.usd,k:p.k,f:got/p.usd}});
      const ci=ps.findIndex(p=>p.f<1),fr=wp===open?open.got/wp.x.cost:0,N=20,on=Math.floor(fr*N);$("bName").textContent=wp.x.name;$("bOwned").textContent=fr>=1?"Paid":"Loading";T.save=wp.x.name;
      $("bBlocks").innerHTML=Array.from({length:N},(_,i)=>'<i class="'+(i<on?"on":i===on&&fr<1?"now":"")+'"></i>').join("");$("bOf").textContent=usd(wp===open?open.got:0)+" of "+usd(wp.x.cost);$("bCost").textContent=usd(wp.x.cost);
      if(build)build.set(ps,ci)}
    $("gGoals").innerHTML=rows.map(r=>'<div class="g-goal"><div><b>'+esc(r.x.name)+'</b><small class="sm">'+esc(r.x.note)+'</small></div><div class="amt"><b>'+usd(r.got)+'</b><small class="sm">of '+usd(r.x.cost)+'</small></div><i class="bar"><u data-w="'+Math.min(100,r.got/r.x.cost*100)+'"></u></i></div>').join("");
    const sh=g.find(x=>x.parts&&x!==(open&&open.x))||g.find(x=>x.parts);if(sh){$("gSheet").innerHTML=sh.parts.map(p=>'<div class="row"><b>'+esc(p.n)+"</b><span>"+usd(p.usd)+"</span></div>").join("");$("gSheetT").textContent=usd(sh.cost)}
    $("gLed").innerHTML=(f.entries||[]).map(e=>'<div class="g-l"><span class="sm">'+esc(e.d)+"</span><span>"+(e.tx?'<a href="https://solscan.io/tx/'+encodeURIComponent(e.tx)+'" target="_blank" rel="noopener">'+esc(e.t)+"</a>":esc(e.t))+"</span><b>"+usd(e.usd)+"</b></div>").join("");
    requestAnimationFrame(()=>setTimeout(()=>document.querySelectorAll("#gGoals u").forEach(u=>u.style.width=u.dataset.w+"%"),300));tick();
  }
  let first=true,firstFeed=true;
  function state(s){
    if(!s)return;
    $("gWake").textContent=s.awake?"Awake":"Asleep until launch";$("gNow").textContent=s.now;face.awake(!!s.awake);idleText=s.awake?"watching the chain":"asleep until launch";
    const w=s.wallet||{};$("wSol").textContent=num(w.sol,3);$("wUsd").textContent=num(w.usdc,2);T.sol=num(w.sol,3)+" SOL";T.usdc=num(w.usdc,2)+" USDC";
    T.stage=s.stage+" of "+s.stages.length+", "+s.stages[s.stage-1].n;T.log=(s.log||[]).length;
    $("gBuckets").innerHTML=(s.buckets||[]).map(b=>'<div class="row"><b>'+esc(b.n)+"</b><span>"+usd(b.usd)+'</span><small class="sm">'+esc(b.d)+"</small></div>").join("");
    const bl=s.bill||{};$("wFree").textContent=usd(Math.max(0,(bl.cap||0)-(bl.today||0))*(s.awake?1:0));
    $("gStages").innerHTML=s.stages.map((x,i)=>'<div class="g-st'+(i+1===s.stage?" on":i+1<s.stage?" done":"")+'"><img src="assets/gripp/ic-'+["reads","talks","pays","builds"][i]+'.webp" alt="" /><b>'+esc(x.n)+"</b><em>"+(i+1===s.stage?"Now":"")+"</em><span>"+esc(x.d)+"</span></div>").join("");
    $("gRules").innerHTML=(s.rules||[]).map((r,i)=>'<div class="g-rule"><i>0'+(i+1)+"</i><span>"+esc(r)+"</span></div>").join("");
    const log=(s.log||[]).slice().sort((a,b)=>new Date(a.t)-new Date(b.t)).map(l=>({id:"l"+l.t+l.s,when:stamp(l.t),kind:l.k,text:l.s}));
    say(log,first);first=false;tick();
  }
  function feed(){return get("/api/v1/gripp/feed").then(d=>{if(!d||!d.ok)return;
    T.inbox=d.waiting?d.waiting+" waiting":"open";$("gWait").textContent=d.waiting?d.waiting+" in his inbox":"Inbox open";tick();
    const a=[];(d.items||[]).slice().reverse().forEach(m=>{a.push({tt:m.t,id:"q"+m.t+m.text,when:stamp(m.t*1000),kind:m.kind==="idea"?"idea":"asked",text:m.text,cls:"q"});a.push({tt:m.t+.5,id:"a"+m.t+m.text,when:stamp(m.t*1000),kind:m.kind==="idea"&&VERDICT[m.verdict]?"verdict, "+VERDICT[m.verdict]:"answer",text:m.answer})});
    /* what he did on his own: posts, research notes, fees counted, each with a link when there is something to open */
    (d.log||[]).forEach(l=>a.push({tt:l.t,id:"v"+l.t+l.k,when:stamp(l.t*1000),kind:l.k,text:l.s,url:l.u}));
    a.sort((x,y)=>x.tt-y.tt);if(d.log)T.log=(T.log||0)+d.log.length-(T.logAdd||0),T.logAdd=d.log.length;
    say(a,firstFeed);firstFeed=false})}

  /* ---- talking to him ---- */
  let kind="q";const PH={q:"What are you building next?",idea:"What should Gripp build, and why?"};
  const authed=()=>!!(window.glAuth&&glAuth.me&&glAuth.me.wallet);
  function gate(){const ok=authed();$("gSend").textContent=ok?"Send":"Connect wallet to send";if(!$("gMsg").dataset.s)$("gMsg").textContent=ok?"Wallet connected. No personal details.":"Connect a wallet to write to Gripp."}
  addEventListener("gl:auth",gate);gate();
  $("gTabs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;kind=b.dataset.k;[...$("gTabs").querySelectorAll("button")].forEach(x=>x.classList.toggle("on",x===b));$("gText").placeholder=PH[kind]});
  $("gText").addEventListener("focus",()=>{if(!typing)face.set("listen")});$("gText").addEventListener("blur",()=>{if(!typing)face.set("rest")});
  $("gText").addEventListener("input",e=>{e.target.style.height="46px";e.target.style.height=Math.min(140,e.target.scrollHeight+2)+"px"});
  $("gText").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("gSend").click()}});
  $("gSend").addEventListener("click",async()=>{
    if(!authed()){const c=document.getElementById("connectBtn")||document.getElementById("connectBtnM");if(c)c.click();return}
    const text=$("gText").value.trim(),msg=$("gMsg"),btn=$("gSend");msg.dataset.s="1";
    if(text.length<8){msg.textContent="Say a bit more.";return}
    btn.disabled=true;msg.textContent="Sending";
    let r=null;try{const x=await fetch("/api/v1/gripp/ask",{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json"},body:JSON.stringify({kind,text,site:$("gSite").value})});r={s:x.status,j:await x.json().catch(()=>({}))}}catch(e){}
    btn.disabled=false;
    if(r&&r.j.ok){$("gText").value="";$("gText").style.height="46px";msg.textContent="In his inbox.";
      queue.push({when:stamp(Date.now()),kind:"you",text,cls:"you",instant:true},{when:stamp(Date.now()),kind:"inbox",text:"Got it. It waits in my inbox. I answer here, in public."});pump();feed()}
    else if(r&&r.s===401){msg.textContent="Connect a wallet to write to Gripp.";if(window.glAuth)glAuth.fetch()}
    else msg.textContent=r&&r.s===429?"Three messages in ten minutes is the limit.":"Did not send. Try again in a minute.";
  });

  const load=()=>Promise.all([Promise.all([get("assets/gripp/fund.json?t="+Date.now()),get("/api/v1/gripp/ledger")]).then(([f,l])=>{if(f&&l&&l.ok){f.collected_usd=l.collected_usd;f.live=!!l.counting;f.updated=l.updated?new Date(l.updated*1000).toISOString():f.updated}fund(f)}),get("assets/gripp/state.json?t="+Date.now()).then(state)]).then(feed);
  load();setInterval(()=>{if(!document.hidden)load()},20000);
})();
