(() => {
  const KEY = "introSeenV4";
  try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, "1"); } catch {}
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = document.createElement("div");
  el.id = "intro";
  el.innerHTML = `<style>
#intro{position:fixed;inset:0;z-index:10000;background:radial-gradient(120% 80% at 50% 55%,#1c1d4a,#070816 65%,#03040b);color:#fff;text-align:center;cursor:pointer;overflow:hidden;transition:opacity .8s,visibility .8s,transform .8s;font-family:"DM Sans",system-ui,sans-serif}
#intro.out{transform:scale(1.35);opacity:0;visibility:hidden;pointer-events:none}
#intro canvas{position:absolute;inset:0;width:100%;height:100%}
#intro div{position:absolute;left:0;right:0;top:50%;transform:translateY(-55%);padding:0 20px}
#intro h2{margin:0;color:#fff;font:800 clamp(34px,8.5vw,92px)/1.05 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:-.035em;text-shadow:0 0 18px #fff8,0 0 60px #7d7eff;opacity:0}
#intro p{margin:18px 0 0;font-size:clamp(15px,2.2vw,21px);color:#c9cbff;opacity:0}
#intro small{display:block;margin-top:10px;font-size:13px;color:#ffcf70;opacity:0}
#intro.name h2{animation:drop .7s cubic-bezier(.2,1.4,.4,1) forwards}
#intro.name p{animation:rise .6s .35s forwards}
#intro.name small{animation:rise .6s .6s forwards}
#intro button{position:absolute;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));background:none;border:1px solid #fff3;border-radius:99px;color:#aab;padding:8px 18px;font:500 13px "DM Sans",sans-serif;cursor:pointer}
@keyframes drop{from{opacity:0;transform:scale(3);filter:blur(20px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes rise{from{opacity:0;transform:translateY(14px);filter:blur(6px)}to{opacity:1;transform:none;filter:blur(0)}}
</style><canvas aria-hidden="true"></canvas><div><h2>EST with Zidan</h2><p>Every problem has a way in.</p><small>Master SAT Math</small></div><button type="button">Skip</button>`;
  document.body.appendChild(el);
  const cv = el.querySelector("canvas"), g = cv.getContext("2d");
  let W, H, word = [], done = false, start;
  const R = Math.random;
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => (v = clamp(v)) * v * (3 - 2 * v);
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  }

  const sparks = Array.from({ length: innerWidth < 700 ? 260 : 500 }, () => ({
    a: R() * 6.283, r: .3 + R() * .7, v: .2 + R(), c: R() < .3 ? "#ffcf70" : "#aeb0ff"
  }));

  function frame(now) {
    if (done) return;
    start ??= now;
    const t = (now - start) / 1000, hit = t - .8, cy = H * .47;
    const far = Math.hypot(W, H) / 2;
    g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = "lighter";
    g.lineCap = "round";

    // sparks spiral in, then explode outward
    sparks.forEach(s => {
      const at = k => {
        const h = k - .8;
        const d = h < 0 ? far * s.r * (1 - clamp(k / .8) ** 3) : far * s.v * (1 - Math.exp(-h * 2.2));
        const a = s.a + (h < 0 ? k * 2.5 : 2);
        return [W / 2 + Math.cos(a) * d, cy + Math.sin(a) * d];
      };
      g.globalAlpha = hit < 0 ? clamp(t * 3) : clamp(1 - hit / 2.2) * .9 + .1;
      g.strokeStyle = s.c; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(...at(Math.max(0, t - .05))); g.lineTo(...at(t)); g.stroke();
    });

    if (hit >= 0) {
      el.classList.add("name");
      // shockwave rings
      [0, .15].forEach(lag => {
        const k = clamp((hit - lag) / 1.1);
        g.globalAlpha = (1 - k) * (k > 0);
        g.strokeStyle = "#ffcf70"; g.lineWidth = 3 * (1 - k) + .5;
        g.beginPath(); g.arc(W / 2, cy, far * ease(k ** .5), 0, 6.283); g.stroke();
      });
      // horizontal light flare and flash
      const beam = g.createLinearGradient(0, 0, W, 0);
      beam.addColorStop(0, "#0000"); beam.addColorStop(.5, "#fff"); beam.addColorStop(1, "#0000");
      g.globalAlpha = clamp(1 - hit / 1.6);
      g.fillStyle = beam; g.fillRect(0, cy - 1.5, W, 3);
      g.globalAlpha = clamp(.8 - hit * 3);
      g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";

    if (t > 3.3) return close();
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