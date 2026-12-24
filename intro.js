(() => {
  const KEY = "introSeenV3";
  try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, "1"); } catch {}
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = document.createElement("div");
  el.id = "intro";
  el.innerHTML = \`<style>
#intro{position:fixed;inset:0;z-index:10000;background:radial-gradient(120% 80% at 50% 55%,#1c1d4a,#070816 65%,#03040b);color:#fff;text-align:center;cursor:pointer;overflow:hidden;transition:opacity 1.1s,visibility 1.1s;font-family:"DM Sans",system-ui,sans-serif}
#intro.out{opacity:0;visibility:hidden;pointer-events:none}
#intro canvas{position:absolute;inset:0;width:100%;height:100%}
#intro div{position:absolute;left:0;right:0;top:50%;transform:translateY(-55%);padding:0 20px}
#intro h2{margin:0;color:#fff;font:800 clamp(34px,8.5vw,92px)/1.05 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:-.035em;text-shadow:0 0 18px #fff8,0 0 60px #7d7eff;opacity:0}
#intro p{margin:18px 0 0;font-size:clamp(15px,2.2vw,21px);color:#c9cbff;opacity:0}
#intro small{display:block;margin-top:10px;font-size:13px;color:#ffcf70;opacity:0}
#intro.name h2{animation:drop 1.5s cubic-bezier(.16,1,.3,1) forwards}
#intro.name p{animation:rise 1s .8s forwards}
#intro.name small{animation:rise 1s 1.25s forwards}
#intro button{position:absolute;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));background:none;border:1px solid #fff3;border-radius:99px;color:#aab;padding:8px 18px;font:500 13px "DM Sans",sans-serif;cursor:pointer}
@keyframes drop{from{opacity:0;transform:translateY(-55vh) scale(1.25);filter:blur(16px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes rise{from{opacity:0;transform:translateY(14px);filter:blur(6px)}to{opacity:1;transform:none;filter:blur(0)}}
</style><canvas aria-hidden="true"></canvas><div><h2>EST with Zidan</h2><p>Every problem has a way in.</p><small>Master SAT Math</small></div><button type="button">Skip</button>\`;
  document.body.appendChild(el);
  const cv = el.querySelector("canvas"), g = cv.getContext("2d");
  let W, H, word = [], done = false, start;
  const R = Math.random;
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => (v = clamp(v)) * v * (3 - 2 * v);
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    const o = document.createElement("canvas"), x = o.getContext("2d");
    o.width = W; o.height = 120;
    x.font = \`800 \${Math.min(W * .14, 84)}px "Bricolage Grotesque", system-ui, sans-serif\`;
    x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("ENTER", W / 2, 60);
    const data = x.getImageData(0, 0, o.width, 120).data; word = [];
    for (let j = 0; j < 120; j += 3) for (let i = 0; i < o.width; i += 3)
      if (data[(j * o.width + i) * 4 + 3] > 128) word.push({ x: i, y: j - 60, dx: (R() - .5) * 260, dy: R() * -220 + 60, s: R() });
  }
  const syms = ["\u03c0", "\u221ax", "\u2211", "x\u00b2", "\u03b8", "\u0394", "f(x)", "\u222b"];
  const stars = Array.from({ length: innerWidth < 700 ? 170 : 320 }, (_, i) => ({ x: R(), y: R(), z: R() * .8 + .2, s: i % 22 ? null : syms[(i / 22) % syms.length | 0] }));
  function frame(now) {
    if (done) return; start ??= now;
    const t = (now - start) / 1000, dive = ease((t - 2.1) / 1.8), hz = H * (.56 - dive * .95);
    g.clearRect(0, 0, W, H);
    g.globalAlpha = ease(t / 1.4) * (1 - dive); g.lineWidth = 1; g.strokeStyle = "#6668e855"; g.beginPath();
    for (let i = -14; i <= 14; i++) { g.moveTo(W / 2, hz); g.lineTo(W / 2 + i * W * .16, hz + H); }
    for (let k = 0; k < 14; k++) { const z = (k + 1 - (t * .7) % 1), y = hz + H * .55 / z; g.moveTo(0, y); g.lineTo(W, y); }
    g.stroke();
    const p = ease((t - .3) / 1.6); g.strokeStyle = "#ffcf70"; g.lineWidth = 2; g.shadowColor = "#ffcf70"; g.shadowBlur = 18; g.beginPath();
    for (let i = 0; i <= 80 * p; i++) { const u = i / 40 - 1; g[i ? "lineTo" : "moveTo"](W / 2 + u * W * .46, hz - 6 - u * u * H * .26); }
    g.stroke(); g.shadowBlur = 0;
    const rush = Math.sin(Math.PI * clamp((t - 2) / 2.2));
    stars.forEach(s => {
      const y = (((s.y - t * .012 * s.z - ease((t - 2) / 2.4) * 2.6 * s.z) % 1) + 1) % 1 * H, x = s.x * W;
      g.globalAlpha = ease((t - .5) / 2) * s.z * (s.s ? .35 : .7); g.fillStyle = "#cfd1ff";
      if (s.s) { g.font = \`\${12 + s.z * 16}px Georgia, serif\`; g.fillText(s.s, x, y); }
      else g.fillRect(x, y, s.z * 2, s.z * 2 + rush * 60 * s.z);
    });
    const q = ease((t - 1.9) / 1); g.fillStyle = "#fff";
    word.forEach(w => { g.globalAlpha = ease((t - .7 - w.s * .4) / .6) * (1 - q); g.fillRect(w.x + w.dx * q * q, H * .44 + w.y + w.dy * q, 2.4, 2.4); });
    g.globalAlpha = 1;
    if (t > 3.5) el.classList.add("name");
    if (t > 7) return close();
    requestAnimationFrame(frame);
  }
  function close() {
    if (done) return; done = true; clearTimeout(safety); removeEventListener("keydown", key); removeEventListener("resize", size);
    el.classList.add("out"); setTimeout(() => el.remove(), 1200);
  }
  const key = e => { if (e.key === "Escape" || e.key === "Enter") close(); };
  const safety = setTimeout(close, 9000); el.onclick = close; addEventListener("keydown", key); addEventListener("resize", size);
  try {
    const go = () => { size(); requestAnimationFrame(frame); };
    Promise.race([document.fonts.load('800 80px "Bricolage Grotesque"'), new Promise(r => setTimeout(r, 500))]).then(go, go);
  } catch { close(); }
})();