// world.js : the ground he walks on is the real S&P 500 line of 2026, one step per trading day.
(function () {
  const { W, H, TAU, clamp, mix, smooth, rng, lin, rad, rr, oval, layer, star4 } = K;
  const KX = 84, KY = 60;                                   // px a trading day, px a percent
  const P = YEAR.pct, at = (i) => P[clamp(Math.round(i), 0, P.length - 1)];
  const smoothed = (d, sig) => { let s = 0, w = 0; for (let i = Math.floor(d - 3 * sig - 1); i <= d + 3 * sig + 1; i++) { const k = Math.exp(-((i - d) ** 2) / (2 * sig * sig)); s += k * at(i); w += k; } return s / w; };
  const STEP = 0.1, N = Math.round((P.length + 29) / STEP), fine = [], soft = [];
  for (let i = 0; i <= N; i++) { const d = i * STEP - 15; fine.push(-smoothed(d, 0.55) * KY); soft.push(-smoothed(d, 1.6) * KY); }
  // give every valley a floor wide enough to stand on (the last scene draws the exact closes)
  const slide = (a, w, pick) => a.map((_, i) => pick(...a.slice(Math.max(0, i - w), i + w + 1))), blur = (a, w) => a.map((_, i) => { const s = a.slice(Math.max(0, i - w), i + w + 1); return s.reduce((x, y) => x + y) / s.length; });
  const floor = blur(slide(slide(fine, 7, Math.min), 7, Math.max), 2); floor.forEach((v, i) => (fine[i] = v));
  const read = (a, d) => { const t = clamp((d + 15) / STEP, 0, N - 1.001), i = Math.floor(t); return mix(a[i], a[i + 1], t - i); };
  const groundY = (d) => read(fine, d);
  const stand = (d) => { let y = 1e9; for (let k = -0.35; k <= 0.36; k += 0.1) y = Math.min(y, groundY(d + k)); return y; };   // feet never sink in
  const slope = (d) => Math.atan2(read(soft, d + 0.6) - read(soft, d - 0.6), 1.2 * KX);

  // ---- painted, reusable pieces ----
  const skyline = (seed, w, h, lo, hi, col, win) => layer(w, h, (g) => {
    const R = rng(seed); let x = -30;
    while (x < w) {
      const bw = 90 + R() * 130, bh = mix(lo, hi, R() * R()), y = h - bh; g.fillStyle = lin(g, 0, y, 0, h, col); g.fillRect(x, y, bw, bh);
      const top = R(); if (top < 0.3) { g.fillRect(x + bw * 0.2, y - 36, bw * 0.6, 40); g.fillRect(x + bw * 0.46, y - 96, 8, 70); } else if (top < 0.5) { g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x + bw / 2, y - bw * 0.55); g.lineTo(x + bw, y + 1); g.fill(); } else if (top < 0.7) { g.beginPath(); g.ellipse(x + bw / 2, y + 2, bw * 0.4, bw * 0.34, 0, Math.PI, TAU); g.fill(); }
      g.fillStyle = "rgba(20,4,44,.22)"; g.fillRect(x + bw * 0.68, y, bw * 0.32, bh);
      if (win) for (let yy = y + 24; yy < h - 20; yy += 34) for (let xx = x + 14; xx < x + bw - 22; xx += 28) if (R() < win) { g.fillStyle = `rgba(255,200,130,${(0.14 + 0.3 * R()).toFixed(2)})`; g.fillRect(xx, yy, 12, 17); }
      x += bw + R() * 16;
    }
  });
  let art = null;
  const build = () => { art = {
    far: skyline(5, 2600, 620, 130, 520, ["#3B1C86", "#2A1268"], 0), mid: skyline(12, 3000, 620, 110, 460, ["#2C1370", "#1C0B50"], 0.16),
    cloud: layer(900, 260, (g) => { g.fillStyle = "#6A3BB4"; for (const [x, y, a, b] of [[250, 150, 170, 56], [430, 116, 150, 78], [610, 150, 190, 58], [420, 172, 330, 40]]) { oval(g, x, y, a, b); g.fill(); } }, 7),
    near: layer(1500, 520, (g) => { g.fillStyle = "#0F0530"; for (const [x, h, w] of [[190, 250, 130], [420, 170, 104], [1130, 300, 150]]) { rr(g, x, 520 - h, w, h + 60, 30); g.fill(); g.fillRect(x + w / 2 - 9, 520 - h - 80, 18, 90); } }, 9),
  }; };
  const starsAt = (() => { const R = rng(9); return Array.from({ length: 90 }, () => [R() * 2300 - 190, R() * 760 - 120, 1.2 + R() * 2.6, R() * 6]); })();
  const stars = (g, f, a, dx = 0) => { g.save(); g.fillStyle = "#FFF3C4"; for (const [x, y, r, p] of starsAt) { g.globalAlpha = a * (0.35 + 0.4 * Math.abs(Math.sin(f * 0.03 + p))); oval(g, ((x + dx) % 2300 + 2300) % 2300 - 190, y, r, r); g.fill(); } g.restore(); };
  const tile = (g, img, x, y, k) => { const w = img.width; let s = ((x % w) + w) % w - w; for (; s < W + 200; s += w) g.drawImage(img, s, y); };

  // sky and skyline for the chart scenes. mood: { top, low } colours
  const sky = (g, f, cam, mood) => {
    g.fillStyle = lin(g, 0, -80, 0, H, [mood.top, mood.mid, mood.low]); g.fillRect(-200, -200, W + 400, H + 400);
    stars(g, f, mood.stars === undefined ? 0.8 : mood.stars, -cam.x * 0.02);
    const mx = mood.mx || 1500, my = 210; g.save(); g.globalAlpha = mood.moon === undefined ? 0.9 : mood.moon; g.fillStyle = "#5A34AE"; oval(g, mx, my, 104, 104); g.fill(); g.fillStyle = "#8464D2"; oval(g, mx - 10, my - 6, 90, 92); g.fill(); g.fillStyle = "rgba(90,52,174,.6)"; oval(g, mx - 34, my + 20, 20, 17); g.fill(); oval(g, mx + 22, my - 34, 13, 11); g.fill(); g.restore();
    const vy = cam.y * 0.07; g.save(); g.globalAlpha = 0.5 * (mood.cloud === undefined ? 1 : mood.cloud);
    for (let i = 0; i < 5; i++) { const x = (((i * 620 - cam.x * 0.12 + f * 0.4) % 3100) + 3100) % 3100 - 900; g.drawImage(art.cloud, x, 130 + (i * 137) % 260 - vy * 0.6); } g.restore();
    tile(g, art.far, -cam.x * 0.08, 500 - vy, 1); tile(g, art.mid, -cam.x * 0.18, 620 - vy * 1.6, 1);
    g.fillStyle = lin(g, 0, 900 - vy, 0, 1500 - vy, ["#1C0B50", "#160840"]); g.fillRect(-200, 1230 - vy * 1.6, W + 400, 900);
    if (mood.wash) { g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = mood.wash; g.fillRect(-200, -200, W + 400, H + 400); g.restore(); }
  };
  // the ridge itself, in world pixels. light = { x, y, a }: where he is, so the ground near him catches his glow
  const ridge = (g, cam, light) => {
    const half = W / 2 / cam.z + 260, d0 = (cam.x - half) / KX, d1 = (cam.x + half) / KX, bottom = cam.y + H / cam.z + 700;
    const line = (off) => { g.beginPath(); for (let d = d0; d <= d1; d += STEP * 1.5) { const y = groundY(d) + off; d === d0 ? g.moveTo(d * KX, y) : g.lineTo(d * KX, y); } };
    const slab = (off, a, b) => { line(off); g.lineTo(d1 * KX, bottom); g.lineTo(d0 * KX, bottom); g.closePath(); g.fillStyle = lin(g, 0, cam.y - 300, 0, cam.y + 900, [a, b]); g.fill(); };
    slab(0, "#7A47D8", "#5A2DB4"); slab(26, "#5226AC", "#3A1788"); slab(120, "#3F1A92", "#280E68"); slab(290, "#2D1174", "#1A084A");
    g.fillStyle = "rgba(210,190,255,.5)"; g.font = "800 46px Montserrat"; g.textAlign = "center"; g.textBaseline = "middle";
    for (const [name, i] of YEAR.months) { const x = i * KX; if (x < d0 * KX - 100 || x > d1 * KX + 100) continue; g.save(); g.translate(x, groundY(i)); g.fillStyle = "rgba(190,164,255,.75)"; g.fillRect(-3, 4, 6, 54); g.fillStyle = "rgba(226,212,255,.72)"; g.fillText(name.toUpperCase(), 0, 90); g.restore(); }
    if (d1 > 246) { const x = 246.5 * KX; g.fillStyle = lin(g, x, 0, x + 420, 0, ["rgba(20,6,58,0)", "rgba(20,6,58,.96)"]); line(-4); g.save(); g.lineTo(d1 * KX, bottom); g.lineTo(d0 * KX, bottom); g.closePath(); g.clip(); g.fillRect(x, cam.y - 2000, 4000, 5000); g.restore(); }
    if (light && light.a > 0) { g.save(); g.globalCompositeOperation = "screen"; line(8); g.lineWidth = 17; g.lineJoin = "round"; g.strokeStyle = rad(g, light.x, light.y, 620, [[0, `rgba(255,206,110,${0.95 * light.a})`], [0.35, `rgba(255,130,60,${0.5 * light.a})`], [1, "rgba(200,40,120,0)"]]); g.stroke(); line(60); g.lineWidth = 110; g.strokeStyle = rad(g, light.x, light.y, 460, [[0, `rgba(255,150,70,${0.34 * light.a})`], [1, "rgba(200,40,120,0)"]]); g.stroke(); g.restore(); }
  };
  const nearby = (g, cam) => { const w = 2700, s = ((-cam.x * 1.5 % w) + w) % w - w; g.save(); g.globalAlpha = 0.85; for (let x = s; x < W + 200; x += w) g.drawImage(art.near, x, 700); g.restore(); };
  const into = (g, cam, draw) => { g.save(); g.translate(W / 2 + (cam.sx || 0), H / 2 + (cam.sy || 0)); g.scale(cam.z, cam.z); if (cam.r) g.rotate(cam.r); g.translate(-cam.x, -cam.y); draw(); g.restore(); };
  const vignette = (g, a = 1, c = "20,4,44") => { g.fillStyle = rad(g, W / 2, H / 2, 1180, [[0, `rgba(${c},0)`], [0.5, `rgba(${c},0)`], [1, `rgba(${c},${0.9 * a})`]]); g.fillRect(-100, -100, W + 200, H + 200); };
  window.WORLD = { KX, KY, groundY, stand, slope, build, sky, ridge, nearby, into, stars, vignette, skyline, softY: (d) => read(soft, d), get art() { return art; } };
})();
