(() => {
  try {
    if (/exam/i.test(location.pathname)) return;
    if (sessionStorage.getItem("introSeen")) return;
    sessionStorage.setItem("introSeen", "1");
  } catch {}
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const style = document.createElement("style");
  style.textContent = `
    #intro{position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;background:linear-gradient(135deg,#0b1026,#1b2a6b);color:#fff;font-family:sans-serif;text-align:center;cursor:pointer;transition:opacity .6s,transform .6s}
    #intro.out{opacity:0;transform:scale(1.15);pointer-events:none}
    #intro h1{font-size:clamp(28px,8vw,64px);margin:0;animation:introPop 1s cubic-bezier(.2,1.6,.4,1) both}
    #intro p{color:#4cc9f0;animation:introRise .8s .7s both}
    #intro span{position:absolute;bottom:-60px;opacity:.5;animation:introFloat linear infinite}
    @keyframes introPop{from{transform:scale(0) rotate(-12deg);opacity:0}}
    @keyframes introRise{from{transform:translateY(30px);opacity:0}}
    @keyframes introFloat{to{transform:translateY(-115vh) rotate(360deg)}}
  `;
  document.head.appendChild(style);

  const intro = document.createElement("div");
  intro.id = "intro";
  intro.innerHTML = "<h1>EST with Zidan</h1><p>Let's crush that math score 🚀</p>";
  ["π","√","∑","x²","÷","∞","△","%","θ","="].forEach((symbol, i) => {
    const el = document.createElement("span");
    el.textContent = symbol;
    el.style.cssText = `left:${i * 10 + 3}%;font-size:${22 + (i % 4) * 9}px;animation-duration:${3 + (i % 3)}s;animation-delay:-${i * 0.6}s`;
    intro.appendChild(el);
  });
  document.body.appendChild(intro);

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    intro.classList.add("out");
    setTimeout(() => {
      intro.remove();
      style.remove();
    }, 600);
  };
  intro.addEventListener("click", close);
  setTimeout(close, 3000);
})();
