// scenes.js : six scenes. Every number is a film frame; one beat is 28.125 frames (128 a minute), one bar is 112.5.
(function () {
  const { W, H, TAU, clamp, mix, smooth, ease, spring, bump, shiver, track, along, blinks, rng, hit, lin, rad, rr, oval, glow, layer, star4, rays, dust, streaks, label, clear } = K;
  const { hero, bodyH, barrel, redCandle, chip, bull, rocket, weight, bell } = CAST, X = WORLD, KX = X.KX;
  const PINK = "#D6246E", INDIGO = "#3D22C4", GREEN = "#0B8F7E";
  const shake = (f, at, px) => { const k = hit(f, at, 6) * px; return [k * shiver(f, 1), k * shiver(f, 2)]; };
  const sum = (...v) => v.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);
  const quad = (t) => t * t, up = (t) => 1 - (1 - t) * (1 - t);
  let sets = {};

  // ================= 1. THE BELL, 0 to 225 =================
  const buildBell = () => {
    const wall = (seed, w, h, tint) => layer(w, h, (g) => { g.fillStyle = lin(g, 0, 0, 0, h, tint); g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 92) { g.fillStyle = "rgba(20,4,44,.25)"; g.fillRect(0, y + 78, w, 7); } });
    sets.left = wall(1, 520, 1300, ["#3A1A88", "#23106A"]); sets.right = wall(2, 520, 1300, ["#331678", "#1F0C5C"]);
    const R = rng(21), wins = []; for (const [x0, dir] of [[-150, 1], [1640, -1]]) for (let r = 0; r < 11; r++) for (let c = 0; c < 6; c++) wins.push([x0 + 34 + c * 72, -90 + r * 92, R(), R()]);
    sets.wins = wins;
    sets.facade = layer(1160, 860, (g) => {
      g.fillStyle = lin(g, 0, 0, 0, 260, ["#7B52D0", "#5B34B2"]); g.beginPath(); g.moveTo(580, 0); g.lineTo(1160, 190); g.lineTo(0, 190); g.fill(); g.fillStyle = "#4A2799"; g.beginPath(); g.moveTo(580, 52); g.lineTo(930, 170); g.lineTo(230, 170); g.fill();
      g.fillStyle = "#6A42C2"; g.fillRect(20, 190, 1120, 74); g.fillStyle = "#4A2799"; g.fillRect(20, 250, 1120, 16);
      g.fillStyle = lin(g, 0, 260, 0, 860, ["#2A1268", "#1C0A4C"]); g.fillRect(50, 264, 1060, 600);
      for (let i = 0; i < 6; i++) { const x = 70 + i * 188; g.fillStyle = lin(g, x, 0, x + 84, 0, ["#8259D6", "#6038B8", "#3E2090"]); g.fillRect(x, 300, 80, 520); g.fillStyle = "#7B52D0"; rr(g, x - 14, 264, 108, 38, 8); g.fill(); rr(g, x - 12, 806, 104, 34, 8); g.fill(); g.fillStyle = "rgba(20,4,44,.22)"; for (const k of [22, 42, 62]) g.fillRect(x + k, 306, 5, 498); }
    });
  };
  const sceneBell = (g, f) => {
    const lit = f < 28 ? 0 : ease((f - 28) / 16), ring = f - 112.5, [jx, jy] = sum(shake(f, 28, 10), shake(f, 113, 12), shake(f, 141, 6)), z = 1 + 0.045 * (f / 225) + 0.014 * (hit(f, 28) + hit(f, 113));
    const swing = ring > 0 ? 0.3 * Math.sin(ring * 0.112) * Math.exp(-ring / 95) : 0;
    g.save(); g.translate(W / 2 + jx, 560 + jy); g.scale(z, z); g.translate(-W / 2, -560);
    g.fillStyle = lin(g, 0, -100, 0, 900, ["#150A42", "#2C1272", "#5A1F86"]); g.fillRect(-200, -200, W + 400, H + 400); X.stars(g, f, 0.8, -f * 0.05);
    g.drawImage(X.art.far, -300 - f * 0.05, 330); g.drawImage(sets.facade, 380, 96);
    g.fillStyle = lin(g, 0, 900, 0, 1200, ["#4F2AA6", "#24105E"]); for (let i = 0; i < 4; i++) { g.fillStyle = ["#6A42C2", "#5B34B2", "#4A2799", "#3A1B80"][i]; g.fillRect(320 - i * 56, 916 + i * 34, 1280 + i * 112, 40); } g.fillStyle = "#2C126C"; g.fillRect(-200, 1046, W + 400, 300);
    g.drawImage(sets.left, -230, -120); g.drawImage(sets.right, 1610, -120);
    for (const [x, y, r, q] of sets.wins) { const far = Math.hypot(x - 1290, y - 330), on = smooth((f - 113 - far * 0.045 - r * 10) / 7) * (q < 0.72 ? 1 : 0.12); g.fillStyle = "#1A0A4A"; rr(g, x, y, 42, 58, 5); g.fill(); if (on > 0) { g.globalAlpha = on * (0.4 + 0.25 * r); g.fillStyle = "#F7A66B"; rr(g, x, y, 42, 58, 5); g.fill(); g.globalAlpha = 1; } }
    // the bell, and the rope he pulls
    const by = 176, dip = 26 * bump(f - 108, 5, 24), hx = 1290 + 30 * Math.sin(ring > 0 ? ring * 0.112 : 0) * (ring > 0 ? Math.exp(-ring / 80) : 0);
    g.fillStyle = "#4A2799"; g.fillRect(1090, -60, 400, 34); g.fillStyle = "#7A2A9A"; g.fillRect(1282, -40, 16, 216);
    g.strokeStyle = "#C79AE0"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(1290, 330); g.quadraticCurveTo(1290 + swing * 60, 480, hx, 590 + dip); g.stroke(); g.fillStyle = "#F0589C"; oval(g, hx, 598 + dip, 17, 22); g.fill();
    bell(g, { x: 1290, y: by, rot: swing, s: 0.86 });
    for (const [t0, far] of [[112.5, 640], [140.6, 165]]) { const n = f - t0; if (n > 0 && n < 30) for (const k of [1, 0.66]) { g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha = 1 - n / 30; g.strokeStyle = "#FFC9E4"; g.lineWidth = 20 * k * (1 - n / 30); oval(g, 1290, 300, 130 + far * k * (1 - Math.exp(-n / 10)), 130 + far * k * (1 - Math.exp(-n / 10))); g.stroke(); g.restore(); } }
    g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.9 * (1 - lit); g.fillStyle = "#3B2A86"; g.fillRect(-200, -200, W + 400, H + 400); g.restore();
    dust(g, f, 3, 46, { a: 0.35 + 0.65 * lit });
    // him: asleep, lit, awake, then the jump for the rope
    const S = 1.12, y0 = 930, wake = f >= 56, crouch = bump(f - 90, 9, 5), leap = along(f, [[97, 0], [108, 1, up], [150, 0.62, smooth], [164, 0, quad]]), land = bump(f - 164, 4, 13), hang = f > 106 && f < 152 ? 1 : 0;
    const x = along(f, [[88, 1080], [108, 1168, smooth], [152, 1172], [166, 1120, up]]) + (hang ? 0.7 * (hx - 1290) : 0), y = y0 - 128 * leap + dip * hang, sx = 1 + 0.1 * crouch - 0.05 * bump(f - 97, 5, 12) + 0.14 * land + 0.02 * hit(f, 28, 9), sy = (1 - 0.15 * crouch + 0.12 * bump(f - 97, 5, 12) - 0.18 * land) * (1 + 0.07 * bump(f - 56, 5, 16)) + 0.007 * Math.sin(f * 0.09);
    g.fillStyle = `rgba(30,6,70,${0.5 * (1 - leap)})`; oval(g, x, y0 + 2, 120 * (1 - 0.4 * leap), 15); g.fill();
    if (f < 28) { const R = rng(7); for (let i = 0; i < 18; i++) { const a = i * 2.4 + R(), t = clamp((f + 4 - R() * 10) / 22), d = (300 + R() * 320) * (1 - t * t), cx = 1080, cy = y0 - S * 392; g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha = smooth(t * 4) * 0.9; g.fillStyle = "#FFE3A0"; g.translate(cx + Math.cos(a + 0.5 * t) * d, cy + Math.sin(a + 0.5 * t) * d); g.rotate(a + 0.5 * t); rr(g, 0, -3, 16 + 110 * t * (1 - t) * 3, 6 * (1 - 0.5 * t), 3); g.fill(); g.restore(); } glow(g, 1080, y0 - S * 392, 60 + 150 * quad(f / 28), 0.4 + 0.6 * f / 28); }
    const joy = smooth((f - 114) / 8), gaze = [track(f, [[0, 0], [66, 0.9], [92, 0.7], [168, 0.1], [196, 0]]), track(f, [[0, 0], [66, -0.9], [114, -0.4], [168, 0]])];
    hero(g, { x, y, s: S, sx, sy, rot: 0.05 * track(f, [[0, 0], [70, 1], [112, 1.4], [152, -1], [172, 0]], 9) + swing * 0.3 * hang, melt: 0.02, phase: f * 0.2, bend: 9 * Math.sin(f * 0.11) - 14 * leap, flame: 1.0 * spring(f - 27, 30, 0.46), ember: f < 28 ? f / 28 : 0,
      shut: Math.max(wake ? 1 - ease((f - 55) / 6) : 1, blinks(f, 82, 184)), look: gaze, pupil: 1 + 0.12 * bump(f - 56, 6, 20), turn: track(f, [[0, 0], [70, 0.7], [170, 0]], 10), brow: { lift: 12 * bump(f - 56, 5, 25) + 9 * joy, tilt: 0 },
      mouth: { w: 0.85 + 0.25 * joy, open: track(f, [[0, 0], [56, 0.45, 5], [76, 0.05], [113, 0.95, 5], [176, 0.6, 14]]), smile: track(f, [[0, 0.2], [80, 0.6], [113, 1]]) }, tuck: 22 * leap * (1 - 0.3 * Math.sin(f * 0.3)),
      armL: track(f, [[0, 14], [92, 4], [101, 118, 9], [168, 62, 12]]) + 5 * Math.sin(f * 0.2), armR: track(f, [[0, 14], [68, 60, 12], [92, 24], [99, 172, 8], [150, 66, 12], [186, 140, 12]]) + (f > 192 ? 14 * Math.sin((f - 192) * 0.42) : 0), lenR: track(f, [[0, 96], [98, 126, 8], [150, 96]]) });
    if (f === 28) glow(g, 1080, y0 - 420, 1700, 1, [[0, "rgba(255,253,240,1)"], [0.4, "rgba(255,240,190,.9)"], [1, "rgba(255,200,110,0)"]], "source-over");
    g.restore(); X.vignette(g); label(g, f, "Wall Street, 2026", 120, 150, INDIGO, 143, 206);
  };

  // ================= 2. THE OIL SHOCK, 225 to 563 =================
  const oilDay = (f) => along(f, [[225, 14], [322, 36.6], [337, 38.4, up], [352, 37.6, smooth], [394, 37.4], [408, 38.4, quad], [514, 57.4], [534, 59.65, up]]);
  const sceneOil = (g, f) => {
    const d = oilDay(f), v = (oilDay(f + 1) - oilDay(f - 1)) / 2 * KX, S = 0.94, run = smooth(Math.abs(v) / 9), panic = smooth((f - 337) / 5), crush = smooth((f - 531) / 5), coil = smooth((f - 551) / 9);
    const [jx, jy] = sum(shake(f, 337, 13), shake(f, 365, 9), shake(f, 379, 9), shake(f, 534, 13));
    const z = track(f, [[225, 0.92], [240, 1, 60], [400, 0.9, 40], [505, 1.06, 40]]) + 0.012 * (hit(f, 337) + hit(f, 534)) - 0.0001 * (f - 225), lead = track(f, [[225, -196], [228, 170, 70], [337, 60, 40], [410, -120, 50], [520, 0, 30]]);
    const cam = { x: d * KX + lead, y: X.softY(d) - 170 - 214 * (1 - smooth((f - 228) / 60)), z, sx: jx, sy: jy }, wash = smooth((f - 330) / 30);
    X.sky(g, f, cam, { top: "#160B48", mid: "#3A1580", low: "#7A2A8E", mx: 330, wash: `rgb(${mix(255, 206, wash) | 0},${mix(255, 150, wash) | 0},${mix(255, 190, wash) | 0})` });
    X.into(g, cam, () => {
      const hx = d * KX, hy = X.stand(d), hop = Math.abs(Math.sin(f * 0.224)) * 9 * run;
      X.ridge(g, cam, { x: hx, y: hy, a: 1 });
      // three barrels drop out of the sky, then give chase, then pile on
      const B = [["red", 337, 34.3, 1.06, -206, 0, 0.92], ["teal", 365, 30.9, 0.82, 186, 0, 0.8], ["magenta", 379, 27.4, 1.24, 14, -345, 0.98]];
      B.forEach(([hue, land, day, s, px, py, k], i) => {
        if (f < land - 20) return; const fall = f < land ? 1 - quad((f - land + 20) / 20) : 0, sq = bump(f - land, 3, 12);
        const start = 398 + i * 6, chase = along(f, [[start, day], [516, 55.2 - i * 3.4, (t) => mix(t, t * t, 0.45)]]), gd = chase, gy = X.stand(gd) - 150 * s;
        let bx = gd * KX, by = gy - 1100 * fall, roll = (gd - day) * KX / (150 * s);
        const j = smooth((f - 514 - i * 3) / (17 + i * 2)), arc = Math.sin(Math.PI * j) * (160 + 90 * i); bx = mix(bx, 59.65 * KX + px * 1.0, j); by = mix(by, i === 2 ? X.stand(59.65) + py - 26 * bump(f - 534, 2, 7) : (X.stand(59.65 + px / KX) + X.stand(59.65)) / 2 - 146 * s, j) - arc; roll = mix(roll, Math.round(roll / TAU) * TAU + [0.16, -0.18, 0.06][i], j);
        const bounce = f > start && f < 514 ? Math.abs(Math.sin((f + i * 9) * 0.16)) * 26 : 0, press = crush * (1 + 0.25 * Math.sin((f - 531) * 0.5) * Math.exp(-(f - 531) / 12));
        const la = Math.atan2(hy - 150 - by, hx - bx) - roll;
        barrel(g, { x: bx, y: by - bounce, s: s * k / k, rot: roll, hue, lit: { a: la, k: 0.95 }, sx: 1 + 0.2 * sq - 0.08 * press, sy: 1 - 0.24 * sq + 0.05 * press, look: [Math.cos(la), Math.sin(la)], shut: blinks(f, 420 + i * 23, 545), lid: 0.24 });
      });
      const land = bump(f - 337, 4, 14), pop = 34 * bump(f - 338, 6, 12), q = 1 - 0.3 * crush - 0.12 * coil;
      hero(g, { x: hx, y: hy + 4 - hop - pop, s: S, rot: X.slope(d) * 0.35 + 0.05 * run + (f > 400 && f < 520 ? 0.08 : 0), sx: (1 + 0.05 * land + 0.02 * Math.sin(f * 0.448) * run) * (1 - 0.12 * crush + 0.05 * coil), sy: (1 + 0.1 * bump(f - 338, 5, 12) - 0.02 * Math.sin(f * 0.448) * run) * mix(1, q, crush), melt: track(f, [[225, 0.1], [400, 0.3, 140]]),
        walk: f * 0.224, stride: run * (f > 400 ? 1.25 : 1), face: 1, phase: f * 0.2, bend: -34 * run + 8 * Math.sin(f * 0.12), flame: 1 + 0.12 * panic - 0.35 * crush, sweat: panic * (1 - crush),
        look: [track(f, [[225, 0.2], [250, 0.7], [339, -1, 5], [400, -0.9], [430, 0.8], [462, -1], [482, 0.9], [536, 0.1]]), track(f, [[225, 0], [322, -0.7], [338, -0.3], [534, 0.1], [548, -0.9]])], shut: Math.max(blinks(f, 262, 312), 0.95 * bump(f - 532, 3, 8)), pupil: 1 - 0.3 * panic, turn: track(f, [[225, 0.2], [240, 0.9], [340, -0.7, 5], [404, 0.9], [536, 0]]),
        brow: { lift: 14 * bump(f - 337, 5, 30) + 5 * panic, tilt: -0.42 * panic + 0.7 * smooth((f - 548) / 8) }, mouth: { w: 1 - 0.15 * panic, open: track(f, [[225, 0.7], [330, 0.2], [338, 0.9, 4], [404, 0.75], [535, 0.55]]), smile: track(f, [[225, 1], [333, -0.3], [338, -0.55]]), grit: f > 532 ? 1 : 0 },
        armL: track(f, [[225, 40], [337, 120, 5], [400, 60], [532, 150, 5]]) + 34 * run * Math.sin(f * 0.224) + 5 * panic * shiver(f, 4), armR: track(f, [[225, 40], [337, 130, 5], [400, 70], [532, 150, 5]]) - 34 * run * Math.sin(f * 0.224) + 5 * panic * shiver(f, 6) });
    });
    X.nearby(g, cam); dust(g, f, 8, 42, { vx: -v * 0.35, a: 0.8 }); X.vignette(g);
    label(g, f, "Oil shock", 1290, 110, PINK, 343, 424); label(g, f, "$115 a barrel", 1130, 110, PINK, 446, 530);
  };

  // ================= 3. THE CLIMB, 563 to 900 =================
  const climbDay = (f) => along(f, [[563, 59.65], [618, 76, up], [848, 176, (t) => mix(t, t * t, 0.12)], [900, 191, up]]);
  const sceneClimb = (g, f) => {
    const d = climbDay(f), jump = clamp((f - 563) / 55), ride = smooth((f - 612) / 12), S = 0.94, burst = quad(clamp((f - 852) / 48)), mid = smooth((f - 850) / 30), back = bump(f - 836, 12, 10);
    const alt = mix(X.stand(59.65) - 60, X.softY(d) - 300, smooth(jump * 1.15)) - Math.sin(Math.PI * smooth(jump)) * 230, hx = d * KX;
    const ry = X.softY(d) - 230 - 16 * Math.sin(f * 0.07) + 40 * back, y = f < 618 ? mix(alt, ry - 92, smooth((f - 600) / 18)) : ry - 92;
    const [jx, jy] = sum(shake(f, 563, 12), shake(f, 618, 9)), z = track(f, [[563, 1.05], [566, 0.82, 50], [850, 0.98, 40]]) + 0.012 * hit(f, 618), tilt = -0.16 - 0.1 * ride + 0.35 * X.slope(d) * ride - 0.5 * burst + 0.16 * back;
    const cam = { x: hx + mix(track(f, [[563, 40], [600, 150, 60]]), -30, mid), y: y + mix(60, -150, mid), z, sx: jx + 2.5 * ride * shiver(f, 3), sy: jy + 2.5 * ride * shiver(f, 5) };
    const dawn = smooth((f - 600) / 250); X.sky(g, f, cam, { top: "#1A0D55", mid: "#4A1C94", low: "#C0398E", mx: 330, moon: 0.9 - 0.9 * smooth((f - 760) / 90) });
    const tag = f >= 690 && f < 782; clear(g, tag, 1110, 110, 730, 146, () => streaks(g, f, 31, 26, tilt, 0.55 * smooth((f - 620) / 30) + 0.4 * burst));
    X.into(g, cam, () => {
      X.ridge(g, cam, { x: hx, y: X.groundY(d), a: 0.75 * (1 - 0.6 * burst) });
      const spill = f - 563; [["red", -1, 1.06], ["teal", 0.55, 0.82], ["magenta", 0.1, 1.24]].forEach(([hue, dir, s], i) => { if (spill > 60) return; const bx = 59.65 * KX + dir * (120 + spill * 15) - (i === 2 ? spill * 9 : 0), by = X.stand(60) - 150 - spill * 22 + spill * spill * 0.62; barrel(g, { x: bx, y: by, s, rot: dir * spill * 0.09 + 0.1, hue, lit: { a: -1.2, k: 0.7 }, look: [0.4, -0.8], lid: 0, brow: { lift: 6, tilt: -0.3 }, mouth: { w: 0.8, open: 0.8, smile: -0.4 } }); });
      if (f < 612) for (let i = 1; i < 9; i++) { const ff = f - i * 2.2; if (ff < 563) break; const dd = climbDay(ff), jj = clamp((ff - 563) / 55), yy = mix(X.stand(59.65) - 60, X.softY(dd) - 300, smooth(jj * 1.15)) - Math.sin(Math.PI * smooth(jj)) * 230; glow(g, dd * KX, yy - 150, 100 - i * 8, 0.6 - i * 0.06); }
      const rx = hx + mix(-1500, 26, smooth((f - 578) / 40)), wob = 0.02 * Math.sin(f * 0.11), sit = f >= 618;
      const drawRocket = () => { if (f > 576) rocket(g, { x: rx, y: ry + 24 * bump(f - 618, 5, 14), s: 1, rot: tilt + wob, thrust: 0.8 + 0.5 * smooth((f - 640) / 20) + 1.1 * burst - 0.4 * back, phase: f * 0.5 }); };
      const spin = f < 612 ? smooth(jump * 1.05) * TAU : 0, bob = Math.sin(f * 0.224), joy = smooth((f - 636) / 14);
      if (!sit) drawRocket();
      hero(g, { x: hx + (sit ? -30 : 0) - 60 * burst * 0 , y: y + (sit ? 24 * bump(f - 618, 5, 14) : 0) + (sit ? 26 : 0), s: S, rot: sit ? tilt * 0.75 + wob : spin + 0.12, sx: 1 + 0.14 * bump(f - 618, 4, 14) - 0.12 * hit(f, 563, 12), sy: 1 - 0.17 * bump(f - 618, 4, 14) + 0.18 * hit(f, 563, 12) + 0.012 * bob, melt: 0.34 + 0.16 * ((f - 563) / 337),
        phase: f * 0.32, bend: sit ? -46 - 18 * burst : -20, flame: 1.05 + 0.2 * burst, face: 1, tuck: 14, stride: 0.5 * (1 - ride), walk: f * 0.3, look: [track(f, [[563, 0], [604, 0.2], [622, 0.6], [690, 0.9], [760, 0.1], [800, 0.9]]), track(f, [[563, -0.9], [600, 0.9], [624, 0], [800, -0.7]])],
        shut: f > 570 ? Math.max(blinks(f, 662, 748), 0.98 * smooth((f - 706) / 5) * (1 - smooth((f - 738) / 5))) : 0, happy: 1, pupil: 1.05, turn: sit ? 0.7 : 0, brow: { lift: 10 + 6 * joy, tilt: 0.3 * back }, mouth: { w: 1.15, open: track(f, [[563, 0.6], [612, 0.4], [636, 1, 10], [836, 0.4], [852, 1.05]]), smile: 1 },
        armL: track(f, [[563, 150], [622, 96], [640, 158, 12], [838, 60], [854, 162]]) + 12 * bob * joy, armR: track(f, [[563, 158], [622, 60], [640, 148, 14], [838, 70], [854, 168]]) - 12 * bob * joy });
      if (sit) drawRocket();
    });
    clear(g, tag, 1110, 110, 730, 146, () => streaks(g, f + 40, 77, 7, tilt, 0.5 * smooth((f - 650) / 40) + 0.5 * burst)); dust(g, f, 15, 40, { vx: -14, vy: 1.5 }); X.vignette(g, 0.9);
    glow(g, 960, 420, 1500, 0.5 * burst); label(g, f, "$75 billion IPO", 1110, 110, INDIGO, 690, 782);
  };

  // ================= 4. THE RECORD, 900 to 1125 =================
  const scenePeak = (g, f) => {
    const n = f - 900, hush = smooth((f - 1068) / 16), pop = spring(n + 3, 34, 0.62), [jx, jy] = sum(shake(f, 903, 13), [hush * 4 * shiver(f, 2), hush * 4 * shiver(f, 7)]), z = 1 + 0.045 * n / 225, half = Math.abs(Math.sin((f - 900) / 28.125 * Math.PI)), cy = 470;
    g.save(); g.translate(W / 2 + jx, 560 + jy); g.scale(z, z); g.translate(-W / 2, -560);
    g.fillStyle = rad(g, 960, cy, 1300, ["#B8327E", "#7A1E86", "#3E1580", "#1B0B55"]); g.fillRect(-200, -200, W + 400, H + 400);
    const E = 0.35 + 0.65 * ease(n / 14), calm = 1 - 0.55 * hush;
    rays(g, 960, cy, 1500, 24, 11, n * 0.004, 0.62 * calm, "255,190,96"); rays(g, 960, cy, 1300, 14, 4, -n * 0.006, 0.5 * calm, "255,120,120");
    glow(g, 960, cy, 980 * E, 0.85 * calm, [[0, "rgba(255,244,205,1)"], [0.2, "rgba(255,206,110,.95)"], [0.5, "rgba(255,110,60,.5)"], [1, "rgba(180,20,100,0)"]]);
    if (n < 34) for (const k of [1, 0.7]) { const r = 200 + 1200 * k * (1 - Math.exp(-n / 9)); g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha = 1 - n / 34; g.strokeStyle = "#FFE9A8"; g.lineWidth = 60 * k * (1 - n / 34); oval(g, 960, cy, r, r); g.stroke(); g.restore(); }
    const R = rng(66); g.save(); for (let i = 0; i < 64; i++) { // gold coins, kept clear of the label
      const a = -Math.PI / 2 + (R() - 0.5) * 2.7, v = 16 + R() * 26, t = n - R() * 40, sz = 13 + R() * 21, sp = 0.1 + R() * 0.2; if (t < 0) continue; const x = 960 + Math.cos(a) * v * t * Math.exp(-t / 120), y = 640 + Math.sin(a) * v * t * Math.exp(-t / 90) + 0.13 * t * t; if (y > 1200 || (x < 900 && y < 340)) continue;
      const w = Math.cos(t * sp * 1.6); g.fillStyle = w > 0 ? "#FFD75A" : "#E88A2A"; oval(g, x, y, sz * Math.max(0.12, Math.abs(w)), sz); g.fill(); g.fillStyle = "rgba(255,250,214,.8)"; oval(g, x, y, sz * 0.55 * Math.max(0.12, Math.abs(w)), sz * 0.55); g.fill(); } g.restore();
    // the crowd of bulls: loud, then suddenly not
    const row = [["violet", 250, 560, 0.62, 3], ["teal", 480, 500, 0.5, 9], ["magenta", 1440, 500, 0.52, 5], ["violet", 1690, 570, 0.66, 1], ["magenta", 90, 830, 1.05, 6], ["violet", 1470, 800, 0.98, 2], ["teal", 420, 850, 1.1, 0], ["magenta", 1810, 850, 1.2, 8]];
    row.forEach(([hue, x, y, s, q], i) => { const b = Math.abs(Math.sin((f - 900) / 28.125 * Math.PI + q)), inn = spring(n - 2 - (i % 5) * 3, 34, 0.55), la = Math.atan2(520 - y, 960 - x), j = b * (1 - hush); const eyes = smooth((f - 1070 - i * 2) / 6); bull(g, { x, y: y + 520 * (1 - inn) - 34 * j * s, s, hue, rot: 0.07 * Math.sin(f * 0.112 + q) * (1 - hush), sx: 1 - 0.04 * j, sy: 1 + 0.06 * j, wave: j, lit: { a: la, k: 0.85 }, look: [mix(Math.cos(la), 1, eyes), mix(Math.sin(la) * 0.6, -0.2, eyes)], shut: f < 1066 ? (Math.sin(f * 0.05 + q * 2) > 0.2 ? 1 : 0) : blinks(f, 1092 + i * 3), happy: 1, lid: 0, brow: { lift: 6 + 7 * hush, tilt: -0.3 * hush }, mouth: { w: 1 - 0.25 * hush, open: mix(0.7 + 0.3 * j, 0.3, hush), smile: mix(1, -0.25, hush) } }); });
    const L = 1 - hush, s = 2.12 * (0.5 + 0.5 * pop) * (1 - 0.02 * hush);
    hero(g, { x: 960, y: mix(720, 1146, pop) - 30 * half * L + 10 * hush, s, rot: 0.045 * Math.sin((f - 900) / 28.125 * Math.PI) * L, sx: 1 - 0.03 * half * L - 0.1 * hit(f, 900, 5), sy: 1 + 0.04 * half * L + 0.17 * hit(f, 900, 5), melt: 0.52, phase: f * 0.26, bend: 16 * Math.sin((f - 900) * 0.112) * L - 22 * hush, flame: mix(1.12 + 0.12 * half, 0.8, hush), warm: 0.7,
      shut: f < 936 ? 0 : f < 1062 ? smooth((f - 936) / 5) : Math.max(1 - ease((f - 1064) / 5), blinks(f, 1100)), happy: 1, look: [track(f, [[900, 0], [1070, 1, 5]]), track(f, [[900, -0.2], [1070, -0.15]])], pupil: 1 - 0.28 * hush, turn: 0.6 * smooth((f - 1076) / 10), brow: { lift: 14 + 5 * half * L, tilt: -0.4 * hush }, sweat: smooth((f - 1088) / 8),
      mouth: { w: mix(1.3, 0.62, hush), open: mix(1.12 + 0.12 * half, 0.3, hush), smile: mix(1, -0.2, hush) }, armL: mix(150 + 14 * half, 62, smooth((f - 1080) / 14)), armR: mix(150 + 14 * (1 - half), 70, smooth((f - 1082) / 14)), lenL: 104, lenR: 104 });
    if (hush > 0) glow(g, 2050, 420, 1000 * hush, 0.75 * hush, [[0, "rgba(255,40,90,1)"], [0.5, "rgba(190,10,90,.5)"], [1, "rgba(90,0,90,0)"]], "source-over");
    [[640, 150, 22], [1330, 170, 30], [1540, 330, 18], [1180, 90, 16], [760, 330, 14]].forEach(([x, y, r], i) => { if (x > 900) star4(g, x, y, r * (0.7 + 0.3 * Math.sin(f * 0.1 + i)), (0.4 + 0.6 * Math.abs(Math.sin(f * 0.06 + i * 1.7))) * L); });
    g.restore(); X.vignette(g, 0.8); label(g, f, "Record: 7,819", 110, 96, GREEN, 940, 1040);
  };

  // ================= 5. THE DROP, 1125 to 1575 =================
  const dropDay = (f) => along(f, [[1125, 203], [1168, 208.1, up], [1194, 208.6, smooth], [1210, 212.25, quad], [1237, 213.75, (t) => t], [1252, 213.9], [1296, 222, smooth], [1318, 222.6, up], [1326, 223.1, quad], [1350, 224.6], [1362, 224.7], [1428, 235.6, smooth], [1436, 236], [1478, 236], [1540, 240, smooth]]);
  const dropAir = (f) => (f > 1208 && f < 1237 ? along(f, [[1208, 0], [1218, 1, up], [1237, 0, quad]]) * 120 : f > 1324 && f < 1350 ? along(f, [[1324, 0], [1334, 1, up], [1350, 0, quad]]) * 110 : 0);
  const sceneDrop = (g, f) => {
    const d = dropDay(f), S = 0.94, v = (dropDay(f + 1) - dropDay(f - 1)) / 2 * KX, air = dropAir(f), hx = d * KX, base = mix(X.stand(d), X.groundY(d), 0.55), slam = 1462.5, under = f >= slam ? 1 : 0, run = air ? 0 : smooth(Math.abs(v) / 8) * (1 - under);
    const [jx, jy] = sum(shake(f, 1181, 13), shake(f, 1237, 13), shake(f, 1350, 13), shake(f, 1463, 14)), z = track(f, [[1125, 0.94], [1130, 0.86, 60], [1204, 0.8, 30], [1300, 0.86, 40], [1410, 0.96, 50], [1490, 1.12, 70]]) + 0.014 * (hit(f, 1237) + hit(f, 1350) + hit(f, 1463));
    const cam = { x: hx + track(f, [[1125, 190], [1190, 90, 40], [1410, 40, 40], [1480, 0, 40]]), y: mix(X.softY(d), base, 0.4) - 190 - air * 0.5 - 60 * smooth((f - 1425) / 25) * (1 - smooth((f - 1470) / 40)), z, sx: jx, sy: jy };
    const red = smooth((f - 1178) / 20), night = smooth((f - 1470) / 70);
    X.sky(g, f, cam, { top: "#1A0A48", mid: "#5A1468", low: "#C22A5E", moon: 0, stars: 0.4, wash: `rgb(${mix(255, 128, night) | 0},${mix(mix(255, 170, red), 104, night) | 0},${mix(mix(255, 190, red), 190, night) | 0})` });
    // red candles rain down behind him
    const storm = smooth((f - 1190) / 20) * (1 - smooth((f - 1440) / 26)), R = rng(91);
    if (storm > 0) for (let i = 0; i < 13; i++) { const s = 0.3 + R() * 0.42, vv = 9 + s * 16, x = ((R() * 2200 - cam.x * 0.25 * s) % 2200 + 2200) % 2200 - 140, y = ((R() * 1500 + f * vv) % 1500) - 260; const side = smooth((x - 760) / 150); if (side <= 0) continue; g.save(); g.globalAlpha = storm * side; g.fillStyle = lin(g, 0, y - 520 * s, 0, y, ["rgba(255,80,110,0)", "rgba(255,80,110,.35)"]); g.fillRect(x - 50 * s, y - 520 * s, 100 * s, 520 * s); redCandle(g, { x, y, s, rot: 0.14 * Math.sin(f * 0.05 + i), lit: { a: Math.atan2(540 - y, 900 - x), k: 0.5 }, look: [clamp((900 - x) / 500, -1, 1), 0.6] }); g.restore(); }
    X.into(g, cam, () => {
      X.ridge(g, cam, { x: hx, y: base, a: 1 - 0.65 * under });
      // the chip: proud, cracked, gone
      if (f < 1332) {
        const cd = along(f, [[1125, 207.4], [1165, 212.0, up], [1186, 212.2], [1212, 216.6, quad], [1262, 222.6, up], [1284, 225.2], [1330, 231]]), fallen = f > 1186, spin = fallen ? (cd - 212.2) * KX / 205 : 0;
        const hopp = f > 1190 && f < 1212 ? along(f, [[1190, 0], [1200, 1, up], [1212, 0, quad]]) * 150 : f > 1212 && f < 1300 ? Math.abs(Math.sin((f - 1212) * 0.12)) * 60 * Math.exp(-(f - 1212) / 40) : 0, plunge = f > 1284 ? 0.6 * (f - 1284) ** 2 : 0, fear = smooth((f - 1181) / 5), cs = 0.94;
        const cx = cd * KX, cy = f > 1284 ? X.stand(225.2) + plunge - 9 * (f - 1284) : X.stand(cd) - hopp;
        g.save(); g.translate(cx, cy - 205 * cs); g.rotate(spin + 0.03 * Math.sin(f * 0.224) * (1 - fear) + 0.05 * bump(f - 1181, 3, 12) * shiver(f, 3)); g.translate(0, 205 * cs);
        chip(g, { x: 0, y: 6, s: cs, walk: f * 0.224, stride: f < 1165 ? 1 : 0.2, lit: { a: Math.PI + 0.2 - spin, k: 0.8 }, crack: smooth((f - 1180) / 9), sx: 1 + 0.05 * bump(f - 1181, 3, 10), sy: 1 - 0.07 * bump(f - 1181, 3, 10), look: [track(f, [[1125, -0.4], [1148, 0.6], [1183, -0.2, 4]]), track(f, [[1125, 0], [1183, 0.9, 4]])], pupil: 1 - 0.35 * fear, lid: 0.36 * (1 - fear), slant: 0, shut: f < 1181 ? blinks(f, 1140) : 0, brow: { lift: 4 + 14 * fear, tilt: -0.45 * fear + 0.05 }, mouth: { w: 1, open: mix(0, 0.85, fear), smile: mix(0.8, -0.5, fear) } }); g.restore();
      }
      // the rate hike drops at beat 12
      const wy = f < slam ? -1500 * (1 - quad(clamp((f - 1441) / 21.5))) : 0, squash = under * (0.4 - 0.16 * hit(f, slam, 5) + 0.05 * Math.sin((f - slam) * 0.5) * Math.exp(-(f - slam) / 10)), sh = smooth((f - 1430) / 30) * (1 - under);
      if (sh > 0) { g.fillStyle = `rgba(20,4,44,${0.55 * sh})`; oval(g, hx, base + 8, 150 * sh, 16 * sh, X.slope(d) * 0.4); g.fill(); }
      const teeter = f > 1168 && f < 1208 ? Math.sin((f - 1168) * 0.36) : 0, land = bump(f - 1237, 4, 15) + bump(f - 1350, 4, 15), falling = air ? 1 : 0, hope = smooth((f - 1262) / 10) * (1 - smooth((f - 1312) / 6)) + smooth((f - 1378) / 12) * (1 - smooth((f - 1436) / 5)), look = smooth((f - 1434) / 6) * (1 - under), hs = under ? squash : 1;
      hero(g, { x: hx, y: base + 4 - air - (run ? Math.abs(Math.sin(f * 0.224)) * 8 : 0), s: S, rot: X.slope(d) * (air ? 0 : 0.3) + 0.12 * teeter + (air ? -0.22 + 0.02 * shiver(f, 2) : 0), sx: under ? 1.24 : 1 + 0.17 * land - 0.06 * falling, sy: under ? hs + 0.06 : 1 - 0.22 * land + 0.09 * falling + 0.05 * look, melt: track(f, [[1125, 0.56], [1240, 0.66, 40], [1352, 0.78, 40], [1470, 0.86, 60]]),
        walk: f * 0.224, stride: run, face: 1, phase: f * 0.22, bend: air ? 0 : -26 * run + 9 * Math.sin(f * 0.13) + under * 60, flame: (air ? 1.25 : 1) * mix(1, 0.34, smooth((f - 1462) / 3)) * (1 - 0.12 * red), warm: 1 - 0.4 * under, armL: air ? 160 + 12 * shiver(f, 5) : track(f, [[1125, 40], [1168, 100], [1242, 40], [1434, 130], [1463, 80, 3]]) + 30 * teeter + 30 * run * Math.sin(f * 0.224), armR: air ? 160 + 12 * shiver(f, 8) : track(f, [[1125, 40], [1168, 100], [1242, 40], [1434, 130], [1463, 80, 3]]) - 30 * teeter - 30 * run * Math.sin(f * 0.224), sweat: red * (1 - hope) * (1 - under),
        look: [track(f, [[1125, 0.8], [1183, 0.9, 4], [1240, 0.2], [1262, 0.8], [1314, 0.7], [1378, 0.8], [1432, 0, 4], [1466, 0]]), track(f, [[1125, -0.1], [1183, 0.9, 4], [1240, 0.2], [1262, -0.3], [1312, 0.9, 4], [1352, 0.2], [1378, -0.4], [1432, -1, 4], [1466, 0.1]])], shut: Math.max(blinks(f, 1150, 1256, 1366, 1520), under ? 0.9 * hit(f, slam, 4) : 0), lid: under ? 0.4 : 0, pupil: 1 - 0.28 * red * (1 - hope), turn: under ? 0 : 0.6,
        brow: { lift: 6 + 8 * look + 6 * falling, tilt: -0.4 * red * (1 - hope) }, mouth: { w: mix(1, 0.8, red), open: air ? 1.15 : track(f, [[1125, 0.5], [1182, 0.7, 4], [1242, 0.12], [1262, 0.5], [1312, 0.6], [1354, 0.1], [1378, 0.55], [1434, 0.4], [1463, 0, 2]]), smile: air ? -0.4 : track(f, [[1125, 0.9], [1181, -0.4, 4], [1262, 0.9], [1312, -0.4], [1378, 0.9], [1434, -0.3, 4]]) } });
      if (f > 1440) { const hTop = (34 + bodyH(0.86)) * S * (under ? hs + 0.06 : 1); weight(g, { x: hx, y: base + 4 - hTop + (under ? 6 : wy), s: 1.02, rot: under ? X.slope(d) * 0.3 + 0.02 * Math.sin(f * 0.2) * Math.exp(-(f - slam) / 30) : 0 }); }
      for (const t0 of [1237, 1350, 1463]) { const n = f - t0; if (n >= 0 && n < 22) { const Q = rng(t0), x0 = dropDay(t0) * KX, y0 = X.stand(dropDay(t0)); for (let i = 0; i < 14; i++) { const a = Math.PI * (1 + i / 13), sp = (120 + 260 * Q()) * (1 - Math.exp(-n / 7)), r = (14 + 22 * Q()) * (1 - n / 22); g.fillStyle = i % 3 ? "#9A6BE8" : "#C9A6FF"; oval(g, x0 + Math.cos(a) * sp * 1.3, y0 + Math.sin(a) * sp * 0.42 + 6, r, r); g.fill(); } } }
    });
    streaks(g, f, 52, 14, Math.PI / 2, 0.5 * (air ? 1 : 0)); X.nearby(g, cam); dust(g, f, 24, 40, { vy: 1.6, vx: -v * 0.3, rgb: "255,150,160", a: 0.7 }); X.vignette(g, 1 + 0.1 * night);
    label(g, f, "AI selloff", 120, 120, PINK, 1243, 1326); label(g, f, "Rates went up", 120, 120, INDIGO, 1470, 1553);
  };

  // ================= 6. THE LAST NIGHT, 1575 to 2025 =================
  const LX = (d) => 640 + d * 4.62, LY = (p) => 560 - p * 21;
  const sceneNight = (g, f) => {
    const n = f - 1575, pan = smooth(n / 78), out = f >= 1856 && f < 1912, relit = f - 1912, dark = f < 1856 ? 0 : f < 1912 ? smooth((f - 1856) / 5) : 1 - ease((f - 1912) / 12);
    const fx = 330, fy = 902, S = 1.2, cam = [mix(630, 0, pan), mix(-70, 0, pan)], z = mix(1.06, 1, pan) + 0.03 * smooth((n - 78) / 372), [jx, jy] = shake(f, 1913, 5);
    g.save(); g.translate(W / 2 + jx, H / 2 + jy); g.scale(z, z); g.translate(-W / 2 + cam[0], -H / 2 + cam[1]);
    g.fillStyle = lin(g, 0, -100, 0, 1000, ["#0F0836", "#22105E", "#4A1C7E"]); g.fillRect(-1000, -300, 3400, 1700); X.stars(g, f, 1); g.save(); g.translate(-1500, 0); X.stars(g, f + 50, 1); g.restore();
    g.drawImage(X.art.far, -900 + n * 0.03, 470);
    // the whole year, drawn as one mountain range
    const drawn = clamp(ease((f - 1640) / 90) * 0.25 + 0.75 * smooth((f - 1640) / 98)) * (YEAR.pct.length - 1), P = YEAR.pct, val = (d) => { const i = Math.floor(d), t = d - i; return mix(P[i], P[Math.min(P.length - 1, i + 1)], t); };
    if (drawn > 0.5) {
      const line = () => { g.beginPath(); for (let d = 0; d <= drawn; d += 1) d ? g.lineTo(LX(d), LY(P[Math.floor(d)])) : g.moveTo(LX(0), LY(P[0])); g.lineTo(LX(drawn), LY(val(drawn))); };
      line(); g.lineTo(LX(drawn), 1200); g.lineTo(LX(0), 1200); g.closePath(); g.fillStyle = lin(g, 0, 250, 0, 900, ["rgba(104,62,200,.95)", "rgba(60,28,140,.6)", "rgba(28,10,76,0)"]); g.fill();
      g.save(); g.lineJoin = g.lineCap = "round"; line(); g.strokeStyle = "rgba(255,150,200,.16)"; g.lineWidth = 26; g.stroke(); line(); g.strokeStyle = lin(g, LX(0), 0, LX(245), 0, ["#B08CFF", "#F0589C", "#FFB7D2"]); g.lineWidth = 7; g.stroke(); g.restore();
      const ex = LX(drawn), ey = LY(val(drawn)), pulse = bump(f - 1737, 4, 16); glow(g, ex, ey, 90 + 110 * pulse, 0.7, [[0, "rgba(255,190,220,1)"], [0.4, "rgba(240,88,156,.5)"], [1, "rgba(120,10,90,0)"]]); g.fillStyle = CREAM; oval(g, ex, ey, 11 + 7 * pulse, 11 + 7 * pulse); g.fill();
      g.font = "800 27px Montserrat"; g.textAlign = "center"; g.textBaseline = "middle"; for (const [m, i] of YEAR.months) { const x = LX(i) + 44, a = smooth((drawn - i) / 8); g.fillStyle = `rgba(210,190,255,${0.62 * a})`; if (x < 1780) g.fillText(m.toUpperCase(), x, 748); }
    }
    // the ledge
    g.drawImage(X.art.mid, -1300, 690); g.fillStyle = "#1A0A48"; g.fillRect(-1000, 1230, 3400, 300);
    g.fillStyle = lin(g, 0, 890, 0, 1200, ["#5B34B2", "#2A126C"]); rr(g, -900, 900, 1580, 60, 12); g.fill(); g.fillStyle = "#3A1B80"; g.fillRect(-880, 958, 1530, 400); g.fillStyle = "rgba(20,4,44,.25)"; for (let i = 0; i < 9; i++) g.fillRect(-860 + i * 170, 990, 120, 300);
    const lightA = out ? 0 : f < 1856 ? 1 : ease(relit / 10); g.save(); g.globalCompositeOperation = "screen"; g.fillStyle = rad(g, fx, 905, 460, [[0, `rgba(255,170,80,${0.6 * lightA})`], [1, "rgba(200,40,120,0)"]]); rr(g, -900, 900, 1580, 60, 12); g.fill(); g.restore();
    // snow. One flake has plans
    const R = rng(12), fall = smooth((f - 1796) / 40), piece = (x, y, r, a) => { g.globalAlpha = a; g.fillStyle = "#E9DEFF"; oval(g, x, y, r, r); g.fill(); g.globalAlpha = 1; };
    if (f > 1796) for (let i = 0; i < 90; i++) { const r = 2.5 + R() * 6, x0 = R() * 2300 - 200, v = 1 + r * 0.22, y = -60 - R() * 1250 + (f - 1796) * v * 2.1; const yy = y > 1150 ? ((y + 60) % 1210) - 60 : y; if (Math.abs(x0 - fx) < 150 && f < 1912) continue; piece(x0 + 24 * Math.sin(f * 0.02 + i), yy, r, 0.75 * (0.5 + 0.5 * fall)); }
    const melt = 0.92, tipY = fy - S * (34 + bodyH(melt) + 110), breathe = Math.sin(f * 0.07);
    const w = relit, joy = f >= 1912 ? ease(relit / 10) : 0, watch = [track(f, [[1575, 0], [1632, 1, 9], [1742, 0.85], [1800, 0.2], [1822, 0.1], [1860, 0], [1886, 1, 5], [1896, -1, 6], [1908, 0, 4]]), track(f, [[1575, 0], [1632, 0.3], [1668, 0], [1690, -0.75], [1722, -0.2], [1800, -0.9], [1850, -1], [1862, 0], [1914, 0]])];
    g.fillStyle = "rgba(20,4,44,.4)"; oval(g, fx, fy + 2, 135, 12); g.fill();
    hero(g, { x: fx, y: fy, s: S, melt, sx: 1 + 0.008 * breathe + 0.06 * bump(f - 1856, 3, 8), sy: 1 - 0.01 * breathe - 0.08 * bump(f - 1856, 3, 8) - 0.07 * bump(f - 1904, 7, 5) + 0.12 * bump(f - 1912, 4, 14), rot: 0.03 * track(f, [[1575, 0], [1640, 1], [1800, 0]], 16), phase: f * 0.16, bend: 8 * Math.sin(f * 0.08), flame: f < 1856 ? 0.92 - 0.12 * smooth((f - 1840) / 16) : relit > 0 ? 0.98 * spring(relit, 30, 0.46) : 0, ember: out ? 0.6 * Math.exp(-(f - 1856) / 14) + 0.7 * bump(f - 1902, 9, 4) : 0, warm: 0.9,
      look: watch, shut: Math.max(blinks(f, 1606, 1716, 1778, 1874, 1985), 0), turn: track(f, [[1575, 0], [1636, 0.8, 12], [1800, 0.1, 12]]), pupil: 1 + 0.1 * dark, brow: { lift: track(f, [[1575, 2], [1690, 8], [1742, 10], [1858, 0], [1886, 9], [1912, 14], [1950, 7]]), tilt: track(f, [[1575, -0.25], [1650, -0.1], [1742, 0], [1857, -0.32], [1912, 0]]) },
      mouth: { w: 0.8 + 0.25 * joy, open: track(f, [[1575, 0], [1690, 0.3], [1716, 0], [1742, 0.5, 8], [1780, 0], [1802, 0.2], [1857, 0, 3], [1912, 0.85, 5], [1950, 0, 12]]), smile: track(f, [[1575, 0], [1690, 0.3], [1742, 1], [1800, 0.4], [1857, -0.5, 4], [1912, 1, 5]]) },
      armL: track(f, [[1575, 20], [1912, 130, 8], [1950, 26, 14]]), armR: track(f, [[1575, 20], [1668, 74, 12], [1756, 22, 12], [1912, 140, 9], [1948, 24, 14]]) });
    if (dark > 0) { // lights out: two eyes in the dark
      g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.9 * dark; g.fillStyle = "#2B2170"; g.fillRect(-1000, -300, 3400, 1700); g.restore();
      const ey = fy - S * (34 + bodyH(melt)) + S * bodyH(melt) * 0.47; g.save(); g.globalAlpha = 0.85 * dark; g.translate(fx + S * 20 * track(f, [[1636, 0.8, 12], [1800, 0.1, 12]]), ey); g.scale(S, S); const sh = blinks(f, 1874);
      if (sh < 0.8) for (const s of [-1, 1]) { g.save(); oval(g, s * 43, 0, 31, 39); g.clip(); g.fillStyle = CREAM; g.fillRect(-90, -45 + sh * 84, 180, 90); g.fillStyle = "#1B1147"; oval(g, s * 43 + watch[0] * 15, watch[1] * 15.6, 18, 26); g.fill(); g.fillStyle = CREAM; oval(g, s * 43 + watch[0] * 15 + 5, watch[1] * 15.6 - 9, 5, 5); g.fill(); g.restore(); } g.restore(); }
    if (f > 1786 && f < 1857) { const t = (f - 1786) / 70, y = mix(-120, tipY + 20, t), x = fx + 46 * Math.sin(t * 9) * (1 - t); g.save(); g.translate(x, y); g.rotate(f * 0.03); g.strokeStyle = "#F4ECFF"; g.lineWidth = 5; g.lineCap = "round"; for (let k = 0; k < 6; k++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -27); g.moveTo(0, -16); g.lineTo(8, -23); g.moveTo(0, -16); g.lineTo(-8, -23); g.stroke(); } g.restore(); }
    if (f >= 1856 && f < 1912) { const Q = rng(3); for (let i = 0; i < 9; i++) { const t = f - 1856 - i * 2; if (t <= 0) continue; const a = 0.5 * Math.exp(-t / 20), r = 12 + t * 1.1; g.fillStyle = `rgba(190,170,240,${a})`; oval(g, fx + 20 * Math.sin(t * 0.1 + i) + (Q() - 0.5) * 30, tipY + 60 - t * 4.2, r, r); g.fill(); } }
    dust(g, f, 40, 34, { a: 0.6 * (1 - dark) }); g.restore(); X.vignette(g);
    label(g, f, "S&P 500: +6.9%", 980, 810, GREEN, 1741, 1838);
    if (f > 1936) { const a = smooth((f - 1936) / 14); g.globalAlpha = a; g.fillStyle = "#E9DEFF"; g.font = "600 30px Montserrat"; g.textAlign = "right"; g.textBaseline = "alphabetic"; g.fillText("S&P 500 daily closes, through Dec 22, 2026", 1820, 1010 + 8 * (1 - a)); g.globalAlpha = 1; g.textAlign = "left"; }
  };
  const CREAM = "#FFF6DC";
  window.SCENES = { sceneBell, sceneOil, sceneClimb, scenePeak, sceneDrop, sceneNight, buildBell, dropDay, oilDay, climbDay };
})();
