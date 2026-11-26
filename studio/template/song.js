// THE SONG — renders every sound from the score into out/music.wav.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), brass = bus(), fx = bus();
const verb = bus(), dly = bus();

// ---------- drums: soft groove bars 2-8 (not in the breath), fuller on the drop 9-11 ----------
const K = I.kick(), CL = I.clap(), SH = [I.shaker(1, 15), I.shaker(1, 16)], HC = I.hat(false, 11), CR = I.crash(18);
const kicks = [];
clock.eachStep(2, 12, 16, (t, b, s) => {
  if (t >= ev.breath && t < ev.drop) return;
  if (b === 4) { if (s === 0) { drums.addMono(K, t, 0.8); kicks.push(t); } return; } // germ bar: sparse
  const drop = b >= 9;
  if (s % 8 === 0 || (drop && s === 10)) { drums.addMono(K, t, drop ? 0.9 : 0.7); kicks.push(t); }
  if (s % 8 === 4) { drums.addMono(CL, t, drop ? 0.55 : 0.4); verb.addMono(CL, t, 0.2); }
  if (s % 2 === 0) drums.addMono(drop ? HC : SH[(s / 2) % 2], t, drop ? 0.14 : 0.16, s % 4 ? 0.3 : -0.3);
});
drums.addMono(CR, ev.drop, 0.35, -0.2);

// ---------- bass ----------
clock.eachStep(2, 12, 8, (t, b, s) => {
  if (t >= ev.breath && t < ev.drop) return;
  const c = sc.chordAt(t);
  if (!c) return;
  const R = c.bass + 12;
  if (b === 4) { if (s === 0) bass.addMono(I.bass(R, 1.6), t, 0.5); return; }
  if (s === 0 || s === 3 || s === 4 || s === 6) bass.addMono(I.bass(s === 4 ? R + 7 : R, BEAT / 2 * 0.8), t, 0.5);
});

// ---------- pads ----------
for (const c of sc.chords) {
  if (c.t0 >= ev.breath && c.t0 < ev.drop) continue;
  const t1 = c.t1 > ev.breath && c.t0 < ev.breath ? ev.breath : c.t1;
  const opts = c.t0 >= ev.drop && c.t0 < ev.outro ? { cutoff: 2400, attack: 0.05 } : { cutoff: 1100, attack: 0.5, release: 1.4 };
  for (const n of c.notes) { const { L, R } = I.padNote(n, t1 - c.t0, opts); pad.addStereo(L, R, c.t0, 0.08); }
}

// ---------- keys ----------
for (const n of sc.musicbox) { const mb = I.musicBox(n.midi); keys.addMono(mb, n.t, 0.2); verb.addMono(mb, n.t, 0.2); dly.addMono(mb, n.t, 0.07); }
for (const n of sc.hopNotes) { const x = I.marimba(n.midi, { thock: 0.1 }); keys.addMono(x, n.t, 0.42); verb.addMono(x, n.t, 0.15); }
for (const s of sc.strokes) {
  const p = I.pluck(s.midi, { decay: 0.2 });
  keys.addMono(p, s.t, 0.5, s.dir * 0.35);
  fx.addMono(I.noiseSweep(0.18, s.dir > 0 ? 2500 : 5000, s.dir > 0 ? 5000 : 2500, { q: 2, pink: true }), s.t, 0.12, s.dir * 0.4); // the bristles: 치카
}

// ---------- brass hook on the drop ----------
for (const n of sc.brass) {
  const a = I.brassNote(n.midi, n.dur * 0.9);
  brass.addStereo(a.L, a.R, n.t, 0.26); verb.addStereo(a.L, a.R, n.t, 0.12); dly.addStereo(a.L, a.R, n.t, 0.05);
}

// ---------- fx tied to events ----------
fx.addMono(I.noiseSweep(0.9, 900, 300, { q: 1.2, pink: true }), ev.yawn, 0.12); // 하암~
fx.addMono(I.noiseSweep(0.5, 4000, 600, { q: 1, pink: true }), ev.land - 0.5, 0.2); // falling
fx.addMono(I.boing(), ev.land - 0.02, 0.4);
fx.addMono(I.thud(90, 0.08), ev.land, 0.5);
fx.addMono(I.bwomp(), ev.germs, 0.45);
fx.addMono(I.woodTick(1), ev.germs, 0.6);
ev.pops.forEach((t, i) => {
  fx.addMono(I.pop(1600 + i * 500, 28 + i), t, 0.7 + i * 0.1);
  fx.addMono(I.ting(m('E6') + i * 3), t, 0.25 + i * 0.08);
  fx.addMono(I.thud(140 - i * 20, 0.05), t, 0.4);
});
fx.addMono(I.ting(m('C7')), ev.drop, 0.4);
fx.addMono(I.ting(m('G7'), { seed: 3 }), ev.drop + BEAT, 0.25);
fx.addMono(I.subBoom(1.4), ev.drop, 0.35);
fx.addMono(I.noiseSweep(ev.breath - T(8), 300, 6000, { q: 0.9, shape: (x) => x * x, pink: true }), T(8), 0.25);

// ---------- mix ----------
MIX.sidechain([pad, bass], kicks.filter((t) => t >= ev.drop && t < ev.outro));
const stems = { drums, bass, pad, keys, brass, fx, verb: reverb(verb, { room: 0.8, damp: 0.35 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 3500) };
const GAIN = { drums: 0.4, bass: 0.65, pad: 2.4, keys: 0.9, brass: 1.8, fx: 0.8, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 22);
MIX.gate(mix, ev.breath, ev.drop);
MIX.fadeOut(mix, DURATION - 1.4, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS` : ''})`);
