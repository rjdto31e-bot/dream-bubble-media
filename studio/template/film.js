// THE FILM — 꿈방울 친구들 #1 반짝이의 양치 대작전. Pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { BEAT, ev, clock } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H;
  const KO = '"Noto Sans CJK KR", "Noto Sans CJK TC", sans-serif';
  const INK = '#2B2A4A';

  const hop = (t, amp) => amp * Math.sin(Math.PI * clock.phase(t));
  const beatStart = (t, t0) => t0 + Math.floor((t - t0) / BEAT) * BEAT;

  // ---------------- faces & characters ----------------
  function face(ctx, x, y, s, o = {}) {
    const ex = 26 * s, ey = -4 * s;
    ctx.save();
    ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 6 * s;
    for (const sx of [-1, 1]) {
      const cx = x + sx * ex, cy = y + ey;
      if (o.eyes === 'closed') { ctx.beginPath(); ctx.arc(cx, cy, 10 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
      else if (o.eyes === 'happy') { ctx.beginPath(); ctx.arc(cx, cy + 6 * s, 10 * s, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
      else {
        const r = o.eyes === 'wide' ? 13 : 11;
        ctx.beginPath(); ctx.ellipse(cx, cy, r * s, (r + 3) * s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(cx + 4 * s, cy - 5 * s, 4 * s, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = INK;
      }
    }
    // blush
    ctx.fillStyle = 'rgba(255,120,140,0.45)';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sx * 44 * s, y + 14 * s, 12 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = INK;
    // mouth
    const my = y + 20 * s;
    if (o.mouth === 'open' || o.mouth === 'yawn') {
      const r = o.mouth === 'yawn' ? 14 * s * (o.yawn || 1) : 11 * s;
      ctx.fillStyle = '#C2425A'; ctx.beginPath(); ctx.ellipse(x, my + 2 * s, r * 0.9, r, 0, 0, Math.PI * 2); ctx.fill();
    } else { ctx.beginPath(); ctx.arc(x, my - 6 * s, 10 * s, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
    ctx.restore();
  }

  function monguri(ctx, x, y, s, o = {}) {
    // fluffy cloud body (y = bottom)
    const puffs = [[0, -95, 95], [-80, -60, 65], [80, -60, 65], [-45, -140, 60], [50, -135, 58]];
    const sy = o.sy || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (2 - sy), s * sy);
    ctx.fillStyle = 'rgba(40,40,90,0.18)'; ctx.beginPath(); ctx.ellipse(0, 4, 130, 18, 0, 0, Math.PI * 2); ctx.fill();
    puffs.forEach(([px, py, r], i) => G.ellipse(ctx, px, py, r, r * 0.92, { fill: i < 3 ? '#F4F8FF' : '#FFFFFF', seed: 20 + i, lw: 4, stroke: '#7E9BD6' }));
    G.ellipse(ctx, 0, -92, 118, 70, { fill: '#FFFFFF', seed: 30, lw: 0, stroke: 'rgba(0,0,0,0)' });
    // nightcap
    G.poly(ctx, [[-60, -178], [55, -182], [95, -265]], { fill: '#5B8DEF', seed: 31, lw: 4, stroke: '#3A5FB0' });
    G.ellipse(ctx, 98, -268, 16, 16, { fill: '#FFF59D', seed: 32, lw: 3, stroke: '#C9A800' });
    ctx.restore();
    face(ctx, x, y - 95 * s * sy, s * 1.1, o);
  }

  function banjjagi(ctx, x, y, s, o = {}) {
    // star centre at (x, y). Toothbrush tail behind, pointing at angle o.tail (radians)
    const a = o.tail ?? 2.4, L = 170 * s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    G.rrect(ctx, 40 * s, -12 * s, L, 24 * s, 12 * s, { fill: '#4FC3F7', seed: 41, lw: 4, stroke: '#1E7FB0' });
    G.rrect(ctx, 40 * s + L - 46 * s, -40 * s, 46 * s, 30 * s, 8 * s, { fill: '#FFFFFF', seed: 42, lw: 3, stroke: '#9EC9E2' });
    ctx.strokeStyle = '#9EC9E2'; ctx.lineWidth = 3 * s;
    for (let i = 0; i < 5; i++) { const bx = 40 * s + L - 42 * s + i * 9 * s; ctx.beginPath(); ctx.moveTo(bx, -40 * s); ctx.lineTo(bx, -14 * s); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.sx || 1, o.sy || 1);
    G.star(ctx, 0, 0, 120 * s, { fill: '#FFD54F', seed: 43, lw: 5, rot: 0 });
    ctx.restore();
    face(ctx, x, y + 6 * s, s * 0.95, o);
  }

  function germ(ctx, x, y, r, col, t, seed, o = {}) {
    const n = 40, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = r * (1 + (i % 2 ? 0.16 : -0.02) + 0.05 * Math.sin(a * 3 + t * 7 + seed));
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.92]);
    }
    G.shape(ctx, pts, { fill: col, seed, lw: 4, stroke: '#33691E' });
    const s = r / 60;
    ctx.save(); ctx.fillStyle = '#FFF'; ctx.strokeStyle = INK; ctx.lineWidth = 4 * s;
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.arc(x + sx * 20 * s, y - 6 * s, 13 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + sx * 18 * s, y - 4 * s, 6 * s, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#FFF';
      ctx.beginPath(); ctx.moveTo(x + sx * 34 * s, y - 28 * s); ctx.lineTo(x + sx * 8 * s, y - 20 * s); ctx.stroke(); // angry brows
    }
    ctx.beginPath(); // grin with teeth
    ctx.moveTo(x - 18 * s, y + 18 * s); ctx.quadraticCurveTo(x, y + (o.scared ? 8 : 32) * s, x + 18 * s, y + 18 * s); ctx.stroke();
    ctx.restore();
  }

  function toothPts(cx, cy, w) {
    const h = w * 1.05, pts = [];
    const top = cy - h / 2;
    // crown: two bumps
    for (let i = 0; i <= 20; i++) { const u = i / 20; const x = cx - w / 2 + u * w; const bump = Math.abs(Math.sin(u * Math.PI * 2)) * 0.09 * w; pts.push([x, top + 0.12 * w - bump - Math.sin(u * Math.PI) * 0.04 * w]); }
    // right side down to right root
    pts.push([cx + w / 2, cy + 0.05 * h], [cx + w * 0.42, cy + 0.32 * h], [cx + w * 0.32, cy + 0.5 * h], [cx + w * 0.18, cy + 0.48 * h], [cx + w * 0.1, cy + 0.25 * h]);
    pts.push([cx, cy + 0.2 * h]);
    pts.push([cx - w * 0.1, cy + 0.25 * h], [cx - w * 0.18, cy + 0.48 * h], [cx - w * 0.32, cy + 0.5 * h], [cx - w * 0.42, cy + 0.32 * h], [cx - w / 2, cy + 0.05 * h]);
    return G.polyPts(pts.map((p) => p), 18);
  }

  // ---------------- backgrounds ----------------
  function sky(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1B1F4B'); g.addColorStop(0.6, '#3B3A7A'); g.addColorStop(1, '#6E5EA8');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) {
      const x = U.hash(i, 1) * W, y = U.hash(i, 2) * H * 0.62;
      const tw = 0.5 + 0.5 * Math.sin(t * (1.5 + U.hash(i, 3) * 2) + i);
      ctx.fillStyle = `rgba(255,245,210,${0.35 + 0.55 * tw})`;
      ctx.beginPath(); ctx.arc(x, y, 2 + U.hash(i, 4) * 3, 0, Math.PI * 2); ctx.fill();
    }
    // moon
    G.ellipse(ctx, 830, 640, 70, 70, { fill: '#FFF3C4', seed: 5, lw: 3, stroke: '#E6C96A' });
    G.ellipse(ctx, 860, 620, 62, 62, { fill: '#2C2D63', seed: 6, lw: 0, stroke: 'rgba(0,0,0,0)' });
    // cloud floor
    const floor = 1380;
    for (let i = 0; i < 9; i++) G.ellipse(ctx, -60 + i * 150, floor + (i % 2) * 30, 140, 90, { fill: i % 2 ? '#E9EEFF' : '#F6F8FF', seed: 60 + i, lw: 4, stroke: '#9FB0E0' });
    ctx.fillStyle = '#F6F8FF'; ctx.fillRect(0, floor + 40, W, H);
    // floating bubbles (꿈방울)
    for (let i = 0; i < 7; i++) {
      const x = 80 + U.hash(i, 9) * 920, y = 1300 - ((t * (40 + 20 * U.hash(i, 8)) + U.hash(i, 7) * 900) % 1000);
      ctx.save(); ctx.globalAlpha = 0.55; ctx.strokeStyle = '#BFE6FF'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 14 + 10 * U.hash(i, 6), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    return floor;
  }

  function bathroom(ctx, t, shine) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, shine ? '#FFF6D6' : '#CDEBFF'); g.addColorStop(1, shine ? '#FFD9EC' : '#A9D2F5');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3; // tiles
    for (let x = 0; x <= W; x += 135) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 135) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }

  // ---------------- scenes ----------------
  const TX = 540, TY = 880, TW = 560; // tooth

  function sceneSky(ctx, t) {
    const floor = sky(ctx, t);
    const outro = t >= ev.outro;
    if (!outro) {
      const yawnU = clamp((t - ev.yawn) / 1.2);
      const yawning = t >= ev.yawn && t < ev.yawn + 1.6;
      monguri(ctx, 300, floor + 10, 1.55, {
        eyes: yawning ? 'closed' : t >= ev.land && t < ev.land + 0.6 ? 'wide' : 'open',
        mouth: yawning ? 'yawn' : 'smile', yawn: 0.6 + Math.sin(yawnU * Math.PI) * 0.8,
        sy: 1 + 0.03 * Math.sin(t * 2.2),
      });
      if (t >= ev.land - 0.55) {
        let y = floor - 230, o = { eyes: 'open', tail: 2.5 };
        if (t < ev.land) { const u = (t - (ev.land - 0.55)) / 0.55; y = lerp(-250, floor - 230, ease.inQuad(u)); o.eyes = 'wide'; o.sy = 1.15; o.sx = 0.9; }
        else {
          const land = Math.exp(-(t - ev.land) * 9);
          const last = [...S.hopNotes].reverse().find((n) => n.t <= t);
          const hp = last ? Math.sin(Math.PI * clamp((t - last.t) / (BEAT))) * 90 : 0;
          y -= hp; o.sy = 1 - 0.2 * land; o.sx = 1 + 0.15 * land;
          o.eyes = t > S.lines[1].t ? 'wide' : 'happy'; o.mouth = t > S.lines[1].t ? 'open' : 'smile';
          o.rot = Math.sin(t * 6) * 0.06; o.tail = 2.5 + Math.sin(t * 5) * 0.25;
        }
        banjjagi(ctx, 770, y, 1.35, o);
      }
    } else {
      // sleeping together
      const br = Math.sin(t * 2.4);
      monguri(ctx, 320, floor + 10, 1.5, { eyes: 'closed', mouth: 'smile', sy: 1 + 0.03 * br });
      banjjagi(ctx, 760, floor - 170 + br * 6, 1.2, { eyes: 'closed', mouth: 'smile', tail: 2.6, rot: -0.15 });
      // Zzz rising
      for (let i = 0; i < 3; i++) {
        const u = ((t - ev.outro) * 0.5 + i / 3) % 1;
        G.text(ctx, 'z', 560 + u * 120 + i * 20, floor - 420 - u * 260, { size: 50 + i * 16, fam: KO, weight: 900, color: '#FFF3C4', alpha: Math.sin(u * Math.PI) });
      }
    }
  }

  function sceneTooth(ctx, t) {
    const shine = t >= ev.drop;
    bathroom(ctx, t, shine);
    if (shine) {
      ctx.save(); ctx.globalAlpha = 0.5 + 0.2 * pulse(t, beatStart(t, ev.drop), 6);
      G.rays(ctx, TX, TY, { n: 28, r0: 330, r1: 1500, color: '#FFE082', lw: 14, seed: 3, spin: (t - ev.drop) * 0.4 });
      ctx.restore();
    }
    // tooth (bounces on the drop)
    const bounce = shine ? 1 + 0.06 * pulse(t, beatStart(t, ev.drop), 7) : 1;
    const dull = t < ev.drop;
    ctx.save(); ctx.translate(TX, TY); ctx.scale(bounce, bounce); ctx.translate(-TX, -TY);
    G.shape(ctx, toothPts(TX, TY, TW), { fill: dull ? '#F1ECD8' : '#FFFFFF', seed: 70, lw: 6, stroke: '#9AA6C8' });
    if (dull) { // yellowish stains that clean away with the germs
      const cleaned = S.germs.filter((gm) => t >= gm.pop).length / S.germs.length;
      ctx.save(); ctx.globalAlpha = 0.35 * (1 - cleaned); ctx.fillStyle = '#E2CF8F';
      ctx.beginPath(); ctx.ellipse(TX, TY + 40, TW * 0.36, TW * 0.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    face(ctx, TX, TY - 40, 1.8, { eyes: shine ? 'happy' : t >= ev.brush ? 'closed' : 'wide', mouth: shine ? 'open' : 'smile' });
    ctx.restore();

    // germs
    S.germs.forEach((gm, i) => {
      const gx = TX + gm.dx * TW, gy = TY + gm.dy * TW, r = gm.r * TW;
      const appear = ease.outBack(clamp((t - ev.germs - i * 0.18) / 0.35), 3);
      if (t < gm.pop) {
        if (appear <= 0) return;
        const shake = t >= ev.brush ? Math.sin(t * 40 + i) * 4 : 0;
        germ(ctx, gx + shake, gy, r * appear, gm.col, t, 80 + i, { scared: t >= ev.brush });
      } else if (t < gm.pop + 0.5) { // pop burst
        const u = (t - gm.pop) / 0.5;
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2 + i;
          G.star(ctx, gx + Math.cos(a) * r * (0.5 + u * 1.8), gy + Math.sin(a) * r * (0.5 + u * 1.8), 16 * (1 - u), { fill: k % 2 ? '#FFFFFF' : '#C5E1A5', seed: 90 + k });
        }
        ctx.save(); ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10 * (1 - u);
        ctx.beginPath(); ctx.arc(gx, gy, r * (0.6 + u), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    });

    // 반짝이 brushing: slides one way per beat, its tail scrubs across the tooth
    if (t >= ev.germs) {
      let x = 820, y = 1360, o = { eyes: 'wide', mouth: 'open', tail: 2.6 };
      if (t >= ev.brush && t < ev.breath) {
        const st = [...S.strokes].reverse().find((s) => s.t <= t);
        const u = ease.outCubic(clamp((t - st.t) / (BEAT * 0.8)));
        const from = st.dir > 0 ? -1 : 1;
        const target = S.germs[Math.min(2, Math.floor((st.t - ev.brush) / (BEAT * 4)))];
        y = TY + target.dy * TW + 260;
        x = TX + target.dx * TW + 210 + lerp(from, -from, u) * 110;
        o = { eyes: 'focus' === 'x' ? 'open' : 'happy', mouth: 'open', tail: 3.75, rot: lerp(from, -from, u) * 0.12 };
      } else if (t >= ev.breath && t < ev.drop) {
        o = { eyes: 'wide', mouth: 'smile', tail: 2.6, sy: 0.85, sx: 1.12 };
      } else if (shine) {
        const j = t < ev.drop + 0.6 ? Math.sin(Math.PI * clamp((t - ev.drop) / 0.6)) * 220 : hop(t, 70);
        y -= j; o = { eyes: 'happy', mouth: 'open', tail: 2.4 + Math.sin(t * 10) * 0.4, rot: Math.sin(t * 6) * 0.15 };
      }
      banjjagi(ctx, x, y, 0.95, o);
    }

    if (shine) { // sparkles on the beat
      const sp = [[TX - 250, TY - 260], [TX + 260, TY - 200], [TX + 220, TY + 230], [TX - 270, TY + 120]];
      sp.forEach(([x, y], i) => {
        const p = pulse(t, beatStart(t, ev.drop) - (i % 2) * BEAT * 0, 5);
        G.star(ctx, x, y, 34 + 22 * p, { fill: '#FFF59D', seed: 110 + i, rot: t * 2 + i });
      });
    }
  }

  // ---------------- text ----------------
  function line(ctx, l, t) {
    if (t < l.t || t > l.end + 0.2) return;
    const u = clamp((t - l.t) / 0.3), out = clamp((t - l.end) / 0.2);
    const sc = (0.6 + 0.4 * ease.outBack(u, 2.4)) * (1 - 0.3 * out);
    const size = l.text.length > 24 ? 54 : 62;
    const tw = G.measure(ctx, l.text, size, KO, 900);
    const w = Math.min(880, tw + 90), h = size * 1.7;
    const cx = W / 2, cy = S.SAFE.y + 150;
    ctx.save(); ctx.globalAlpha *= clamp(u * 4) * (1 - out);
    ctx.translate(cx, cy); ctx.scale(sc, sc);
    G.rrect(ctx, -w / 2, -h / 2, w, h, 40, { fill: '#FFFFFF', seed: Math.round(l.t * 10), lw: 6, stroke: l.col });
    if (l.who) {
      const nw = G.measure(ctx, l.who, 36, KO, 900) + 40;
      G.rrect(ctx, -w / 2 + 24, -h / 2 - 30, nw, 54, 27, { fill: l.col, seed: 7, lw: 0, stroke: 'rgba(0,0,0,0)' });
      G.text(ctx, l.who, -w / 2 + 24 + nw / 2, -h / 2 + 10, { size: 36, fam: KO, weight: 900, color: '#FFFFFF', align: 'center', boil: 0 });
    }
    G.text(ctx, l.text, 0, size * 0.36, { size, fam: KO, weight: 900, color: INK, align: 'center', boil: 0.4 });
    ctx.restore();
  }

  function title(ctx, t) {
    const tt = S.title; if (t < tt.t) return;
    const u = ease.outBack(clamp((t - tt.t) / 0.5), 2);
    ctx.save(); ctx.fillStyle = `rgba(20,20,50,${0.45 * clamp((t - tt.t) / 0.4)})`; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, 760); ctx.scale(u, u);
    G.text(ctx, 'Dream Bubble', 0, -70, { size: 118, fam: KO, weight: 900, color: '#FFF3C4', align: 'center', stroke: '#5B4BB0', strokeW: 18, boil: 0.3 });
    G.text(ctx, 'Friends', 0, 60, { size: 118, fam: KO, weight: 900, color: '#FFF3C4', align: 'center', stroke: '#5B4BB0', strokeW: 18, boil: 0.3 });
    G.text(ctx, tt.sub, 0, 170, { size: 50, fam: KO, weight: 700, color: '#FFFFFF', align: 'center', boil: 0 });
    ctx.restore();
  }

  globalThis.DBF = { monguri, banjjagi, face, KO, germ, toothPts };
  Studio.film({
    draw(ctx, t) {
      const toothScene = t >= ev.germs && t < ev.outro;
      const shake = t >= ev.drop && t < ev.drop + 0.6 ? 14 * Math.exp(-(t - ev.drop) * 6) : 0;
      ctx.save(); ctx.translate(U.noise1(t * 30, 1) * shake, U.noise1(t * 30, 2) * shake);
      if (toothScene) sceneTooth(ctx, t); else sceneSky(ctx, t);
      if (t >= ev.drop && t < ev.outro) G.confetti(ctx, t, ev.drop, { n: 90, seed: 7, spawn: 2 });
      ctx.restore();
      if (t >= ev.breath && t < ev.drop) { ctx.fillStyle = 'rgba(10,8,30,0.35)'; ctx.fillRect(0, 0, W, H); }
      // flashes on the cuts and the drop
      for (const [c, k] of [[ev.germs, 0.6], [ev.drop, 0.85], [ev.outro, 0.5]]) {
        const f = t >= c ? k * Math.exp(-(t - c) * 12) : 0;
        if (f > 0.01) { ctx.fillStyle = `rgba(255,252,240,${f})`; ctx.fillRect(0, 0, W, H); }
      }
      for (const l of S.lines) line(ctx, l, t);
      title(ctx, t);
    },
    post: { paper: 0.25, vignette: 0.25, grain: 0.03 },
  });
})();
