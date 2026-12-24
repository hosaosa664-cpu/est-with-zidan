(() => {
  const KEY = "introSeenV5";
  try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, "1"); } catch {}
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = document.createElement("div");
  el.id = "intro";
  el.innerHTML = '<style>' +
  '#intro{position:fixed;inset:0;z-index:10000;background:radial-gradient(ellipse at 50% 45%,#171b49 0%,#080a1d 58%,#03040b 100%);color:#fff;text-align:center;overflow:hidden;cursor:pointer;font-family:"DM Sans",system-ui,sans-serif;transition:opacity .65s,visibility .65s}' +
  '#intro.out{opacity:0;visibility:hidden;pointer-events:none}' +
  '#intro canvas{position:absolute;inset:0;width:100%;height:100%}' +
  '#intro .intro-copy{position:absolute;left:0;right:0;top:50%;padding:0 18px;transform:translateY(-42%);pointer-events:none}' +
  '#intro h2{margin:0;color:#fff;font:800 clamp(35px,9vw,96px)/1.02 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:-.045em;text-shadow:0 0 18px #fff8,0 0 55px #777cff;opacity:0}' +
  '#intro p{margin:16px 0 0;font-size:clamp(14px,2.2vw,21px);color:#d5d7ff;opacity:0}' +
  '#intro small{display:block;margin-top:9px;font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:#ffcf70;opacity:0}' +
  '#intro.name h2{animation:mathReveal .75s cubic-bezier(.16,1,.3,1) forwards}' +
  '#intro.name p{animation:fadeUp .6s .25s forwards}' +
  '#intro.name small{animation:fadeUp .6s .45s forwards}' +
  '#intro button{position:absolute;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));background:#ffffff0b;border:1px solid #ffffff35;border-radius:99px;color:#c5c8ee;padding:8px 18px;font:500 13px "DM Sans",sans-serif;cursor:pointer}' +
  '@keyframes mathReveal{from{opacity:0;transform:translateY(24px) scale(.82);filter:blur(12px)}to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}' +
  '@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}' +
  '@media(prefers-reduced-motion:reduce){#intro{display:none}}' +
  '</style><canvas aria-hidden="true"></canvas><div class="intro-copy"><h2>EST with Zidan</h2><p>Every problem has a way in.</p><small>Master SAT Math</small></div><button type="button">Skip</button>';
  document.body.appendChild(el);
  const cv=el.querySelector("canvas"),g=cv.getContext("2d");
  let W=0,H=0,start=0,done=false;
  const clamp=v=>Math.max(0,Math.min(1,v));
  const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
  const formulas=["f(x) = x² − 4x + 3","y = mx + b","a² + b² = c²","Σ (n + 1)","√(x² + y²)","sin²θ + cos²θ = 1","Δ = b² − 4ac","∫ f(x) dx","P(A ∩ B)","x = (−b ± √Δ) / 2a"];
  const symbols=["π","θ","∞","∑","√","Δ","∫","∠","≠","≤","x²","f(x)"];
  const R=Math.random;
  const notes=Array.from({length:34},(_,i)=>({x:R(),y:R(),speed:.12+R()*.25,size:13+R()*12,text:i%2?symbols[i%symbols.length]:formulas[i%formulas.length],alpha:.18+R()*.38}));
  function size(){
    const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
    cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
  }
  function line(x1,y1,x2,y2,color,width=1){
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  }
  function frame(now){
    if(done)return;if(!start)start=now;
    const t=(now-start)/1000,zoom=smooth((t-3.25)/1.05),reveal=smooth((t-4.05)/.5);
    g.clearRect(0,0,W,H);
    const cx=W*.5,cy=H*.51,scale=1+zoom*2.4;
    // Scrolling coordinate plane with a gradual camera push toward the graph.
    g.save();g.translate(cx,cy);g.scale(scale,scale);g.translate(-cx,-cy+(t*42)%58);
    const step=Math.max(26,Math.min(58,W/11));
    for(let x=cx%step;x<W;x+=step)line(x,0,x,H,"#8290ff22");
    for(let y=cy%step;y<H;y+=step)line(0,y,W,y,"#8290ff22");
    line(0,cy,W,cy,"#aab2ff77",1.3);line(cx,0,cx,H,"#aab2ff77",1.3);
    g.fillStyle="#aeb7ff99";g.font="10px monospace";
    for(let i=-7;i<=7;i++){
      if(!i)continue;
      const x=cx+i*step,y=cy-i*step;
      if(x>12&&x<W-12){line(x,cy-4,x,cy+4,"#aab2ff77");g.fillText(String(i),x-3,cy+16);}
      if(y>12&&y<H-12){line(cx-4,y,cx+4,y,"#aab2ff77");if(i%2===0)g.fillText(String(i),cx+8,y+3);}
    }
    const drawCurve=(fn,color,width,phase=0)=>{
      g.strokeStyle=color;g.lineWidth=width/scale;g.shadowColor=color;g.shadowBlur=13/scale;g.beginPath();
      for(let px=0;px<=W;px+=3){const x=(px-cx)/(step*2.2),py=cy-fn(x,phase)*step*1.5;if(px===0)g.moveTo(px,py);else g.lineTo(px,py);}
      g.stroke();g.shadowBlur=0;
    };
    drawCurve(x=>.42*x*x-1.2,"#ffcf70",2.2);
    drawCurve((x,p)=>Math.sin(x*1.45+p)*1.2,"#8c9bff",1.5,t*1.3);
    const vx=cx+Math.cos(t*1.15)*step*3,vy=cy-Math.sin(t*1.15)*step*2.2;
    line(cx,cy,vx,vy,"#ffcf70",2);line(vx,vy,vx,cy,"#ffcf7066",1.2);line(vx,cy,cx,cy,"#ffcf7066",1.2);
    g.fillStyle="#ffcf70";g.beginPath();g.arc(vx,vy,3.5,0,Math.PI*2);g.fill();
    g.fillStyle="#ffdf9b";g.font="12px monospace";g.fillText("r",cx+(vx-cx)*.53+8,cy+(vy-cy)*.53);
    g.restore();
    // Equations and symbols scroll through the scene in layered depth.
    notes.forEach((n,i)=>{
      const drift=t*n.speed*52*(i%2?1:-1);
      const y=((n.y*H-drift)%(H+90)+(H+90))%(H+90)-35;
      const x=n.x*W+Math.sin(t*.55+i)*18;
      g.globalAlpha=n.alpha*(1-reveal*.75);g.fillStyle=i%3===0?"#ffcf70":"#d3d7ff";
      g.font=n.size+"px "+(i%2?"Georgia":"monospace");g.fillText(n.text,x,y);
    });
    if(t>2.7&&t<4.65){
      const a=smooth((t-2.7)/.35)*(1-smooth((t-4.1)/.5));
      g.globalAlpha=a;g.textAlign="center";g.fillStyle="#fff";
      g.font="600 "+Math.min(18,W*.035)+"px monospace";g.fillText("f(x) = x² − 4x + 3",W/2,H*.15);
      g.fillStyle="#ffcf70";g.font=Math.min(13,W*.025)+"px monospace";
      g.fillText("SOLVE  •  GRAPH  •  MASTER",W/2,H*.15+24);g.textAlign="left";
    }
    g.globalAlpha=1;
    if(t>4.05)el.classList.add("name");
    if(t>6.15)return close();
    requestAnimationFrame(frame);
  }
  function close(){
    if(done)return;done=true;clearTimeout(safety);
    removeEventListener("keydown",key);removeEventListener("resize",size);
    el.classList.add("out");setTimeout(()=>el.remove(),700);
  }
  const key=e=>{if(e.key==="Escape"||e.key==="Enter")close();};
  const safety=setTimeout(close,9000);
  el.querySelector("button").addEventListener("click",e=>{e.stopPropagation();close();});
  el.addEventListener("click",close);addEventListener("keydown",key);addEventListener("resize",size);
  try{
    const go=()=>{size();requestAnimationFrame(frame);};
    Promise.race([document.fonts.load('800 80px "Bricolage Grotesque"'),new Promise(r=>setTimeout(r,500))]).then(go,go);
  }catch{close();}
})();