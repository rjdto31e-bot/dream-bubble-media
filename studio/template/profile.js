// YouTube channel avatar: all five Dream Bubble Friends
(function () {
  const G = globalThis.G, U = globalThis.U;
  const INK = '#2B2A4A';
  const none = { lw: 0, stroke: 'rgba(0,0,0,0)' };

  function splashy(ctx, x, y, s, o = {}) { // water drop, y = bottom
    const r = 92 * s, cy = y - r, pts = [];
    for (let i = 0; i <= 40; i++) { const a = (-50 + (i / 40) * 280) * Math.PI / 180; pts.push([x + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    pts.push([x, y - 290 * s]);
    const P = pts;
    G.shape(ctx, G.polyPts(P, 16), { fill: '#7FD0FF', seed: 201, lw: 5, stroke: '#2F8FD0' });
    G.ellipse(ctx, x - 45 * s, y - 120 * s, 13 * s, 24 * s, { fill: 'rgba(255,255,255,0.8)', seed: 202, ...none });
    ctx.save(); ctx.strokeStyle = '#E3F6FF'; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.arc(x + 50 * s, y - 300 * s, 16 * s, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    globalThis.DBF.face(ctx, x, y - 80 * s, s * 0.95, o);
  }

  function tidy(ctx, x, y, s, o = {}) { // snail with a toy-box shell, y = bottom
    G.shape(ctx, G.rrPts(x - 120 * s, y - 70 * s, 250 * s, 70 * s, 35 * s), { fill: '#A8E6BE', seed: 211, lw: 5, stroke: '#4FAF73' });
    // eye stalks
    ctx.save(); ctx.strokeStyle = '#4FAF73'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
    for (const dx of [70, 105]) { ctx.beginPath(); ctx.moveTo(x + dx * s, y - 70 * s); ctx.lineTo(x + (dx + 10) * s, y - 125 * s); ctx.stroke(); }
    ctx.fillStyle = '#A8E6BE'; for (const dx of [80, 115]) { ctx.beginPath(); ctx.arc(x + dx * s, y - 128 * s, 11 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.restore();
    // toy box shell
    G.rrect(ctx, x - 110 * s, y - 210 * s, 160 * s, 150 * s, 18 * s, { fill: '#FFB74D', seed: 212, lw: 5, stroke: '#C77800' });
    G.rrect(ctx, x - 120 * s, y - 225 * s, 180 * s, 34 * s, 12 * s, { fill: '#FF8A65', seed: 213, lw: 5, stroke: '#C4502C' });
    G.rrect(ctx, x - 92 * s, y - 262 * s, 40 * s, 40 * s, 6 * s, { fill: '#81D4FA', seed: 214, lw: 4, stroke: '#3C8DBC' }); // a block peeking out
    G.ellipse(ctx, x + 10 * s, y - 248 * s, 22 * s, 22 * s, { fill: '#F48FB1', seed: 215, lw: 4, stroke: '#C2185B' }); // a ball
    G.star(ctx, x - 30 * s, y - 135 * s, 26 * s, { fill: '#FFF59D', seed: 216, lw: 3 });
    globalThis.DBF.face(ctx, x + 70 * s, y - 36 * s, s * 0.72, o);
  }

  function snuggle(ctx, x, y, s, o = {}) { // crescent moon wrapped in a blanket, y = bottom
    const R = 115 * s, cx = x, cy = y - 140 * s;
    const off = document.createElement('canvas'); off.width = off.height = Math.ceil(R * 2 + 40);
    const oc = off.getContext('2d'); const c0 = off.width / 2;
    oc.fillStyle = '#7E6BC4'; oc.beginPath(); oc.arc(c0, c0, R + 5, 0, Math.PI * 2); oc.fill();
    oc.fillStyle = '#CDBBF7'; oc.beginPath(); oc.arc(c0, c0, R, 0, Math.PI * 2); oc.fill();
    oc.globalCompositeOperation = 'destination-out';
    oc.beginPath(); oc.arc(c0 + R * 0.62, c0 - R * 0.35, R * 0.78, 0, Math.PI * 2); oc.fill();
    ctx.drawImage(off, cx - c0, cy - c0);
    globalThis.DBF.face(ctx, cx - R * 0.45, cy - R * 0.05, s * 0.62, o);
    // blanket
    G.shape(ctx, G.polyPts([[x - 120 * s, y - 55 * s], [x + 60 * s, y - 75 * s], [x + 95 * s, y], [x - 110 * s, y]], 18), { fill: '#F8BBD0', seed: 221, lw: 5, stroke: '#D9709A' });
    ctx.fillStyle = '#FFFFFF';
    [[-70, -35], [-10, -45], [45, -45], [-45, -12], [20, -15], [70, -18]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, 8 * s, 0, Math.PI * 2); ctx.fill(); });
  }

  window.drawProfile = function () {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1080;
    c.style.cssText = 'position:fixed;left:0;top:0;width:1080px;height:1080px;z-index:9';
    document.body.appendChild(c);
    const ctx = c.getContext('2d'); const { monguri, banjjagi } = globalThis.DBF;
    if (G.setTime) G.setTime(0);
    const g = ctx.createRadialGradient(540, 420, 80, 540, 540, 760);
    g.addColorStop(0, '#5A55B8'); g.addColorStop(0.6, '#2E2C72'); g.addColorStop(1, '#1B1F4B');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1080);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,245,210,${0.4 + 0.5 * U.hash(i, 5)})`; ctx.beginPath(); ctx.arc(150 + U.hash(i, 1) * 780, 100 + U.hash(i, 2) * 400, 2 + U.hash(i, 3) * 4, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = 'rgba(191,230,255,0.7)'; ctx.lineWidth = 5;
    [[200, 360, 30], [880, 360, 24], [300, 210, 16], [770, 190, 14]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); });
    for (let i = 0; i < 8; i++) G.ellipse(ctx, 40 + i * 150, 870 + (i % 2) * 24, 150, 95, { fill: i % 2 ? '#E9EEFF' : '#F6F8FF', seed: 60 + i, lw: 4, stroke: '#9FB0E0' });
    ctx.fillStyle = '#F6F8FF'; ctx.fillRect(0, 920, 1080, 200);
    // back row
    snuggle(ctx, 290, 680, 1.0, { eyes: 'happy', mouth: 'smile' });
    splashy(ctx, 790, 680, 1.0, { eyes: 'open', mouth: 'open' });
    banjjagi(ctx, 545, 400, 1.15, { eyes: 'happy', mouth: 'open', tail: -0.55, rot: 0.06 });
    // front row
    monguri(ctx, 410, 900, 1.35, { eyes: 'open', mouth: 'smile' });
    tidy(ctx, 720, 900, 1.05, { eyes: 'open', mouth: 'smile' });
  };
})();
