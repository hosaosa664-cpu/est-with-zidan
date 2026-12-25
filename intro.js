(() => {
  const KEY = "introSeenV8";
  try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, "1"); } catch {}
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const el=document.createElement("div");
  el.id="intro";
  el.innerHTML='<style>'+
    '#intro{position:fixed;inset:0;z-index:10000;background:#03040d;color:#fff;overflow:hidden;cursor:pointer;font-family:"DM Sans",system-ui,sans-serif;transition:opacity .45s,visibility .45s}'+
    '#intro.out{opacity:0;visibility:hidden;pointer-events:none}#intro canvas{position:absolute;inset:0;width:100%;height:100%}'+
    '#intro .intro-copy{position:absolute;left:0;right:0;top:50%;transform:translateY(-44%);padding:0 16px;text-align:center;pointer-events:none;z-index:2}'+
    '#intro h2{margin:0;font:900 clamp(38px,10vw,108px)/.98 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:-.065em;color:#fff;text-shadow:0 0 22px #a6aaff,0 0 75px #6975ff;opacity:0}'+
    '#intro p{margin:14px 0 0;color:#e0e3ff;font-size:clamp(14px,2.3vw,21px);opacity:0}#intro small{display:block;margin-top:9px;color:#ffd27a;font-size:11px;letter-spacing:.24em;text-transform:uppercase;opacity:0}'+
    '#intro.name h2{animation:reveal .72s cubic-bezier(.12,1,.25,1) forwards}#intro.name p{animation:copy .45s .16s forwards}#intro.name small{animation:copy .45s .28s forwards}'+
    '#intro button{position:absolute;z-index:3;right:15px;bottom:calc(15px + env(safe-area-inset-bottom,0px));padding:7px 16px;border:1px solid #ffffff38;border-radius:99px;background:#ffffff0c;color:#d9dcff;font:13px "DM Sans",sans-serif}'+
    '@keyframes reveal{from{opacity:0;transform:translateY(25px) scale(.78);filter:blur(10px)}to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}@keyframes copy{to{opacity:1;transform:translateY(0)}}'+
    '</style><canvas aria-hidden="true"></canvas><div class="intro-copy"><h2>EST with Zidan</h2><p>Think deeper. Solve smarter.</p><small>Math starts here</small></div><button type="button">Skip</button>';
  document.body.appendChild(el);

  const canvas=el.querySelector("canvas"),c=canvas.getContext("2d");
  let W=0,H=0,start=0,raf=0,closed=false;
  const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v);},TAU=Math.PI*2;
  const stars=Array.from({length:100},()=>({x:Math.random(),y:Math.random(),r:.5+Math.random()*1.5}));
  function resize(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*d;canvas.height=H*d;c.setTransform(d,0,0,d,0,0);}
  function glow(str,x,y,font,color,blur=15){c.save();c.font=font;c.textAlign="center";c.textBaseline="middle";c.fillStyle=color;c.shadowColor=color;c.shadowBlur=blur;c.fillText(str,x,y);c.restore();}
  function perspectiveFloor(vanishX,vanishY,shift,alpha){
    c.save();c.globalAlpha=alpha;c.strokeStyle="#8998ff";c.lineWidth=1;
    for(let i=-12;i<=12;i++){c.beginPath();c.moveTo(vanishX+i*10,vanishY);c.lineTo(vanishX+i*W*.12+shift,H*1.15);c.stroke();}
    for(let j=1;j<=9;j++){const p=j/9,y=vanishY+(H-vanishY)*p*p;c.beginPath();c.moveTo(-W,y);c.lineTo(W*2,y);c.stroke();}
    c.restore();
  }
  function frame(now){
    if(closed)return;if(!start)start=now;
    const t=(now-start)/1000,cx=W/2,cy=H/2,s=Math.min(W,H);
    c.clearRect(0,0,W,H);
    const bg=c.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*.8);bg.addColorStop(0,"#171c4b");bg.addColorStop(.55,"#090d27");bg.addColorStop(1,"#02030a");c.fillStyle=bg;c.fillRect(0,0,W,H);

    const pan=ease((t-.65)/1.55),dive=ease((t-1.65)/.8),fade=1-ease((t-2.65)/.35);
    stars.forEach((p,i)=>{const z=(p.y+t*(.13+pan*.42))%1,x=cx+(p.x-.5)*W*(.4+z*2.1),y=cy+(p.y-.5)*H*(.4+z*2.1);c.globalAlpha=.18+z*.65;c.fillStyle=i%6===0?"#ffd27a":"#cbd2ff";c.beginPath();c.arc(x,y,p.r*(.5+z),0,TAU);c.fill();});
    c.globalAlpha=1;

    // Perspective floor and a tilted 3D coordinate grid.
    const vanX=cx+pan*W*.28,vanY=H*.43;
    perspectiveFloor(vanX,vanY,pan*W*.18,.6*fade);
    c.save();c.globalAlpha=.34*fade;c.strokeStyle="#8291ff";c.lineWidth=1;
    const shift=pan*W*.5;
    for(let i=-8;i<=8;i++){const x=cx+i*55-shift;c.beginPath();c.moveTo(x,0);c.lineTo(x+pan*W*.35,H);c.stroke();}
    c.restore();

    // Pi is a solid extruded object: layered side faces, bevel-like glow and a moving camera angle.
    const appear=ease(t/.35),cameraAngle=pan*.62,piX=cx+s*.08+pan*s*.38,piY=cy+Math.sin(t*1.6)*4;
    const scale=(.72+ease(t/.6)*.25)*(1+dive*2.8);
    c.save();c.translate(piX,piY);c.transform(1,-.08+cameraAngle*.24,.22-cameraAngle*.12,1,0,0);c.scale(scale,scale);
    const fontSize=s*.88;
    c.font='900 '+fontSize+'px Georgia,serif';c.textAlign="center";c.textBaseline="middle";
    c.globalAlpha=appear*fade;
    // Extruded depth layers create a dimensional side wall.
    for(let k=16;k>=1;k--){c.fillStyle=k>11?"#343e91":k>6?"#5364ca":"#8291ff";c.shadowBlur=0;c.fillText("π",-k*1.35,k*.8);}
    c.shadowColor="#8d9cff";c.shadowBlur=38;c.fillStyle="#f7f7ff";c.fillText("π",0,0);
    c.shadowBlur=0;c.strokeStyle="#ffd27a";c.lineWidth=2.2;c.globalAlpha=appear*fade*.85;
    c.beginPath();c.ellipse(0,0,fontSize*.31,fontSize*.43,-.18,0,TAU);c.stroke();
    c.restore();c.globalAlpha=1;

    // A gold orbital path sweeps around the symbol as the camera passes its left side.
    const orbit=ease((t-.35)/.25)*(1-ease((t-2.45)/.3));
    if(orbit>0){
      c.save();c.globalAlpha=orbit;c.strokeStyle="#ffd27a";c.lineWidth=2;c.shadowColor="#ffd27a";c.shadowBlur=16;
      c.beginPath();c.ellipse(cx+s*.12+pan*s*.12,cy,s*.34,s*.12,-.22,0,TAU);c.stroke();
      const a=t*3.2,ox=cx+s*.12+pan*s*.12+Math.cos(a)*s*.34,oy=cy+Math.sin(a)*s*.12;
      c.fillStyle="#fff2cc";c.beginPath();c.arc(ox,oy,4,0,TAU);c.fill();c.restore();
      glow("π = 3.14159265…",cx,H*.86,Math.max(12,s*.026)+"px monospace","#ffe0a0",12);
    }
    if(t>2.75)el.classList.add("name");
    if(t>4.25){close();return;}
    raf=requestAnimationFrame(frame);
  }
  function close(){if(closed)return;closed=true;cancelAnimationFrame(raf);clearTimeout(safety);removeEventListener("keydown",onKey);removeEventListener("resize",resize);el.classList.add("out");setTimeout(()=>el.remove(),500);}
  function onKey(e){if(e.key==="Escape"||e.key==="Enter")close();}
  const safety=setTimeout(close,6500);
  el.querySelector("button").addEventListener("click",e=>{e.stopPropagation();close();});
  el.addEventListener("click",close);addEventListener("keydown",onKey);addEventListener("resize",resize);
  resize();raf=requestAnimationFrame(frame);
})();