window.drawThumb = function (W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;z-index:9`;
  document.body.appendChild(c);
  const ctx = c.getContext('2d'); const G = globalThis.G, U = globalThis.U;
  const { banjjagi, germ, toothPts, face, KO } = globalThis.DBF;
  if (G.setTime) G.setTime(0);
  const vert = H > W;
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFE57F'); g.addColorStop(1, '#FF9EC4');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const TX = vert ? W / 2 : W * 0.68, TY = vert ? H * 0.56 : H * 0.55, TW = vert ? 600 : 400;
  ctx.save(); ctx.globalAlpha = 0.55; G.rays(ctx, TX, TY, { n: 26, r0: TW * 0.6, r1: 2200, color: '#FFFFFF', lw: 16, seed: 3 }); ctx.restore();
  G.shape(ctx, toothPts(TX, TY, TW), { fill: '#FFFFFF', seed: 70, lw: 7, stroke: '#7E8BB8' });
  face(ctx, TX, TY - TW * 0.08, TW / 300, { eyes: 'wide', mouth: 'open' });
  [[-0.3, 0.05, 0.14, '#8BC34A'], [0.28, 0.12, 0.15, '#7CB342'], [0.02, 0.33, 0.17, '#9CCC65']].forEach(([dx, dy, r, col], i) => germ(ctx, TX + dx * TW, TY + dy * TW, r * TW, col, 1.3 + i, 80 + i, { scared: false }));
  banjjagi(ctx, TX + TW * 0.55, TY + TW * 0.45, TW / 420, { eyes: 'happy', mouth: 'open', tail: 3.6, rot: -0.1 });
  const st = (txt, x, y, size, col, align) => G.text(ctx, txt, x, y, { size, fam: KO, weight: 900, color: col, align, stroke: '#3B2C7A', strokeW: size * 0.2, boil: 0 });
  if (vert) {
    st('BRUSH', W / 2, 420, 190, '#FFFFFF', 'center'); st('TIME!', W / 2, 610, 190, '#FFF176', 'center');
  } else {
    st('BRUSH', 40, 250, 150, '#FFFFFF', 'left'); st('TIME!', 40, 400, 150, '#FFF176', 'left');
    G.rrect(ctx, 44, 450, 360, 70, 35, { fill: '#5B4BB0', seed: 5, lw: 0, stroke: 'rgba(0,0,0,0)' });
    G.text(ctx, 'Germs, go away!', 224, 497, { size: 40, fam: KO, weight: 900, color: '#FFFFFF', align: 'center', boil: 0 });
    G.text(ctx, 'Dream Bubble Friends', 44, 650, { size: 38, fam: KO, weight: 900, color: '#3B2C7A', boil: 0 });
  }
};
