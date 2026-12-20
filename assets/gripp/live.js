/* Gripp's desk, lower half: the parts that are not data still move.
   Reveal on scroll, a focus that walks through the end goal, and a second focus that walks through the five machine jobs. */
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

  /* 4. the five machine jobs: the focus walks through them, one at a time */
  const steps=all(".g-end-live>div");if(!steps.length)return;
  if(calm){steps.forEach(e=>e.classList.add("act","still"));return}
  const STEP=3000;let k=0,hold=false;
  const set=i=>steps.forEach((e,j)=>{e.style.setProperty("--t",STEP+"ms");e.classList.toggle("act",j===i)});
  set(0);setInterval(()=>{if(!hold){k=(k+1)%steps.length;set(k)}},STEP);
  steps.forEach((e,i)=>{e.addEventListener("mouseenter",()=>{hold=true;k=i;set(i)});e.addEventListener("mouseleave",()=>hold=false)});
})();
