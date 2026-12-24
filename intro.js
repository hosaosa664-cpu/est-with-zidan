(() => {
  try {
    if (sessionStorage.getItem("introSeenCinematicV2")) return;
    sessionStorage.setItem("introSeenCinematicV2", "1");
  } catch {}
  if (/exam/i.test(location.pathname)) return;

  const style = document.createElement("style");
  style.textContent = `
    #intro{position:fixed;inset:0;z-index:10000;background:radial-gradient(ellipse at center,#141a2e 0%,#000 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;color:#fff;text-align:center;font-family:Georgia,serif;transition:opacity 1.2s;cursor:pointer}
    #intro.out{opacity:0;pointer-events:none}
    #intro canvas{position:absolute;inset:0;width:100%;height:100%}
    #intro i{position:absolute;left:0;right:0;height:11vh;background:#000;z-index:2}
    #intro h1{position:relative;margin:0;padding:0 16px;font-weight:400;font-size:clamp(26px,6vw,68px);text-transform:uppercase;background:linear-gradient(100deg,#b8975a 35%,#fff6dc 50%,#b8975a 65%) 100% 0/300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:reveal 2.4s .5s both,shine 2s 2s forwards}
    #intro b{position:relative;width:min(420px,70vw);height:1px;margin:22px;background:linear-gradient(90deg,transparent,#d4b470,transparent);animation:line 1.6s 1.6s both}
    #intro p{position:relative;margin:0;font:300 12px sans-serif;letter-spacing:.5em;color:#aab;animation:fade 1.5s 2.4s both}
    @keyframes reveal{from{opacity:0;letter-spacing:.5em;filter:blur(14px);transform:scale(1.12)}to{opacity:1;letter-spacing:.12em;filter:blur(0);transform:scale(1)}}
    @keyframes shine{to{background-position:0 0}}
    @keyframes line{from{transform:scaleX(0)}}
    @keyframes fade{from{opacity:0}}`;
  document.head.appendChild(style);

  const intro = document.createElement("div");
  intro.id = "intro";
  intro.innerHTML = `<canvas></canvas><i style="top:0"></i><h1>EST with Zidan</h1><b></b><p>MASTER THE MATH</p><i style="bottom:0"></i>`;
  document.body.appendChild(intro);

  const canvas = intro.querySelector("canvas");
  const c = canvas.getContext("2d");
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  const dust = Array.from({ length: 90 }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.8 + 0.3,
    v: Math.random() * 0.4 + 0.1
  }));
  (function draw() {
    if (!intro.isConnected) return;
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = "rgba(212,180,112,.6)";
    dust.forEach(d => {
      d.y = d.y < 0 ? canvas.height : d.y - d.v;
      c.beginPath();
      c.arc(d.x, d.y, d.r, 0, 7);
      c.fill();
    });
    requestAnimationFrame(draw);
  })();

  const close = () => {
    intro.classList.add("out");
    setTimeout(() => intro.remove(), 1200);
  };
  intro.onclick = close;
  setTimeout(close, 5000);
})();