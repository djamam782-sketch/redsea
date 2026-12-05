/* =========================================================
   Fond animé : symboles de cuisine reliés entre eux
   ========================================================= */
(function foodBackground() {
  const cv = document.getElementById("bg-food");
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cssVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#EE9B73";
  const TAU = Math.PI * 2;

  // Chaque symbole est dessiné dans un carré de 64 x 64, centré sur (0,0)
  const PAINT = [
    c => { c.arc(0, 8, 22, Math.PI, TAU); c.moveTo(-28, 8); c.lineTo(28, 8); c.moveTo(-30, 16); c.lineTo(30, 16); c.moveTo(2.5, -17); c.arc(0, -17, 2.5, 0, TAU); },            // cloche
    c => { c.moveTo(-18, -24); c.lineTo(-18, -8); c.quadraticCurveTo(-18, -2, -12, -2); c.quadraticCurveTo(-6, -2, -6, -8); c.lineTo(-6, -24);
           c.moveTo(-12, -24); c.lineTo(-12, 26); c.moveTo(10, -26); c.quadraticCurveTo(21, -18, 18, -2); c.lineTo(10, -2); c.moveTo(10, -26); c.lineTo(10, 26); },             // fourchette, couteau
    c => { c.moveTo(-18, -4); c.lineTo(-14, 18); c.quadraticCurveTo(-13, 22, -8, 22); c.lineTo(8, 22); c.quadraticCurveTo(13, 22, 14, 18); c.lineTo(18, -4); c.closePath();
           c.moveTo(17, 0); c.bezierCurveTo(31, 0, 31, 14, 15, 14);
           c.moveTo(-8, -10); c.quadraticCurveTo(-13, -16, -8, -22); c.moveTo(0, -10); c.quadraticCurveTo(-5, -16, 0, -22); c.moveTo(8, -10); c.quadraticCurveTo(3, -16, 8, -22); }, // thé
    c => { c.moveTo(-24, 0); c.quadraticCurveTo(-8, -17, 12, 0); c.quadraticCurveTo(-8, 17, -24, 0); c.closePath();
           c.moveTo(12, 0); c.lineTo(26, -12); c.lineTo(26, 12); c.closePath(); c.moveTo(-12.4, -2); c.arc(-14, -2, 1.6, 0, TAU); },                                          // poisson
    c => { c.moveTo(8, -6); c.arc(-6, -6, 14, 0, TAU); c.moveTo(4, 4); c.lineTo(20, 20); c.moveTo(25, 22); c.arc(22, 22, 3, 0, TAU); c.moveTo(21, 26); c.arc(18, 26, 3, 0, TAU); }, // cuisse de poulet
    c => { c.arc(0, -2, 26, 0, Math.PI); c.moveTo(-26, -2); c.lineTo(26, -2); c.moveTo(-9, 28); c.lineTo(9, 28);
           c.moveTo(16, -2); c.arc(0, -2, 16, 0, Math.PI * 2, true); c.moveTo(-6, -22); c.quadraticCurveTo(-11, -27, -6, -32); c.moveTo(6, -22); c.quadraticCurveTo(1, -27, 6, -32); }, // bol de riz
    c => { c.moveTo(-22, -6); c.bezierCurveTo(-4, -20, 16, -6, 20, 16); c.bezierCurveTo(10, 16, -6, 10, -22, -6); c.closePath(); c.moveTo(-22, -6); c.lineTo(-27, -13); c.lineTo(-32, -12); }, // piment
    c => { c.arc(0, 0, 23, 0, TAU); c.moveTo(18, 0); c.arc(0, 0, 18, 0, TAU); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .26; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); } }, // citron
    c => { c.moveTo(-14, -26); c.bezierCurveTo(-14, -4, -6, 4, 0, 4); c.bezierCurveTo(6, 4, 14, -4, 14, -26); c.closePath(); c.moveTo(-12, -14); c.lineTo(12, -14); c.moveTo(0, 4); c.lineTo(0, 24); c.moveTo(-10, 26); c.lineTo(10, 26); }, // verre
    c => { for (let i = 0; i < 16; i++) { const r = i % 2 ? 9 : 23, a = i * TAU / 16 - Math.PI / 2; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.moveTo(2.4, 0); c.arc(0, 0, 2.4, 0, TAU); }, // badiane
    c => { c.moveTo(0, -24); c.lineTo(27, 18); c.lineTo(-27, 18); c.closePath(); for (let i = -3; i <= 3; i++) { c.moveTo(i * 7, 18); c.lineTo(i * 7, 12); } }, // sambuusa
    c => { c.ellipse(0, -14, 9, 13, 0, 0, TAU); c.moveTo(0, -1); c.lineTo(0, 26); },                                                                                            // cuillère
    c => { c.arc(0, 0, 24, 0, TAU); c.moveTo(0, -14); c.lineTo(14, 0); c.lineTo(0, 14); c.lineTo(-14, 0); c.closePath(); c.moveTo(2.4, 0); c.arc(0, 0, 2.4, 0, TAU); }       // logo
  ];

  let W = 0, H = 0, dpr = 1, nodes = [], sprites = [], raf = 0, last = 0;

  function buildSprites() {
    const accent = cssVar("--accent"), ivory = cssVar("--text");
    const S = 72;
    sprites = PAINT.map(paint => [accent, ivory].map(color => {
      const o = document.createElement("canvas");
      o.width = o.height = Math.round(S * dpr);
      const c = o.getContext("2d");
      c.scale(dpr * S / 64, dpr * S / 64);
      c.translate(32, 32);
      c.strokeStyle = color; c.lineWidth = 2.4; c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath(); paint(c); c.stroke();
      return o;
    }));
  }

  function seed() {
    const count = Math.max(14, Math.min(44, Math.round(W * H / 40000)));
    nodes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * 22, vy: (Math.random() - .5) * 22,
      size: 36 + Math.random() * 34, rot: Math.random() * TAU, vr: (Math.random() - .5) * .25,
      icon: i % PAINT.length, tone: i % 3 === 0 ? 1 : 0
    }));
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildSprites(); seed(); draw();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const accent = cssVar("--accent");
    const LINK = 190;
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y, d = Math.hypot(dx, dy);
        if (d < LINK) {
          ctx.globalAlpha = .17 * (1 - d / LINK);
          ctx.strokeStyle = accent;
          ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
        }
      }
    }
    for (const n of nodes) {
      ctx.save();
      ctx.translate(n.x, n.y); ctx.rotate(n.rot);
      ctx.globalAlpha = n.tone ? .24 : .38;
      ctx.drawImage(sprites[n.icon][n.tone], -n.size / 2, -n.size / 2, n.size, n.size);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function tick(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    for (const n of nodes) {
      n.x += n.vx * dt; n.y += n.vy * dt; n.rot += n.vr * dt;
      if (n.x < -40) n.x = W + 40; else if (n.x > W + 40) n.x = -40;
      if (n.y < -40) n.y = H + 40; else if (n.y > H + 40) n.y = -40;
    }
    draw();
    raf = requestAnimationFrame(tick);
  }

  function start() { cancelAnimationFrame(raf); if (!reduce && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { resize(); start(); }, 150); });
  document.addEventListener("visibilitychange", start);
  resize(); start();
})();
