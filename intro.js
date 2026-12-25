(() => {
  const KEY = "introSeenV7";
  try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, "1"); } catch {}
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const el = document.createElement("div");
  el.id = "intro";
  el.innerHTML = '<style>' +
    '#intro{position:fixed;inset:0;z-index:10000;background:#03040d;color:#fff;overflow:hidden;cursor:pointer;font-family:"DM Sans",system-ui,sans-serif;transition:opacity .55s,visibility .55s}' +
    '#intro.out{opacity:0;visibility:hidden;pointer-events:none}' +
    '#intro canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '#intro .intro-copy{position:absolute;left:0;right:0;top:50%;transform:translateY(-44%);padding:0 16px;text-align:center;pointer-events:none;z-index:2}' +
    '#intro h2{margin:0;font:900 clamp(38px,10vw,108px)/.98 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:-.065em;color:#fff;text-shadow:0 0 22px #a6aaff,0 0 75px #6975ff;opacity:0}' +
    '#intro p{margin:16px 0 0;color:#e0e3ff;font-size:clamp(14px,2.3vw,21px);opacity:0}' +
    '#intro small{display:block;margin-top:10px;color:#ffd27a;font-size:11px;letter-spacing:.24em;text-transform:uppercase;opacity:0}' +
    '#intro.name h2{animation:reveal .8s cubic-bezier(.12,1,.25,1) forwards}' +
    '#intro.name p{animation:copy .5s .2s forwards}#intro.name small{animation:copy .5s .35s forwards}' +
    '#intro button{position:absolute;z-index:3;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));padding:8px 17px;border:1px solid #ffffff38;border-radius:99px;background:#ffffff0c;color:#d9dcff;font:13px "DM Sans",sans-serif}' +
    '@keyframes reveal{from{opacity:0;transform:translateY(30px) scale(.75);filter:blur(12px)}to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}@keyframes copy{to{opacity:1;transform:translateY(0)}}' +
    '</style><canvas aria-hidden="true"></canvas><div class="intro-copy"><h2>EST with Zidan</h2><p>Think deeper. Solve smarter.</p><small>Math starts here</small></div><button type="button">Skip</button>';
  document.body.appendChild(el);

  const canvas=el.querySelector("canvas"),c=canvas.getContext("2d");
  let W=0,H=0,start=0,raf=0,closed=false;
  const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v);};
  const stars=Array.from({length:115},()=>({x:Math.random(),y:Math.random(),r:.5+Math.random()*1.8}));
  function resize(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*d;canvas.height=H*d;c.setTransform(d,0,0,d,0,0);}
  function glowText(str,x,y,font,color,blur=20){c.save();c.font=font;c.textAlign="center";c.textBaseline="middle";c.fillStyle=color;c.shadowColor=color;c.shadowBlur=blur;c.fillText(str,x,y);c.restore();}
  function frame(now){
    if(closed)return;if(!start)start=now;
    const t=(now-start)/1000,cx=W/2,cy=H/2,small=Math.min(W,H);
    c.clearRect(0,0,W,H);
    const bg=c.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*.8);bg.addColorStop(0,"#171c4b");bg.addColorStop(.55,"#090d27");bg.addColorStop(1,"#02030a");c.fillStyle=bg;c.fillRect(0,0,W,H);

    // Stars streak toward the viewer as the camera begins its move.
    const speed=1+Math.max(0,t-1)*2.8;
    stars.forEach((s,i)=>{const z=(s.y+t*speed*.22)%1,x=cx+(s.x-.5)*W*(.35+z*1.8),y=cy+(s.y-.5)*H*(.35+z*1.8);c.globalAlpha=.2+z*.7;c.fillStyle=i%5===0?"#ffd27a":"#cbd2ff";c.beginPath();c.arc(x,y,s.r*(.5+z),0,Math.PI*2);c.fill();});
    c.globalAlpha=1;

    // A giant glowing pi symbol becomes the landmark the camera moves past.
    const appear=ease(t/.55),pan=ease((t-1.05)/1.35),push=ease((t-2.2)/.75);
    const piX=cx+small*.24-pan*small*.88;
    const piY=cy+Math.sin(t*1.4)*5;
    c.save();
    c.translate(piX,piY);
    c.transform(1,-.05+pan*.18,.18-pan*.12,1,0,0);
    const piSize=small*(.9+push*2.5);
    c.globalAlpha=appear*(1-push*.9);
    c.font='900 '+piSize+'px Georgia,serif';c.textAlign="center";c.textBaseline="middle";
    c.fillStyle="#f8f7ff";c.shadowColor="#8792ff";c.shadowBlur=42;c.fillText("π",0,0);
    c.shadowBlur=0;c.strokeStyle="#ffd27a";c.lineWidth=Math.max(1.5,small*.003);c.globalAlpha=appear*.8*(1-push);
    c.beginPath();c.ellipse(0,0,piSize*.34,piSize*.43,-.12,0,Math.PI*2);c.stroke();
    c.restore();c.globalAlpha=1;

    // Parallax coordinate lines make the leftward camera travel obvious.
    const gridAlpha=ease(t/.35)*(1-ease((t-3.05)/.5));
    c.save();c.globalAlpha=gridAlpha*.6;c.strokeStyle="#8998ff";c.lineWidth=1;
    const shift=(pan*W*.48)%54;
    for(let x=-54;x<W+54;x+=54){c.beginPath();c.moveTo(x-shift,0);c.lineTo(x-shift,H);c.stroke();}
    for(let y=cy%54;y<H;y+=54){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
    c.restore();c.globalAlpha=1;

    // A concise mathematical orbit and a quick equation flash.
    const orbit=ease((t-.45)/.35)*(1-ease((t-2.8)/.35));
    if(orbit>0){
      c.save();c.globalAlpha=orbit;c.strokeStyle="#ffd27a";c.lineWidth=2;c.shadowColor="#ffd27a";c.shadowBlur=15;
      c.beginPath();c.ellipse(cx+small*.12-pan*small*.55,cy,small*.36,small*.13,-.2,0,Math.PI*2);c.stroke();
      const a=t*2.7,ox=cx+small*.12-pan*small*.55+Math.cos(a)*small*.36,oy=cy+Math.sin(a)*small*.13;
      c.fillStyle="#fff0c8";c.beginPath();c.arc(ox,oy,4,0,Math.PI*2);c.fill();c.restore();
      glowText("π = 3.14159265…",cx,H*.84,Math.max(13,small*.027)+"px monospace","#ffe0a0",12);
    }
    if(t>3.15)el.classList.add("name");
    if(t>5.35){close();return;}
    raf=requestAnimationFrame(frame);
  }
  function close(){if(closed)return;closed=true;cancelAnimationFrame(raf);clearTimeout(safety);removeEventListener("keydown",onKey);removeEventListener("resize",resize);el.classList.add("out");setTimeout(()=>el.remove(),600);}
  function onKey(e){if(e.key==="Escape"||e.key==="Enter")close();}
  const safety=setTimeout(close,7500);
  el.querySelector("button").addEventListener("click",e=>{e.stopPropagation();close();});
  el.addEventListener("click",close);addEventListener("keydown",onKey);addEventListener("resize",resize);
  resize();raf=requestAnimationFrame(frame);
})();