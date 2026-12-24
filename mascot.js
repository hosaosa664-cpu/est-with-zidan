(async function () {
  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js");
    const lines = [
      "Hi! I'm Bubbles. Ready for some math?",
      "You've got this!",
      "Read the question twice. Trust me!",
      "Mistakes mean you're learning.",
      "Boing! Stop poking me and solve one question!"
    ];

    const box = document.createElement("div");
    box.setAttribute("aria-label", "Bubbles, your study mascot");
    box.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:9999;width:150px;text-align:center;font-family:sans-serif";
    box.innerHTML = '<div style="display:none;background:#fff;color:#222;border:2px solid #4cc9f0;border-radius:16px;padding:8px;font-size:13px;box-shadow:0 4px 16px #0002"></div><button type="button" aria-label="Toggle Bubbles voice" style="border:0;background:none;cursor:pointer;float:right;font-size:18px">🔊</button>';
    document.body.appendChild(box);
    const [text, mute] = box.children;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch (error) {
      box.remove();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(150, 150);
    renderer.domElement.style.cursor = "pointer";
    renderer.domElement.setAttribute("role", "button");
    renderer.domElement.setAttribute("aria-label", "Tap Bubbles for a study message");
    renderer.domElement.tabIndex = 0;
    box.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 10);
    camera.position.z = 3.6;
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(2, 3, 4);
    scene.add(light, new THREE.AmbientLight(0xffffff, 1.2));

    const bubble = new THREE.Group();
    scene.add(bubble);
    const ball = (r, color, x, y, z, extra) => {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(r, 32, 32),
        new THREE.MeshPhongMaterial({ color, shininess: 100, ...extra })
      );
      mesh.position.set(x, y, z);
      bubble.add(mesh);
      return mesh;
    };
    ball(1, 0x4cc9f0, 0, 0, 0, { transparent: true, opacity: 0.85 });
    const eyes = [-0.32, 0.32].map(x => ball(0.14, 0x111133, x, 0.2, 0.95));
    ball(0.05, 0xffffff, -0.28, 0.26, 1.08);
    ball(0.05, 0xffffff, 0.36, 0.26, 1.08);
    const mouth = ball(0.16, 0x111133, 0, -0.25, 0.96);

    let talking = false, muted = false, poke = 0, i = 0, timer;

    function say(line) {
      text.textContent = line;
      text.style.display = "block";
      talking = true;
      clearTimeout(timer);
      const done = () => {
        talking = false;
        timer = setTimeout(() => { text.style.display = "none"; }, 2000);
      };
      timer = setTimeout(done, 4000);
      if (muted || !window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(line);
      utterance.lang = "en-US";
      utterance.pitch = 1.6;
      window.speechSynthesis.speak(utterance);
    }

    function pokeBubble() {
      poke = 1;
      say(lines[i++ % lines.length]);
    }
    renderer.domElement.addEventListener("click", pokeBubble);
    renderer.domElement.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        pokeBubble();
      }
    });
    mute.onclick = () => {
      muted = !muted;
      mute.textContent = muted ? "🔇" : "🔊";
      mute.setAttribute("aria-label", muted ? "Turn Bubbles voice on" : "Mute Bubbles voice");
      if (muted) window.speechSynthesis?.cancel();
    };

    renderer.setAnimationLoop(ms => {
      const t = ms / 1000;
      const hide = /exam/i.test(location.pathname);
      box.style.display = hide ? "none" : "block";
      const existingMascot = document.querySelector(".zidan-mascot:not([hidden])");
      box.style.bottom = existingMascot ? "120px" : "12px";
      if (hide) return;
      const wobble = Math.sin(t * 3) * 0.04 + Math.sin(t * 25) * 0.15 * poke;
      bubble.scale.set(0.9 + wobble, 0.9 - wobble, 0.9);
      bubble.position.y = Math.sin(t * 2) * 0.1;
      bubble.rotation.z = Math.sin(t * 1.5) * 0.1;
      eyes.forEach(e => { e.scale.y = t % 4 < 0.15 ? 0.1 : 1; });
      mouth.scale.set(1, talking ? 0.3 + Math.abs(Math.sin(t * 12)) : 0.25, 0.4);
      poke *= 0.95;
      renderer.render(scene, camera);
    });
  } catch (error) {
    console.warn("Bubbles mascot could not be loaded:", error);
  }
})();