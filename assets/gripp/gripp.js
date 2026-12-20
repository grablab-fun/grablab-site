/* Gripp's dashboard. fund.json and state.json are written by the agent; the inbox and the answered feed live on the worker (/api/v1/gripp/*). */
(function(){
  const $=id=>document.getElementById(id),usd=n=>(n<0?"-":"")+"$"+Math.abs(Math.round(n)).toLocaleString("en-US");
  const esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const get=u=>fetch(u).then(r=>r.ok?r.json():null).catch(()=>null);
  const day=t=>new Date(t*1000).toLocaleDateString("en-US",{month:"short",day:"numeric"});
  const VERDICT={building:"Building it",later:"Later",no:"Not doing it"};

  const ago=iso=>{const m=Math.max(1,Math.round((Date.now()-new Date(iso))/60000));return m<60?m+" min ago":m<1440?Math.round(m/60)+" h ago":Math.round(m/1440)+" d ago"};
  const num=(n,d)=>Number(n||0).toLocaleString("en-US",{maximumFractionDigits:d});
  function fund(f){
    if(!f)return;
    const share=(f.collected_usd||0)*(f.split.machines/100),g=f.goals||[],first=g[0]?g[0].cost:0;
    let left=share;const rows=g.map(x=>{const got=Math.max(0,Math.min(left,x.cost));left-=got;return {x,got}});
    const open=rows.find(r=>r.got<r.x.cost)||rows[rows.length-1];
    const paid=rows.reduce((n,r)=>n+(r.got>=r.x.cost?(r.x.units||1):0),0),all=rows.reduce((n,r)=>n+(r.x.units||1),0);
    $("gBal").textContent=usd(open?open.got-open.x.cost:0);$("gFrom").textContent=usd(-first);
    $("gIn").textContent=$("sFee").textContent=usd(f.collected_usd||0);$("gState").textContent=f.live?"Live from chain":"Opens at launch";
    $("sMach").textContent=paid+" of "+all;$("gMachK").textContent=paid+" of "+all+" paid";
    if(share>=first&&open)$("gSub").textContent="Still to collect for "+open.x.name;
    $("gGoals").innerHTML=rows.map(r=>`<div class="g-goal"><div><b>${esc(r.x.name)}</b><small class="sm">${esc(r.x.note)}</small></div><div class="amt"><b class="chrome">${usd(r.got)}</b><small class="sm">of ${usd(r.x.cost)}</small></div><i class="bar"><u data-w="${Math.min(100,r.got/r.x.cost*100)}"></u></i></div>`).join("");
    const sh=g.find(x=>x.parts);if(sh){$("gSheet").innerHTML=sh.parts.map(p=>`<div class="row"><b>${esc(p[0])}</b><span>${usd(p[1])}</span></div>`).join("");$("gSheetT").textContent=usd(sh.cost)}
    $("gLed").innerHTML=(f.entries||[]).map(e=>`<div class="g-l"><span class="sm">${esc(e.d)}</span><span>${e.tx?`<a href="https://solscan.io/tx/${encodeURIComponent(e.tx)}" target="_blank" rel="noopener">${esc(e.t)}</a>`:esc(e.t)}</span><b>${usd(e.usd)}</b></div>`).join("");
    requestAnimationFrame(()=>setTimeout(()=>{$("gFill").style.width=Math.min(100,first?share/first*100:0)+"%";document.querySelectorAll("#gGoals u").forEach(u=>u.style.width=u.dataset.w+"%")},300));
  }
  function state(s){
    if(!s)return;
    $("gWake").textContent=s.awake?"Awake":"Asleep until launch";$("gNow").textContent=s.now;
    const w=s.wallet||{};$("wSol").textContent=num(w.sol,3);$("wUsd").textContent=num(w.usdc,2);$("sSol").textContent=num(w.sol,3)+" SOL";$("sUsd").textContent=num(w.usdc,2)+" USDC";
    $("sStage").textContent=s.stage+" of "+s.stages.length+", "+s.stages[s.stage-1].n;$("sLog").textContent=(s.log||[]).length;
    $("gBuckets").innerHTML=(s.buckets||[]).map(b=>`<div class="row"><b>${esc(b.n)}</b><span>${usd(b.usd)}</span><small class="sm">${esc(b.d)}</small></div>`).join("");
    const bl=s.bill||{};$("wFree").textContent=usd(Math.max(0,(bl.cap||0)-(bl.today||0))*(s.awake?1:0));
    $("bToday").textContent=usd(bl.today||0);$("bCap").textContent="Today, of a "+usd(bl.cap||0)+" daily cap";$("bMonth").textContent=usd(bl.month||0);$("bFill").style.width=Math.min(100,bl.cap?(bl.today||0)/bl.cap*100:0)+"%";
    $("gStages").innerHTML=s.stages.map((x,i)=>`<div class="g-st${i+1===s.stage?" on":i+1<s.stage?" done":""}"><i>${i+1}</i><b>${esc(x.n)}${i+1===s.stage?"<em>Now</em>":""}</b><span>${esc(x.d)}</span></div>`).join("");
    $("gRules").innerHTML=(s.rules||[]).map((r,i)=>`<div class="g-rule"><i>${i+1}</i><span>${esc(r)}</span></div>`).join("");
    $("gLog").innerHTML=(s.log||[]).map(l=>`<div class="g-lg"><span class="lk">${esc(l.k)}<small>${esc(ago(l.t))}</small></span><p>${esc(l.s)}</p></div>`).join("");
  }
  function journal(items){
    $("gJourE").hidden=items.length>0;
    $("gJour").innerHTML=items.map(m=>`<div class="g-j"><span class="sm">${esc(day(m.t))}</span><b>${esc(m.answer)}${m.kind==="idea"&&VERDICT[m.verdict]?`<span class="v">${VERDICT[m.verdict]}</span>`:""}</b><span class="q">${m.kind==="idea"?"Idea":"Asked"}: ${esc(m.text)}</span></div>`).join("");
  }
  function feed(){get("/api/v1/gripp/feed").then(d=>{if(!d||!d.ok)return;journal(d.items||[]);$("gWait").textContent=d.waiting?d.waiting+" in his inbox":"Inbox open"})}

  let kind="q";const PH={q:"What are you building next?",idea:"What should Gripp build, and why?"};
  $("gTabs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;kind=b.dataset.k;[...$("gTabs").children].forEach(x=>x.classList.toggle("on",x===b));$("gText").placeholder=PH[kind]});
  const authed=()=>!!(window.glAuth&&glAuth.me&&glAuth.me.wallet);
  const IDLE="Wallet connected. No personal details.";
  function gate(){const ok=authed();$("gSend").textContent=ok?"Send to Gripp":"Connect wallet to send";if(!$("gSend").disabled&&(!ok||$("gMsg").dataset.s!=="1"))$("gMsg").textContent=ok?IDLE:"Connect a wallet to write to Gripp."}
  addEventListener("gl:auth",gate);gate();
  $("gSend").addEventListener("click",async()=>{
    if(!authed()){const c=document.getElementById("connectBtn")||document.getElementById("connectBtnM");if(c)c.click();return}
    const text=$("gText").value.trim(),msg=$("gMsg"),btn=$("gSend");
    if(text.length<8){msg.textContent="Say a bit more.";return}
    btn.disabled=true;msg.textContent="Sending";
    let r=null;try{const x=await fetch("/api/v1/gripp/ask",{method:"POST",headers:{"content-type":"application/json"},credentials:"same-origin",body:JSON.stringify({kind,text,site:$("gSite").value})});r={s:x.status,j:await x.json().catch(()=>({}))}}catch(e){}
    btn.disabled=false;
    if(r&&r.j.ok){$("gText").value="";msg.dataset.s="1";msg.textContent="In his inbox. He answers in public.";feed()}
    else if(r&&r.s===401){msg.textContent="Connect a wallet to write to Gripp.";if(window.glAuth)glAuth.fetch()}
    else msg.textContent=r&&r.s===429?"Three messages in ten minutes is the limit.":"Did not send. Try again in a minute.";
  });

  get("assets/gripp/fund.json?v=4").then(fund);get("assets/gripp/state.json?v=3").then(state).then(feed);
})();
