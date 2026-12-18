// Slow-moving ribbon of fine lines for the home page header.
// Plain canvas, no libraries. Inspired by flowing line-art posters.
(function () {
  const canvas = document.querySelector("canvas.ribbon");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STRANDS = 90;
  let w = 0, h = 0, dpr = 1, grain = null;

  // Colour along the ribbon: pale gold -> amber -> ember -> deep orange
  const stops = [[232, 205, 110], [240, 160, 80], [226, 106, 52], [200, 70, 40]];
  function colourAt(u) {
    const x = Math.min(0.999, Math.max(0, u)) * (stops.length - 1);
    const i = Math.floor(x), f = x - i, a = stops[i], b = stops[i + 1];
    return [0, 1, 2].map(k => Math.round(a[k] + (b[k] - a[k]) * f));
  }

  function makeGrain() {
    // Fine film grain, drawn once and laid over each frame
    const g = document.createElement("canvas");
    g.width = 256; g.height = 256;
    const gx = g.getContext("2d"), img = gx.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = Math.random() < 0.5 ? 10 : 0;
    }
    gx.putImageData(img, 0, 0);
    return ctx.createPattern(g, "repeat");
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    grain = makeGrain();
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const steps = Math.max(80, Math.round(w / 8));
    const amp = h * 0.26, width = h * 0.22;
    for (let s = 0; s < STRANDS; s++) {
      const k = s / (STRANDS - 1) * 2 - 1;           // -1 .. 1 across the ribbon
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps, x = -40 + u * (w + 80);
        const centre = h * 0.5
          + amp * Math.sin(u * 5.2 + t * 0.00011)
          + amp * 0.35 * Math.sin(u * 11.0 - t * 0.00007);
        // The ribbon's width swings through zero, which reads as a twist
        const spread = width * Math.cos(u * 3.4 - t * 0.00009) * (0.55 + 0.45 * Math.sin(u * 2.1 + 1.3));
        const y = centre + k * spread + k * k * 6 * Math.sin(u * 9 + t * 0.0002);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      for (let j = 0; j <= 4; j++) {
        const [r, g, b] = colourAt((j / 4) * 0.85 + (k + 1) * 0.075);
        // Fade the ends so the ribbon emerges from the dark
        const edge = Math.sin(Math.PI * j / 4) * 0.8 + 0.2;
        grad.addColorStop(j / 4, `rgba(${r},${g},${b},${(0.22 + 0.68 * (1 - Math.abs(k))) * edge})`);
      }
      ctx.strokeStyle = grad;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, w, h);
  }

  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(canvas);
  function loop(t) { if (visible) draw(t); requestAnimationFrame(loop); }

  resize();
  window.addEventListener("resize", () => { resize(); if (still) draw(20000); });
  if (still) draw(20000); else requestAnimationFrame(loop);
})();
