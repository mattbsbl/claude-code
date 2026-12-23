// cast.js : the characters, all drawn in code. Each one is built from parts, so it can act.
(function () {
  const { TAU, clamp, mix, smooth, lin, rad, rr, oval, glow, shiver } = K;
  const CREAM = "#FFF6DC", INK = "#1B1147", PLUM = "#4A1550";

  // ---- one face for everybody ----
  // look [-1..1, -1..1], shut 0..1, lid 0..0.7 (how far it hangs), slant (+ angry, - worried), brow {lift, tilt}, mouth {w, open, smile}
  const face = (g, o) => {
    const { sep, ew, eh } = o, look = o.look || [0, 0], ps = o.pupil || 1, shut = o.shut || 0;
    for (const d of [-1, 1]) {
      const x = d * sep;
      g.save(); oval(g, x, 0, ew / 2, eh / 2); g.clip();
      g.fillStyle = lin(g, 0, -eh / 2, 0, eh / 2, ["#F0DDBE", CREAM, "#FFFBEA"]); g.fillRect(x - ew, -eh, 2 * ew, 2 * eh);
      const px = x + look[0] * ew * 0.24, py = look[1] * eh * 0.2;
      g.fillStyle = INK; oval(g, px, py, ew * 0.27 * ps, eh * 0.31 * ps); g.fill();
      g.fillStyle = CREAM; oval(g, px + ew * 0.08, py - eh * 0.12, ew * 0.085, ew * 0.085); g.fill();
      const lid = Math.max(o.lid || 0, shut);
      if (lid > 0.01) { g.save(); g.translate(x, -eh / 2 + lid * eh * 1.04); g.rotate(-d * (o.slant || 0) * (1 - shut)); g.fillStyle = o.lidCol; g.fillRect(-ew, -eh * 1.6, 2 * ew, eh * 1.6); g.fillStyle = "rgba(74,21,80,.28)"; g.fillRect(-ew, -eh * 0.07, 2 * ew, eh * 0.07); g.restore(); }
      g.restore();
      if (shut > 0.8) { g.strokeStyle = PLUM; g.lineWidth = ew * 0.13; g.lineCap = "round"; g.beginPath(); g.moveTo(x - ew * 0.4, eh * 0.06); g.quadraticCurveTo(x, eh * (o.happy ? -0.3 : 0.34), x + ew * 0.4, eh * 0.06); g.stroke(); }
      const b = o.brow || {}, bw = o.browW || ew * 0.2, bl = ew * 0.42;
      g.save(); g.translate(x, -eh * 0.68 - (b.lift || 0)); g.rotate(-d * (b.tilt || 0)); g.strokeStyle = PLUM; g.lineWidth = bw; g.lineCap = "round"; g.beginPath(); g.moveTo(-bl, 0); g.quadraticCurveTo(0, -bw * 0.5, bl, 0); g.stroke(); g.restore();
    }
    const m = o.mouth || {}, mw = (m.w || 1) * ew * 0.62, my = o.my || eh * 0.95, s = (m.smile || 0) * mw * 0.55, op = m.open || 0;
    g.save(); g.translate(m.x || 0, my);
    if (op < 0.06) { g.strokeStyle = "#5A1040"; g.lineWidth = ew * 0.13; g.lineCap = "round"; g.beginPath(); g.moveTo(-mw, -s * 0.5); g.quadraticCurveTo(0, s * 1.5, mw, -s * 0.5); g.stroke(); }
    else {
      const d = op * mw * 1.5; g.beginPath(); g.moveTo(-mw, -s * 0.5);
      g.quadraticCurveTo(0, s * 0.5 - (s < 0 ? d * 0.55 : 0), mw, -s * 0.5); g.quadraticCurveTo(mw * 1.02, d * 0.95 - s * 0.2, 0, d); g.quadraticCurveTo(-mw * 1.02, d * 0.95 - s * 0.2, -mw, -s * 0.5);
      g.fillStyle = "#4F0B35"; g.fill(); g.clip();
      g.fillStyle = "#F2566B"; oval(g, 0, d * 1.02, mw * 0.62, d * 0.42); g.fill();
      g.fillStyle = CREAM; if (m.grit) { g.fillRect(-mw, -d * 0.6, 2 * mw, d * 1.22); g.fillStyle = "rgba(90,16,64,.55)"; for (let i = -3; i <= 3; i++) g.fillRect(i * mw * 0.3 - 1.5, -d, 3, 3 * d); g.fillRect(-mw, d * 0.24, 2 * mw, 3); }
      else { rr(g, -mw * 0.72, -Math.abs(s) - d * 0.5, mw * 1.44, Math.abs(s) + d * 0.74 - (s > 0 ? s * 0.1 : 0), ew * 0.08); g.fill(); }
    }
    g.restore();
  };

  // body fill: one gradient, one crisp darker shape, a violet side away from the light and a warm edge towards it
  const bodyFill = (g, path, pal, R, lit) => {
    path(); g.fillStyle = lin(g, -R * 0.7, -R, R * 0.6, R, pal); g.fill();
    g.save(); path(); g.clip();
    g.fillStyle = "rgba(38,4,58,.2)"; g.beginPath(); g.ellipse(-R * 0.34, -R * 0.4, R * 1.42, R * 1.42, 0, 0, TAU); g.rect(3 * R, -3 * R, -6 * R, 6 * R); g.fill("evenodd");
    if (lit) { const c = Math.cos(lit.a), s = Math.sin(lit.a), k = lit.k === undefined ? 1 : lit.k; g.globalAlpha *= k;
      g.fillStyle = rad(g, -c * R, -s * R, R * 1.7, [[0, "rgba(38,4,58,.8)"], [0.4, "rgba(38,4,58,.45)"], [1, "rgba(38,4,58,0)"]]); g.fillRect(-3 * R, -3 * R, 6 * R, 6 * R);
      g.globalCompositeOperation = "screen"; g.fillStyle = rad(g, c * R * 1.05, s * R * 1.05, R * 1.05, [[0, "rgba(255,226,150,.9)"], [0.2, "rgba(255,170,80,.55)"], [0.55, "rgba(255,110,60,.16)"], [1, "rgba(255,110,60,0)"]]); g.fillRect(-3 * R, -3 * R, 6 * R, 6 * R); }
    g.restore();
  };
  const pose = (g, o, draw) => { g.save(); g.translate(o.x, o.y); g.rotate(o.rot || 0); g.scale((o.s || 1) * (o.sx || 1), (o.s || 1) * (o.sy || 1)); draw(); g.restore(); };

  // ---- the hero: a candlestick with a lit wick. (x, y) is the ground between his feet. melt 0..1 is the time of year ----
  const bodyH = (melt) => mix(292, 214, melt);
  const flamePath = (g, w, h, bend, ph) => {
    const tip = bend + Math.sin(ph) * w * 0.16; g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(-w * 0.72, -h * 0.02, -w * 0.62, -h * 0.42, -w * 0.2 + tip * 0.35, -h * 0.62); g.quadraticCurveTo(-w * 0.02 + tip * 0.6, -h * 0.78, tip, -h);
    g.bezierCurveTo(w * 0.12 + tip * 0.7, -h * 0.72, w * 0.68 + tip * 0.2, -h * 0.5, w * 0.52, -h * 0.2); g.quadraticCurveTo(w * 0.36, 0, 0, 0); g.fill();
  };
  const arm = (g, d, sh, a, len, col) => {        // a: 0 hangs down, 90 straight out, 180 up
    const t = (a * Math.PI) / 180, ex = d * (74 + 0) , hx = sh[0] + d * Math.sin(t) * len, hy = sh[1] + Math.cos(t) * len;
    const mx = (sh[0] + hx) / 2 + d * Math.cos(t) * 26, my = (sh[1] + hy) / 2 - Math.sin(t) * -22;
    g.strokeStyle = lin(g, sh[0], sh[1], hx, hy, col); g.lineWidth = 30; g.lineCap = "round"; g.beginPath(); g.moveTo(sh[0], sh[1]); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
    const an = Math.atan2(hy - my, hx - mx); g.save(); g.translate(hx, hy); g.rotate(an); g.fillStyle = lin(g, -20, -24, 20, 24, [col[1], col[2] || col[0]]);
    g.save(); g.rotate(-d * 0.9); oval(g, 14, 0, 19, 11); g.fill(); g.restore(); rr(g, -16, -22, 50, 44, 21); g.fill();
    g.strokeStyle = "rgba(190,80,20,.55)"; g.lineWidth = 4; for (const k of [-6, 7]) { g.beginPath(); g.moveTo(17, k); g.lineTo(28, k); g.stroke(); } g.restore();
  };
  const hero = (g, o) => {
    const melt = o.melt || 0, h = bodyH(melt), top = -34 - h, fl = o.flame === undefined ? 1 : o.flame, dim = o.dim || 0, ph = o.phase || 0;
    pose(g, o, () => {
      glow(g, 0, top - 90, 620, 0.62 * fl * (o.warm === undefined ? 1 : o.warm)); glow(g, 0, top + h * 0.4, 330, 0.3 * fl);
      const A = ["#F4811F", "#FFBF2E", "#FFD85A"], sh = top + h * 0.6;
      if (!o.armsFront) { arm(g, -1, [-84, sh], o.armL || 20, o.lenL || 96, A); arm(g, 1, [84, sh], o.armR || 20, o.lenR || 96, A); }
      const st = o.stride || 0, w = o.walk || 0;    // legs
      for (const d of [-1, 1]) { const p = w + (d > 0 ? Math.PI : 0), fx = d * 36 + Math.sin(p) * 30 * st, fy = -Math.max(0, Math.cos(p)) * 24 * st - (o.tuck || 0);
        g.strokeStyle = "#E8741C"; g.lineWidth = 30; g.lineCap = "round"; g.beginPath(); g.moveTo(d * 36, -46); g.lineTo(fx, fy - 18); g.stroke();
        g.fillStyle = lin(g, fx - 20, fy - 34, fx + 30, fy, ["#A92C8C", "#5D0F66"]); g.beginPath(); g.ellipse(fx + 8 * (o.face || 0) + d * 4 * (o.face ? 0 : 1), fy - 15, 34, 19, 0, 0, TAU); g.fill(); }
      // body
      const path = () => rr(g, -96, top, 192, h, 54); path(); g.fillStyle = lin(g, -96, top, 80, -30, ["#FFFAD0", "#FFE672", "#FFBF2E", "#F4811F"]); g.fill();
      g.save(); path(); g.clip(); g.fillStyle = "rgba(226,92,20,.3)"; g.beginPath(); g.ellipse(-46, top + h * 0.3, 168, h * 0.72, -0.12, 0, TAU); g.rect(300, -900, -600, 1200); g.fill("evenodd");
      g.fillStyle = "rgba(255,120,70,.35)"; for (const d of [-1, 1]) { oval(g, d * 66 + (o.turn || 0) * 14, top + h * 0.62, 20, 12); g.fill(); } g.restore();
      // wick and flame
      const wx = 0; g.strokeStyle = "#5A2A3C"; g.lineWidth = 13; g.lineCap = "round"; g.beginPath(); g.moveTo(wx, top + 6); g.quadraticCurveTo(wx - 5, top - 22, wx + (o.bend || 0) * 0.15, top - 36); g.stroke();
      if (fl > 0.02) { g.save(); g.translate(wx + (o.bend || 0) * 0.15, top - 22); g.scale(fl, fl * (1 + 0.05 * Math.sin(ph * 1.7))); const b = o.bend || 0;
        g.fillStyle = lin(g, 0, 0, 0, -150, ["#FFB02E", "#FF8A2A", "#FF6A3C"]); flamePath(g, 92, 158, b, ph); g.fillStyle = lin(g, 0, 0, 0, -112, ["#FFF2AE", "#FFD23F"]); g.translate(0, -5); flamePath(g, 60, 112, b * 0.72, ph + 0.5); g.fillStyle = "#FFFDEB"; g.translate(0, -4); flamePath(g, 32, 60, b * 0.4, ph + 1); g.restore(); }
      else if (o.ember) { g.fillStyle = `rgba(255,120,60,${o.ember})`; oval(g, wx, top - 36, 9, 9); g.fill(); }
      // melted wax: its length is the calendar
      g.fillStyle = lin(g, -100, top, 110, top + 190, ["#FFFDF2", "#FBEFE4", "#E3C6E6"]);
      rr(g, -99, top - 6, 198, 34, [44, 44, 14, 14]); g.fill();
      [[-101, 34, 46, 128], [-68, 30, 26, 44], [-39, 30, 18, 16], [-10, 28, 22, 20], [17, 28, 16, 12], [44, 28, 28, 50], [69, 34, 40, 150]].forEach(([x, wd, base, grow], i) => { const L = base * (0.35 + 0.65 * smooth(melt * 6)) + grow * melt; rr(g, x, top + 4, wd, L + 10, 16); g.fill(); });
      g.fillStyle = "rgba(211,187,228,.65)"; for (const [x, k] of [[-86, 90], [84, 104]]) { rr(g, x - 3, top + 22, 6, 8 + k * melt, 3); g.fill(); }
      if (melt > 0.6) { const p = smooth((melt - 0.6) / 0.4); g.fillStyle = "#EBD3EC"; for (const x of [-78, 82]) { oval(g, x, -8, 34 * p, 10 * p); g.fill(); } }
      // face
      g.save(); g.translate((o.turn || 0) * 20, top + h * 0.47);
      face(g, { sep: 43, ew: 62, eh: 78, look: o.look, pupil: o.pupil, shut: o.shut, lid: o.lid, slant: o.slant, lidCol: "#FFC945", brow: o.brow, browW: 14, mouth: o.mouth, my: 66, happy: o.happy });
      if (o.sweat) { g.globalAlpha = o.sweat; g.fillStyle = lin(g, 0, -60, 0, -20, ["#C9FBFF", "#5CC6E8"]); const y = -50 + 26 * ((ph * 0.6) % 1); g.beginPath(); g.moveTo(84, y - 20); g.quadraticCurveTo(100, y + 4, 84, y + 8); g.quadraticCurveTo(68, y + 4, 84, y - 20); g.fill(); }
      g.restore();
      if (o.armsFront) { arm(g, -1, [-84, sh], o.armL || 20, o.lenL || 96, A); arm(g, 1, [84, sh], o.armR || 20, o.lenR || 96, A); }
    });
  };
  hero.top = (o) => -34 - bodyH(o.melt || 0);

  const PAL = {
    red: ["#FF7A4D", "#E23A4E", "#8E1354"], magenta: ["#F0589C", "#B81E86", "#5D0F66"], teal: ["#7DF3E6", "#23AFC2", "#1C4A93"], violet: ["#B08CFF", "#6C41D6", "#2C1280"],
  }, LID = { red: "#C42E50", magenta: "#9C1C7C", teal: "#1F8FB0", violet: "#5732B8" };

  // ---- an oil barrel with a grudge. (x, y) is its centre, 250 x 310 ----
  const barrel = (g, o) => pose(g, o, () => {
    const p = PAL[o.hue], path = () => { g.beginPath(); g.moveTo(-104, -140); g.quadraticCurveTo(0, -172, 104, -140); g.bezierCurveTo(140, -60, 140, 60, 104, 140); g.quadraticCurveTo(0, 172, -104, 140); g.bezierCurveTo(-140, 60, -140, -60, -104, -140); };
    bodyFill(g, path, p, 150, o.lit);
    g.save(); path(); g.clip(); g.lineWidth = 15; for (const y of [-84, 104]) { g.strokeStyle = "rgba(255,246,220,.2)"; g.beginPath(); g.moveTo(-150, y); g.quadraticCurveTo(0, y + 26, 150, y); g.stroke(); g.strokeStyle = "rgba(38,4,58,.3)"; g.beginPath(); g.moveTo(-150, y + 14); g.quadraticCurveTo(0, y + 40, 150, y + 14); g.stroke(); } g.restore();
    g.fillStyle = lin(g, 0, -170, 0, -60, ["#3A1470", "#1E0A45"]);    // crude running over the rim
    oval(g, 0, -143, 102, 22); g.fill(); [[-92, 26, 74], [-58, 22, 38], [-8, 24, 26], [52, 22, 46], [76, 24, 88]].forEach(([x, w, l]) => { rr(g, x, -146, w, l, 12); g.fill(); });
    g.fillStyle = "rgba(176,140,255,.5)"; oval(g, -34, -148, 34, 6); g.fill();
    g.save(); g.rotate(-(o.level || 0)); g.translate(0, -10); face(g, { sep: 48, ew: 70, eh: 76, look: o.look, shut: o.shut, lid: o.lid === undefined ? 0.26 : o.lid, slant: o.slant === undefined ? 0.32 : o.slant, lidCol: LID[o.hue], brow: o.brow || { lift: -14, tilt: 0.36 }, browW: 17, mouth: o.mouth || { w: 0.95, open: 0.3, smile: -0.35, grit: 1 }, my: 78 }); g.restore();
  });

  // ---- a red candlestick: a down day. (x, y) is its centre ----
  const redCandle = (g, o) => pose(g, o, () => {
    g.strokeStyle = "#7A1650"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(0, -190); g.lineTo(0, 190); g.stroke();
    bodyFill(g, () => rr(g, -66, -128, 132, 256, 34), PAL.red, 130, o.lit);
    g.save(); g.translate(0, -26); face(g, { sep: 29, ew: 44, eh: 52, look: o.look || [0, 0.6], shut: o.shut, lid: 0.24, slant: 0.4, lidCol: LID.red, brow: { lift: -8, tilt: 0.42 }, browW: 12, mouth: { w: 0.9, open: 0.5, smile: -0.4 }, my: 56 }); g.restore();
  });

  // ---- the AI chip. (x, y) is its base ----
  const chip = (g, o) => pose(g, o, () => {
    const R = 165; for (const d of [-1, 1]) { const p = (o.walk || 0) + (d > 0 ? Math.PI : 0), fx = d * 70 + Math.sin(p) * 34 * (o.stride || 0), fy = -Math.max(0, Math.cos(p)) * 26 * (o.stride || 0); g.strokeStyle = "#8E7BD6"; g.lineWidth = 26; g.lineCap = "round"; g.beginPath(); g.moveTo(d * 70, -60); g.lineTo(fx, fy - 14); g.stroke(); g.fillStyle = "#4A2FA0"; oval(g, fx + 8, fy - 12, 36, 17); g.fill(); }
    g.translate(0, -48 - R);
    g.fillStyle = lin(g, 0, -R, 0, R, ["#D9CCFF", "#8E7BD6"]); for (let i = -2; i <= 2; i++) for (const d of [-1, 1]) { rr(g, d * (R + 14) - 22, i * 60 - 13, 44, 26, 9); g.fill(); rr(g, i * 60 - 13, -R - 32, 26, 44, 9); if (d > 0) g.fill(); }
    const path = () => rr(g, -R, -R, 2 * R, 2 * R, 48); bodyFill(g, path, PAL.teal, R, o.lit);
    g.strokeStyle = "rgba(255,246,220,.28)"; g.lineWidth = 7; rr(g, -R + 26, -R + 26, 2 * R - 52, 2 * R - 52, 30); g.stroke();
    g.fillStyle = "rgba(255,246,220,.5)"; oval(g, -R + 52, -R + 52, 10, 10); g.fill();
    face(g, { sep: 58, ew: 84, eh: 96, look: o.look, pupil: o.pupil, shut: o.shut, lid: o.lid, slant: o.slant, lidCol: LID.teal, brow: o.brow, browW: 19, mouth: o.mouth, my: 92 });
    if (o.crack) { g.save(); path(); g.clip(); g.strokeStyle = "#160A40"; g.lineJoin = "miter"; const cs = [[[40, -R], [14, -112], [62, -76], [10, -20], [54, 24]], [[R, 30], [104, 52], [120, 92], [60, 120], [70, R]], [[-R, -60], [-118, -44], [-104, 2], [-140, 40], [-96, 90]]];
      cs.forEach((c, i) => { const k = clamp(o.crack * 1.6 - i * 0.3); if (k <= 0) return; g.lineWidth = 13 * k; g.beginPath(); c.forEach(([x, y], j) => { if (j / (c.length - 1) <= k + 0.01) j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }); g.restore(); }
  });

  // ---- a cheering bull. (x, y) is its centre, radius 120 ----
  const bull = (g, o) => pose(g, o, () => {
    const p = PAL[o.hue]; for (const d of [-1, 1]) { g.strokeStyle = p[1]; g.lineWidth = 30; g.lineCap = "round"; g.beginPath(); g.moveTo(d * 96, 30); g.quadraticCurveTo(d * 160, 10, d * (150 + 8 * (o.wave || 0)), -78 - 26 * (o.wave || 0)); g.stroke(); g.fillStyle = p[0]; oval(g, d * (150 + 8 * (o.wave || 0)), -86 - 26 * (o.wave || 0), 24, 24); g.fill();
      g.fillStyle = lin(g, d * 60, -80, d * 130, -170, ["#E3C6E6", "#FFF6DC"]); g.beginPath(); g.moveTo(d * 50, -100); g.bezierCurveTo(d * 96, -112, d * 128, -120, d * 116, -182); g.bezierCurveTo(d * 164, -140, d * 144, -72, d * 86, -62); g.fill();
      g.fillStyle = p[1]; oval(g, d * 122, -44, 30, 17, d * 0.35); g.fill(); }
    bodyFill(g, () => oval(g, 0, 0, 124, 120), p, 124, o.lit);
    g.fillStyle = "rgba(255,226,214,.42)"; oval(g, 0, 56, 68, 42); g.fill(); g.fillStyle = "#4A1550"; for (const d of [-1, 1]) { oval(g, d * 24, 44, 8, 6); g.fill(); }
    g.save(); g.translate(0, -26); face(g, { sep: 42, ew: 58, eh: 66, look: o.look, shut: o.shut, lid: o.lid, slant: o.slant, lidCol: LID[o.hue], brow: o.brow, browW: 14, mouth: o.mouth, my: 92, happy: o.happy }); g.restore();
  });

  // ---- the rocket, nose to the right. (x, y) is its centre, about 560 long ----
  const rocket = (g, o) => pose(g, o, () => {
    const th = o.thrust || 0, ph = o.phase || 0;
    glow(g, -330, 0, 300 * th, 0.75 * th);
    [["#FF6A3C", 1, 74], ["#FFB02E", 0.7, 50], ["#FFF2AE", 0.42, 28]].forEach(([c, k, w], i) => { const L = (240 + 40 * Math.sin(ph * 2.1 + i)) * th * k; g.fillStyle = c; g.beginPath(); g.moveTo(-236, -w); g.quadraticCurveTo(-250 - L * 0.5, -w * 0.9, -250 - L, 10 * Math.sin(ph * 1.7)); g.quadraticCurveTo(-250 - L * 0.5, w * 0.9, -236, w); g.fill(); });
    g.fillStyle = lin(g, -260, 0, -90, 0, ["#5D0F66", "#D62F8E"]); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(-90, d * 70); g.quadraticCurveTo(-190, d * 170, -290, d * 160); g.quadraticCurveTo(-236, d * 100, -236, d * 40); g.fill(); }
    g.fillStyle = "#4A2FA0"; rr(g, -258, -62, 44, 124, 14); g.fill();
    const path = () => { g.beginPath(); g.moveTo(-226, -76); g.bezierCurveTo(-60, -122, 130, -104, 290, 0); g.bezierCurveTo(130, 104, -60, 122, -226, 76); g.quadraticCurveTo(-240, 0, -226, -76); };
    path(); g.fillStyle = lin(g, 0, -110, 0, 110, ["#EDE2FF", "#C3AEF2", "#6B46C9"]); g.fill();
    g.save(); path(); g.clip(); g.fillStyle = "rgba(60,20,130,.28)"; g.beginPath(); g.ellipse(0, -60, 360, 100, 0.04, 0, TAU); g.rect(400, -300, -800, 600); g.fill("evenodd"); g.fillStyle = lin(g, 150, 0, 290, 0, ["#F0589C", "#B81E86"]); g.beginPath(); g.moveTo(166, -160); g.quadraticCurveTo(196, 0, 166, 160); g.lineTo(330, 160); g.lineTo(330, -160); g.fill(); g.fillStyle = "#F0589C"; g.fillRect(-186, -160, 26, 320); g.restore();
    g.fillStyle = "#8E7BD6"; oval(g, 74, 6, 47, 47); g.fill(); g.fillStyle = lin(g, 40, -30, 110, 44, ["#2A1470", "#120A38"]); oval(g, 74, 6, 34, 34); g.fill(); g.fillStyle = "rgba(255,246,220,.6)"; oval(g, 62, -8, 8, 5, -0.6); g.fill();
  });

  // ---- a rate hike: (x, y) is the middle of its flat bottom ----
  const weight = (g, o) => pose(g, o, () => {
    g.strokeStyle = "#5732B8"; g.lineWidth = 30; g.beginPath(); g.arc(0, -306, 46, 0, TAU); g.stroke();
    const path = () => { g.beginPath(); g.moveTo(-150, -276); g.quadraticCurveTo(-140, -292, -120, -292); g.lineTo(120, -292); g.quadraticCurveTo(140, -292, 150, -276); g.lineTo(222, -26); g.quadraticCurveTo(226, 0, 200, 0); g.lineTo(-200, 0); g.quadraticCurveTo(-226, 0, -222, -26); g.closePath(); };
    g.save(); g.translate(0, 0); path(); g.fillStyle = lin(g, -160, -290, 180, 0, PAL.violet); g.fill(); g.save(); path(); g.clip(); g.fillStyle = "rgba(20,4,44,.3)"; g.beginPath(); g.moveTo(90, -300); g.lineTo(150, 10); g.lineTo(300, 10); g.lineTo(300, -300); g.fill(); g.restore();
    g.fillStyle = "#FFF6DC"; g.font = "800 84px Montserrat"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("+0.25%", 0, -126); g.restore();
  });
  const bell = (g, o) => { g.save(); g.translate(o.x, o.y); g.rotate(o.rot || 0); g.scale(o.s || 1, o.s || 1);
    g.fillStyle = "#5D0F66"; oval(g, -Math.sin(o.rot || 0) * 60, 214, 30, 30); g.fill();
    g.fillStyle = "#7A2A9A"; g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.fill();
    const path = () => { g.beginPath(); g.moveTo(-40, 18); g.bezierCurveTo(-112, 30, -92, 140, -148, 190); g.quadraticCurveTo(-150, 212, -128, 212); g.lineTo(128, 212); g.quadraticCurveTo(150, 212, 148, 190); g.bezierCurveTo(92, 140, 112, 30, 40, 18); g.quadraticCurveTo(0, 4, -40, 18); };
    g.translate(0, 0); path(); g.fillStyle = lin(g, -120, 0, 120, 210, ["#F58CC0", "#C43A9A", "#5D0F66"]); g.fill(); g.save(); path(); g.clip(); g.fillStyle = "rgba(38,4,58,.25)"; g.fillRect(30, 0, 200, 230); g.fillStyle = "rgba(255,226,190,.55)"; rr(g, -76, 50, 16, 96, 8); g.fill(); g.fillStyle = "rgba(60,8,80,.45)"; g.fillRect(-170, 168, 340, 12); g.restore(); g.restore(); };
  window.CAST = { hero, bodyH, barrel, redCandle, chip, bull, rocket, weight, bell, PAL };
})();
