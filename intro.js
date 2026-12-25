(() => {
  const KEY = "introSeenV6";
  try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, "1"); } catch {}
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const el = document.createElement("div");
  el.id = "intro";
  el.innerHTML = '<style>' +
    '#intro{position:fixed;inset:0;z-index:10000;background:#03040d;color:#fff;overflow:hidden;cursor:pointer;font-family:"DM Sans",system-ui,sans-serif;opacity:1;transition:opacity .7s,visibility .7s}' +
    '#intro.out{opacity:0;visibility:hidden;pointer-events:none}' +
    '#intro canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '#intro .intro-copy{position:absolute;left:0;right:0;top:50%;transform:translateY(-44%);padding:0 16px;text-align:center;pointer-events:none;z-index:2}' +
    '#intro h2{margin:0;font:900 clamp(38px,10vw,108px)/.98 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:-.065em;color:#fff;text-shadow:0 0 20px #a6aaff,0 0 70px #6975ff,0 0 130px #4d5bff;opacity:0}' +
    '#intro p{margin:19px 0 0;color:#e0e3ff;font-size:clamp(14px,2.3vw,21px);letter-spacing:.04em;opacity:0}' +
    '#intro small{display:block;margin-top:12px;color:#ffd27a;font-size:12px;letter-spacing:.24em;text-transform:uppercase;opacity:0}' +
    '#intro.name h2{animation:grandReveal 1s cubic-bezier(.12,1,.25,1) forwards}' +
    '#intro.name p{animation:copyReveal .7s .28s forwards}' +
    '#intro.name small{animation:copyReveal .7s .5s forwards}' +
    '#intro button{position:absolute;z-index:3;right:17px;bottom:calc(17px + env(safe-area-inset-bottom,0px));padding:8px 18px;border:1px solid #ffffff38;border-radius:99px;background:#ffffff0c;color:#d9dcff;font:500 13px "DM Sans",sans-serif;cursor:pointer}' +
    '@keyframes grandReveal{0%{opacity:0;transform:translateY(55px) scale(.55);filter:blur(22px);letter-spacing:.12em}65%{opacity:1;filter:blur(0)}100%{opacity:1;transform:translateY(0) scale(1);filter:blur(0);letter-spacing:-.065em}}' +
    '@keyframes copyReveal{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}' +
    '@media(prefers-reduced-motion:reduce){#intro{display:none}}' +
    '</style><canvas aria-hidden="true"></canvas><div class="intro-copy"><h2>EST with Zidan</h2><p>Think deeper. Solve smarter.</p><small>Math starts here</small></div><button type="button">Skip intro</button>';
  document.body.appendChild(el);

  const canvas=el.querySelector("canvas"),ctx=canvas.getContext("2d");
  let W=0,H=0,D=1,start=0,closed=false,raf=0;
  const TAU=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a),clamp=v=>Math.max(0,Math.min(1,v));
  const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
  const formulas=[
    "f(x) = x² − 4x + 3","y = mx + b","a² + b² = c²","Δ = b² − 4ac",
    "sin² θ + cos² θ = 1","lim  (f(x+h) − f(x)) / h","∫₀¹ x² dx = ⅓",
    "x = (−b ± √(b² − 4ac)) / 2a","(x − h)² + (y − k)² = r²",
    "Σᵢ₌₁ⁿ i = n(n + 1)/2","P(A ∪ B) = P(A)+P(B)−P(A∩B)",
    "A⁻¹A = I","|v| = √(x² + y²)","tan θ = sin θ / cos θ"
  ];
  const glyphs=["π","θ","∞","∑","√","Δ","∫","∂","∇","λ","μ","α","β","≠","≈","∠","x²","f′(x)"];
  const dust=Array.from({length:150},()=>({x:Math.random(),y:Math.random(),z:rand(.25,1),r:rand(.5,2.2),p:rand(0,TAU)}));
  const floating=Array.from({length:30},(_,i)=>({x:Math.random(),y:Math.random(),s:rand(.13,.42),text:i%3===0?formulas[i%formulas.length]:glyphs[i%glyphs.length],size:rand(13,23),phase:rand(0,TAU)}));
  function resize(){D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*D;canvas.height=H*D;ctx.setTransform(D,0,0,D,0,0);}
  function strokePath(points,color,width=2,glow=0){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin="round";ctx.lineCap="round";ctx.shadowColor=color;ctx.shadowBlur=glow;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();ctx.restore();}
  function text(str,x,y,size,color="#e3e6ff",align="center"){ctx.save();ctx.textAlign=align;ctx.font=size+"px ui-monospace,monospace";ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=12;ctx.fillText(str,x,y);ctx.restore();}
  function grid(cx,cy,spacing,zoom,offset){
    ctx.save();ctx.translate(cx,cy);ctx.scale(zoom,zoom);
    const s=spacing,ox=((offset*s*.12)%s);
    ctx.strokeStyle="#8291ff26";ctx.lineWidth=1/zoom;
    for(let x=-W;x<W*1.5;x+=s){ctx.beginPath();ctx.moveTo(x+ox,-H*2);ctx.lineTo(x+ox,H*2);ctx.stroke();}
    for(let y=-H;y<H*1.5;y+=s){ctx.beginPath();ctx.moveTo(-W*2,y+ox);ctx.lineTo(W*2,y+ox);ctx.stroke();}
    ctx.strokeStyle="#b7c0ff9a";ctx.lineWidth=1.4/zoom;
    ctx.beginPath();ctx.moveTo(-W*2,0);ctx.lineTo(W*2,0);ctx.moveTo(0,-H*2);ctx.lineTo(0,H*2);ctx.stroke();
    ctx.restore();
  }
  function graph(cx,cy,unit,progress,t){
    const maxX=W/(unit*2)+2,pts=[];
    for(let i=0;i<=Math.ceil(W/2);i++){const px=-maxX+i*(maxX*2)/(W/2);const py=.34*px*px-1.15;const x=cx+px*unit,y=cy-py*unit;if(x>=-4&&x<=W+4)pts.push([x,y]);}
    const count=Math.max(2,Math.floor(pts.length*clamp(progress)));strokePath(pts.slice(0,count),"#ffd27a",2.6,17);
    const sin=[];for(let i=0;i<=W/3;i++){const x=i/ W*W;sin.push([x,cy-Math.sin((x/W*4.5)+t*1.1)*unit*.85]);}
    strokePath(sin,"#8da0ff",1.8,13);
    const px=cx+Math.cos(t*1.4)*unit*1.8,py=cy-Math.sin(t*1.4)*unit*1.5;
    strokePath([[cx,cy],[px,py],[px,cy],[cx,cy]],"#ffdc91",1.5,8);
    ctx.fillStyle="#fff0c7";ctx.beginPath();ctx.arc(px,py,4,0,TAU);ctx.fill();
  }
  function geometry(cx,cy,t,scale){
    ctx.save();ctx.translate(cx,cy);ctx.rotate(t*.55);ctx.scale(scale,scale);
    const r=Math.min(W,H)*.19;
    const poly=[];for(let i=0;i<=6;i++){const a=i*TAU/6-Math.PI/2;poly.push([Math.cos(a)*r,Math.sin(a)*r]);}
    strokePath(poly,"#8fa1ff",2.3,16);
    strokePath([[0,-r],[0,r],[r*.866,r*.5],[-r*.866,-r*.5],[0,-r]],"#ffce70",1.5,10);
    ctx.restore();
  }
  function matrix(cx,cy,t,alpha){
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(cx,cy);ctx.rotate(-.2);
    const sz=Math.min(W,H)*.12;
    ctx.strokeStyle="#ffd27a";ctx.lineWidth=2;ctx.shadowColor="#ffd27a";ctx.shadowBlur=15;
    ctx.strokeRect(-sz,-sz,sz*2,sz*2);ctx.beginPath();ctx.moveTo(-sz*.35,-sz);ctx.lineTo(-sz*.35,sz);ctx.moveTo(sz*.35,-sz);ctx.lineTo(sz*.35,sz);ctx.stroke();
    ctx.fillStyle="#fff";ctx.font=Math.max(13,sz*.28)+"px monospace";ctx.textAlign="center";
    ctx.fillText("1", -sz*.65,-sz*.2);ctx.fillText("2",sz*.65,-sz*.2);ctx.fillText("3",-sz*.65,sz*.55);ctx.fillText("4",sz*.65,sz*.55);ctx.restore();
  }
  function frame(now){
    if(closed)return;if(!start)start=now;
    const t=(now-start)/1000,cx=W/2,cy=H/2;
    ctx.clearRect(0,0,W,H);
    const bg=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*.75);bg.addColorStop(0,"#171c4b");bg.addColorStop(.48,"#090d27");bg.addColorStop(1,"#02030a");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    // Starfield accelerates into the camera for the big mathematical dives.
    const speed=1+Math.max(0,t-1.2)*Math.max(0,t-1.2)*.85;
    dust.forEach(d=>{const z=((d.z*1.7+t*speed*.16)%1);const x=cx+(d.x-.5)*W*(.35+z*2.2),y=cy+(d.y-.5)*H*(.35+z*2.2);ctx.globalAlpha=.18+z*.65;ctx.fillStyle=d.z>.75?"#ffd27a":"#cbd2ff";ctx.beginPath();ctx.arc(x,y,d.r*(.4+z),0,TAU);ctx.fill();if(t>2.2&&z>.82){ctx.strokeStyle="#aab6ff55";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-(x-cx)*.06,y-(y-cy)*.06);ctx.stroke();}});ctx.globalAlpha=1;

    // Phase 1: equations flood the screen and assemble around the camera.
    const eqAlpha=1-ease((t-2.0)/.65);
    floating.forEach((f,i)=>{const drift=t*f.s*68*(i%2?1:-1);const y=((f.y*H-drift)%(H+100)+H+100)%(H+100)-45;const x=f.x*W+Math.sin(t*.7+f.phase)*30;ctx.globalAlpha=eqAlpha*(.3+.45*Math.sin(t+f.phase)**2);text(f.text,x,y,f.size,i%4===0?"#ffd27a":"#cbd2ff","left");});
    ctx.globalAlpha=1;
    if(t<2.9){
      const a=ease(t/.3)*(1-ease((t-2.6)/.3));ctx.globalAlpha=a;
      text("ALGEBRA  /  FUNCTIONS  /  GEOMETRY",cx,H*.14,Math.max(11,W*.018),"#c0c8ff");
      text("x²     √x     ∫f(x)dx     sin θ     Δ",cx,H*.86,Math.max(13,W*.025),"#ffd27a");ctx.globalAlpha=1;
    }

    // Phase 2: the graph expands toward the viewer, then the camera dives through it.
    const dive=ease((t-2.15)/1.65),zoom=1+dive*7.5;
    if(t>1.7&&t<5.35){
      ctx.save();ctx.translate(cx,cy);ctx.scale(zoom,zoom);ctx.translate(-cx,-cy);
      grid(cx,cy,Math.max(34,Math.min(65,W/10)),1,t*2.2);
      graph(cx,cy,Math.max(24,Math.min(48,W/15)),ease((t-1.85)/.8),t);
      ctx.restore();
      const flash=ease((t-4.45)/.48)*(1-ease((t-4.95)/.28));
      if(flash){ctx.fillStyle="rgba(215,225,255,"+(flash*.35)+")";ctx.fillRect(0,0,W,H);}
    }

    // Phase 3: geometric construction and matrix emerge from the graph tunnel.
    const geo=ease((t-4.55)/.65)*(1-ease((t-6.15)/.55));
    if(geo>0){geometry(cx,cy,t,geo*(.8+Math.sin(t*2)*.08));matrix(cx+Math.min(W,H)*.29,cy-Math.min(W,H)*.18,t,geo*.8);text("a² + b² = c²",cx,cy+Math.min(W,H)*.31,Math.max(14,W*.023),"#ffe0a0");}
    // Phase 4: particles converge into the brand reveal.
    const converge=ease((t-6.0)/.85);
    if(converge>0){
      dust.forEach((d,i)=>{const x=cx+(d.x-.5)*W*(1-converge*.96),y=cy+(d.y-.5)*H*(1-converge*.96);ctx.globalAlpha=converge*.8;ctx.fillStyle=i%4===0?"#ffd27a":"#aebaff";ctx.beginPath();ctx.arc(x,y,1+d.r*converge,0,TAU);ctx.fill();});
      ctx.globalAlpha=1;const ring=Math.min(W,H)*(.08+converge*.42);ctx.strokeStyle="rgba(155,170,255,"+(1-converge)*.55+")";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx,cy,ring,0,TAU);ctx.stroke();
    }
    if(t>6.55)el.classList.add("name");
    if(t>9.1){close();return;}
    raf=requestAnimationFrame(frame);
  }
  function close(){if(closed)return;closed=true;cancelAnimationFrame(raf);clearTimeout(safety);removeEventListener("keydown",onKey);removeEventListener("resize",resize);el.classList.add("out");setTimeout(()=>el.remove(),750);}
  function onKey(e){if(e.key==="Escape"||e.key==="Enter")close();}
  const safety=setTimeout(close,11500);
  el.querySelector("button").addEventListener("click",e=>{e.stopPropagation();close();});
  el.addEventListener("click",close);addEventListener("keydown",onKey);addEventListener("resize",resize);
  resize();
  const begin=()=>{if(!closed)raf=requestAnimationFrame(frame);};
  try{Promise.race([document.fonts.load('900 80px "Bricolage Grotesque"'),new Promise(r=>setTimeout(r,500))]).then(begin,begin);}catch{begin();}
})();