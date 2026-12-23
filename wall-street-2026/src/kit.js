// kit.js : a small canvas engine. Every picture is a pure function of the frame number: no clock, no timer, no unseeded random.
(function () {
  const W = 1920, H = 1080, TAU = Math.PI * 2;
  const clamp = (t, a = 0, b = 1) => Math.max(a, Math.min(b, t));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const ease = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const spring = (n, period, damp) => {
    if (n <= 0) return 0;
    const w = TAU / period, k = (w * damp) / Math.sqrt(1 - damp * damp);
    return 1 - Math.exp(-k * n) * (Math.cos(w * n) + (k / w) * Math.sin(w * n));
  };
  const bump = (n, up, down) => (n <= 0 ? 0 : n < up ? smooth(n / up) : 1 - smooth((n - up) / down));
  const shiver = (f, s) => Math.sin(f * 2.39 + s * 5.1) * 0.6 + Math.sin(f * 1.31 + s * 2.7) * 0.4;
  const track = (f, keys, len = 7) => { let v = keys[0][1]; for (let i = 1; i < keys.length; i++) v = mix(v, keys[i][1], smooth((f - keys[i][0]) / (keys[i][2] || len))); return v; };
  // piecewise path with exact key times: [[frame, value, curve], ...]
  const along = (f, keys) => {
    if (f <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [a, u] = keys[i - 1], [b, v, c] = keys[i]; const t = (f - a) / (b - a); return mix(u, v, c ? c(t) : t); }
    return keys[keys.length - 1][1];
  };
  const blink = (f, at) => { const n = f - at; return n < 0 || n >= 13 ? 0 : n < 4 ? smooth(n / 4) : n < 6 ? 1 : 1 - smooth((n - 6) / 7); };
  const blinks = (f, ...at) => Math.max(0, ...at.map((a) => blink(f, a)));
  const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hit = (f, at, life = 6) => (f >= at ? Math.exp(-(f - at) / life) : 0);

  // ---- paint ----
  const stops = (G, list) => { list.forEach((s, i) => Array.isArray(s) ? G.addColorStop(s[0], s[1]) : G.addColorStop(i / (list.length - 1), s)); return G; };
  const lin = (g, x0, y0, x1, y1, list) => stops(g.createLinearGradient(x0, y0, x1, y1), list);
  const rad = (g, x, y, r, list, r0 = 0) => stops(g.createRadialGradient(x, y, r0, x, y, r), list);
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const oval = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); };
  const WARM = [[0, "rgba(255,196,90,1)"], [0.24, "rgba(255,128,36,.6)"], [0.54, "rgba(226,40,64,.25)"], [1, "rgba(120,10,90,0)"]];
  const glow = (g, x, y, r, a, list = WARM, blend = "screen") => {
    if (a <= 0.003 || r <= 0) return;
    g.save(); g.globalCompositeOperation = blend; g.globalAlpha *= clamp(a); g.fillStyle = rad(g, x, y, r, list); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
  };
  const layer = (w, h, draw, blur) => {          // draw once, reuse every frame; blur is baked in
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
    if (!blur) { draw(g); return c; }
    const t = document.createElement("canvas"); t.width = w; t.height = h; draw(t.getContext("2d"));
    g.filter = `blur(${blur}px)`; g.drawImage(t, 0, 0); return c;
  };
  const star4 = (g, x, y, r, a = 1) => { const k = r * 0.13; g.save(); g.translate(x, y); g.globalAlpha *= a; g.fillStyle = "#FFF3C4"; g.beginPath(); g.moveTo(0, -r); g.lineTo(k, -k); g.lineTo(r, 0); g.lineTo(k, k); g.lineTo(0, r); g.lineTo(-k, k); g.lineTo(-r, 0); g.lineTo(-k, -k); g.fill(); g.restore(); };
  const rays = (g, x, y, r, count, seed, turn, a, rgb = "255,206,110") => {
    const R = rng(seed); g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha *= a; g.translate(x, y); g.rotate(turn);
    for (let i = 0; i < count; i++) {
      const an = (i + R() * 0.7) / count * TAU, w = (0.25 + 0.5 * R()) / count * TAU, o = 0.35 + 0.65 * R();
      g.fillStyle = rad(g, 0, 0, r, [[0, `rgba(${rgb},0)`], [0.12, `rgba(${rgb},${o})`], [0.55, `rgba(${rgb},${o * 0.4})`], [1, `rgba(${rgb},0)`]]);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * r, Math.sin(an) * r); g.lineTo(Math.cos(an + w) * r, Math.sin(an + w) * r); g.fill();
    }
    g.restore();
  };
  // floating dust; moves by (vx, vy) px a frame and wraps
  const dust = (g, f, seed, n, o = {}) => {
    const R = rng(seed), vx = o.vx || 0, vy = o.vy === undefined ? -0.35 : o.vy, c = o.rgb || "255,204,130";
    g.save(); g.globalCompositeOperation = "screen";
    for (let i = 0; i < n; i++) {
      const big = R() < (o.near || 0.1), r = big ? 12 + R() * 20 : 2.5 + R() * R() * 6, d = big ? 1.8 : 0.5 + R();
      const x = (((R() * 2100 + vx * d * f + 14 * Math.sin(f * 0.02 + i)) % 2100) + 2100) % 2100 - 90, y = (((R() * 1260 + vy * d * f) % 1260) + 1260) % 1260 - 90;
      g.globalAlpha = (0.25 + 0.5 * R()) * (big ? 0.35 : 1) * (o.a || 1);
      g.fillStyle = rad(g, x, y, r, [[0, `rgba(${c},1)`], [0.4, `rgba(${c},.7)`], [1, `rgba(${c},0)`]]); g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    g.restore();
  };
  // speed streaks along an angle, 60 to 110 px a frame
  const streaks = (g, f, seed, n, angle, a) => {
    if (a <= 0) return; const R = rng(seed); g.save(); g.translate(W / 2, H / 2); g.rotate(angle); g.globalCompositeOperation = "screen";
    for (let i = 0; i < n; i++) {
      const v = 60 + R() * 50, len = 180 + R() * 420, y = (R() - 0.5) * 1500, x = 1500 - ((R() * 3200 + v * f) % 3200), w = 2 + R() * 5;
      g.globalAlpha = a * (0.25 + 0.6 * R()); g.fillStyle = lin(g, x, 0, x + len, 0, ["rgba(255,236,190,.95)", "rgba(255,236,190,0)"]); rr(g, x, y, len, w, w / 2); g.fill();
    }
    g.restore();
  };
  // flat label: wipes on from the left in 10 frames, off to the left in 8, never moves while it is read
  const label = (g, f, text, x, y, colour, on, off) => {
    if (f < on || f >= off) return; const i = ease((f - on + 1) / 10), o = ease((f - off + 8) / 8);
    g.save(); g.font = "800 80px Montserrat"; g.textBaseline = "middle"; const w = g.measureText(text).width + 88;
    g.beginPath(); g.rect(x + w * o, y, Math.max(0, w * i - w * o), 146); g.clip();
    g.fillStyle = colour; g.fillRect(x, y, w, 146); g.fillStyle = "#fff"; g.fillText(text, x + 44, y + 78); g.restore();
  };
  // keep moving things out of a label's box
  const clear = (g, on, x, y, w, h, draw) => { g.save(); if (on) { g.beginPath(); g.rect(-400, -400, W + 800, H + 800); g.rect(x, y, w, h); g.clip("evenodd"); } draw(); g.restore(); };
  const wipeR = (n) => (n <= 0 ? 0 : 16.5 * n + 1.94 * n * n);
  window.K = { W, H, TAU, clamp, mix, smooth, ease, spring, bump, shiver, track, along, blink, blinks, rng, hit, lin, rad, rr, oval, glow, layer, star4, rays, dust, streaks, label, clear, wipeR, WARM };
})();
