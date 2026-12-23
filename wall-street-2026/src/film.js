// film.js : the one timing table. 2025 frames at 60 a second = 18 bars of music = 33.75 seconds.
(function () {
  const { W, H, wipeR, rng } = K, S = SCENES, stage = document.getElementById("stage");
  const FILM = (window.FILM = { fps: 60, frames: 2025, bpm: 128,
    scenes: [[S.sceneBell, 0, 225], [S.sceneOil, 225, 563], [S.sceneClimb, 563, 900], [S.scenePeak, 900, 1125], [S.sceneDrop, 1125, 1575], [S.sceneNight, 1575, 2025]],
    wipes: [{ covers: 225, colour: "#FFC23D", x: 1140, y: 740 }, { covers: 900, colour: "#FF5D6C", x: 960, y: 540 }, { covers: 1575, colour: "#5CE6C8", x: 960, y: 700 }] });
  let grain;
  FILM.build = async () => {
    await document.fonts.load("800 80px Montserrat"); await document.fonts.load("600 30px Montserrat"); WORLD.build(); S.buildBell();
    grain = document.createElement("canvas"); grain.width = W; grain.height = H; const g = grain.getContext("2d"), d = g.createImageData(W, H), R = rng(2026);
    for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (R() + R() - 1) * 120; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0);
  };
  FILM.draw = (f) => {
    const g = stage.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.textAlign = "left";
    const i = FILM.scenes.findIndex(([, a, b]) => f >= a && f < b), w = FILM.wipes.find((q) => f >= q.covers - 20 && f < q.covers + 12), solo = (draw, ff) => { g.save(); draw(g, ff); g.restore(); };
    if (!w) solo(FILM.scenes[i][0], f);
    else { // a flat disc grows from him; 8 frames later a hole opens in it and shows what comes next
      const n = f - (w.covers - 20), r = wipeR(n + 1), hole = wipeR(n - 7), j = FILM.scenes.findIndex(([, a]) => a === w.covers);
      if (f < w.covers) solo(FILM.scenes[j - 1][0], f); g.fillStyle = w.colour; g.beginPath(); g.arc(w.x, w.y, f < w.covers ? r : 3000, 0, 7); g.fill();
      if (hole > 0) { g.save(); g.beginPath(); g.arc(w.x, w.y, hole, 0, 7); g.clip(); FILM.scenes[j][0](g, f); g.restore(); }
    }
    g.save(); g.globalCompositeOperation = "soft-light"; g.globalAlpha = 0.15; g.drawImage(grain, 0, 0); g.restore();
  };
})();
