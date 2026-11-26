// 꿈방울 친구들 — "반짝이의 양치 대작전" (sample short, 9:16)
// THE SCORE — single source of truth for music AND picture.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, placeBar, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const clock = makeClock({ bpm: 120, offset: 0.5 }); // 1 beat = 0.5s, 1 bar = 2s
  const { T, BEAT } = clock;
  const DURATION = T(14) + 1.0; // ~29.5s

  const ev = {
    yawn: T(0, 2),
    land: T(2),          // 반짝이 lands
    germs: T(4),         // cut to the tooth, germs appear
    brush: T(5),         // brushing starts
    pops: [T(6), T(7), T(8)], // one germ pops per bar, each bigger
    breath: T(8, 3),     // silence
    drop: T(9),          // 반짝반짝!
    outro: T(12),        // back to the sky, sleep
    end: T(14) + 1.0,
  };

  const S = {
    intro: [0, ev.land],
    hello: [ev.land, ev.germs],
    germs: [ev.germs, ev.brush],
    brush: [ev.brush, ev.breath],
    breath: [ev.breath, ev.drop],
    drop: [ev.drop, ev.outro],
    outro: [ev.outro, DURATION],
  };

  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' },
    G: { notes: ['D4', 'G4', 'B4'], bass: 'G1' },
    Am: { notes: ['E4', 'A4', 'C5'], bass: 'A1' },
    F: { notes: ['F4', 'A4', 'C5'], bass: 'F1' },
    Cmaj9: { notes: ['E4', 'G4', 'B4', 'D5'], bass: 'C2' },
  }, [
    [0, 0, 4, 'C'], [1, 0, 4, 'G'],
    [2, 0, 4, 'C'], [3, 0, 4, 'G'],
    [4, 0, 4, 'Am'],
    [5, 0, 4, 'C'], [6, 0, 4, 'F'], [7, 0, 4, 'G'], [8, 0, 3, 'C'],
    [9, 0, 4, 'C'], [10, 0, 4, 'F'], [11, 0, 2, 'G'], [11, 2, 2, 'C'],
    [12, 0, 4, 'Cmaj9'], [13, 0, 4, 'Cmaj9'], [14, 0, 4, 'Cmaj9'],
  ]);

  // lullaby hook (8th grid)
  const HOOK = {
    a: [['E5', 0, 2], ['G5', 2, 2], ['E5', 4, 2], ['C5', 6, 2]],
    b: [['D5', 0, 2], ['G5', 2, 2], ['D5', 4, 2], ['B4', 6, 2]],
    c: [['E5', 0, 1], ['E5', 1, 1], ['G5', 2, 2], ['A5', 4, 2], ['G5', 6, 2]],
    d: [['F5', 0, 2], ['E5', 2, 2], ['D5', 4, 2], ['C5', 6, 2]],
    end: [['C6', 0, 8]],
  };

  const musicbox = [
    ...placeBar(clock, HOOK.a, 0, 12), ...placeBar(clock, HOOK.b, 1, 12),
    ...placeBar(clock, HOOK.a, 12, 12), ...placeBar(clock, HOOK.d, 13, 12), { t: T(14), dur: 2, midi: m('C6') },
  ];
  const hopNotes = [...placeBar(clock, HOOK.a, 2), ...placeBar(clock, HOOK.b, 3)]; // each hop of 반짝이 = a note

  // brushing: a stroke on every beat (치카 치카), alternating direction, the pluck plays the stroke
  const STROKE_NOTES = ['C5', 'E5', 'G5', 'E5'];
  const strokes = [];
  for (let b = 5; b <= 8; b++) for (let k = 0; k < 4; k++) {
    const t = T(b, k);
    if (t >= ev.breath) continue;
    strokes.push({ t, dir: k % 2 ? -1 : 1, midi: m(STROKE_NOTES[k]) + (b - 5) * 2, i: strokes.length });
  }

  const brass = [...placeBar(clock, HOOK.c, 9), ...placeBar(clock, HOOK.d, 10), ...placeBar(clock, [['G5', 0, 4], ['C6', 4, 4]], 11)];

  // germs on the tooth: x,y relative to the tooth centre (units of tooth width), and when they pop
  const germs = [
    { dx: -0.26, dy: -0.05, r: 0.13, pop: ev.pops[0], col: '#8BC34A' },
    { dx: 0.24, dy: 0.10, r: 0.15, pop: ev.pops[1], col: '#7CB342' },
    { dx: -0.02, dy: 0.28, r: 0.19, pop: ev.pops[2], col: '#9CCC65' },
  ];

  const markers = {
    land: { t: ev.land, sync: 'av' },
    germs: { t: ev.germs, sync: 'av' },
    pop1: { t: ev.pops[0], sync: 'av' },
    pop2: { t: ev.pops[1], sync: 'av' },
    pop3: { t: ev.pops[2], sync: 'av' },
    breath: ev.breath,
    drop: { t: ev.drop, sync: 'av' },
    outro: ev.outro,
  };

  // Korean captions (speaker colour, text, timing)
  const lines = [
    { t: T(0, 1.5), end: T(1, 3.5), who: 'Puffy', col: '#5B8DEF', text: 'Yaaawn~ Time for bed!' },
    { t: T(2, 1), end: T(3, 3.5), who: 'Twinkle', col: '#E8A300', text: 'Wait! We didn\'t brush!' },
    { t: T(4, 0.5), end: T(4, 3.8), who: '', col: '#4E8A2E', text: 'Oh no! Cavity germs!' },
    { t: T(5, 0), end: T(8, 2.5), who: '', col: '#E8A300', text: 'Brush, brush, brush-a-brush!' },
    { t: T(9, 0.5), end: T(11, 3.5), who: '', col: '#E8A300', text: 'Sparkly clean!' },
    { t: T(12, 0.5), end: T(13, 1.5), who: 'Twinkle', col: '#E8A300', text: 'Now we can sleep. Night night~' },
  ];
  const title = { t: T(13, 2), text: 'Dream Bubble Friends', sub: 'Ep.1  Twinkle\'s Brushing Mission' };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, ev, markers, musicbox, hopNotes, strokes, brass, germs, lines, title };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
