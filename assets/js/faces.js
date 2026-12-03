/* Cartoon heads in a flat, hand-drawn style: thick ink outline, side-glancing
   eyes with heavy lids, small lips, assorted hair and accessories.
   Every head is generated from a seed, so an organization always gets the same crowd. */
(function (global) {
  const INK = '#3a2620';

  function rng(seed) {
    let a = typeof seed === 'number' ? seed : hash(String(seed));
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

  const SKINS = [
    { base: '#e8b6d6', shade: '#d398c0' }, // lilac pink
    { base: '#f3caa9', shade: '#e2ad88' }, // peach
    { base: '#d99d6e', shade: '#c0814f' }, // tan
    { base: '#a8693f', shade: '#8c532f' }, // brown
    { base: '#6e4532', shade: '#583425' }, // deep brown
    { base: '#f0d2c0', shade: '#dcb4a0' }  // light
  ];
  const HAIRS = [
    { base: '#c8622b', hi: '#e8935a' }, // ginger
    { base: '#f2bf3d', hi: '#fbe08a' }, // blonde
    { base: '#3b302c', hi: '#6d625c' }, // near-black
    { base: '#7c4a2c', hi: '#a46e47' }, // brown
    { base: '#5d5a58', hi: '#a9a6a2' }, // grey
    { base: '#e9a8cc', hi: '#f8d3e6' }, // pink
    { base: '#efe4cf', hi: '#ffffff' }  // platinum
  ];
  const ACCENTS = ['#3d6fb6', '#e9a8cc', '#f2bf3d', '#7aa363', '#c8622b'];

  function head(seed, opts = {}) {
    const r = rng(seed);
    const skin = opts.skin || pick(r, SKINS);
    const hair = opts.hair || pick(r, HAIRS);
    const look = r() < 0.5 ? -1 : 1;          // which way the eyes glance
    const style = opts.style || pick(r, ['bun', 'curly', 'short', 'buzz', 'pigtails', 'ponytail', 'bob', 'cap', 'waves', 'puffs']);
    const acc = opts.acc || pick(r, ['none', 'none', 'hoop', 'hoop', 'glasses', 'headphones', 'stud']);
    const mouth = pick(r, ['lips', 'lips', 'smirk', 'open', 'flat']);
    const accent = pick(r, ACCENTS);
    const w = 74 + Math.floor(r() * 10), h = 82 + Math.floor(r() * 10);
    const cx = 60, cy = 68;
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;

    // head: soft rounded-square with a fuller jaw
    const headPath = `M${x0 + 8} ${y0 + 14} C${x0 + 14} ${y0 - 2} ${x1 - 14} ${y0 - 2} ${x1 - 8} ${y0 + 14}
      C${x1 + 2} ${y0 + 30} ${x1 + 1} ${y1 - 18} ${x1 - 12} ${y1 - 4} C${x1 - 22} ${y1 + 4} ${x0 + 22} ${y1 + 4} ${x0 + 12} ${y1 - 4}
      C${x0 - 1} ${y1 - 18} ${x0 - 2} ${y0 + 30} ${x0 + 8} ${y0 + 14} Z`;

    const parts = [];
    const S = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;

    // back hair (behind head)
    if (style === 'pigtails') {
      parts.push(S(`M${x0 + 4} ${y0 + 20} c-20 -2 -26 16 -18 26 c-8 8 -2 20 10 16 c2 -12 8 -28 8 -42 z`, hair.base));
      parts.push(S(`M${x1 - 4} ${y0 + 20} c20 -2 26 16 18 26 c8 8 2 20 -10 16 c-2 -12 -8 -28 -8 -42 z`, hair.base));
    }
    if (style === 'ponytail') {
      const px = look > 0 ? x0 + 6 : x1 - 6, d = look > 0 ? -1 : 1;
      parts.push(S(`M${px} ${y0 + 10} c${d * 26} -2 ${d * 30} 30 ${d * 20} 58 c${-d * 8} -14 ${-d * 10} -36 ${-d * 20} -50 z`, hair.base));
    }
    if (style === 'bob') {
      parts.push(S(`M${x0 - 5} ${y0 + 10} C${x0 - 12} ${cy + 18} ${x0 - 4} ${y1 - 6} ${x0 + 10} ${y1 - 10} L${x1 - 10} ${y1 - 10} C${x1 + 4} ${y1 - 6} ${x1 + 12} ${cy + 18} ${x1 + 5} ${y0 + 10} Z`, hair.base));
    }

    // ears and earrings
    const earY = cy + 6;
    parts.push(S(`M${x0 + 2} ${earY - 8} c-12 -2 -14 16 -2 18`, skin.base));
    parts.push(S(`M${x1 - 2} ${earY - 8} c12 -2 14 16 2 18`, skin.base));
    if (acc === 'hoop') {
      const ex = look > 0 ? x1 + 4 : x0 - 4;
      parts.push(`<circle cx="${ex}" cy="${earY + 16}" r="6.5" fill="none" stroke="#6fa8c9" stroke-width="2.4"/>`);
    } else if (acc === 'stud') {
      const ex = look > 0 ? x1 + 3 : x0 - 3;
      parts.push(`<circle cx="${ex}" cy="${earY + 12}" r="4.2" fill="${accent}" stroke="${INK}" stroke-width="2"/>`);
    }

    // face
    parts.push(S(headPath, skin.base));
    // jaw shadow on the side away from the glance
    const sx = look > 0 ? x0 + 10 : x1 - 10;
    parts.push(`<path d="M${sx} ${cy + 6} q${look * -2} 20 ${look * 16} 28" fill="none" stroke="${skin.shade}" stroke-width="7" stroke-linecap="round" opacity="0.6"/>`);

    // eyes: whites + pupils pushed toward the glance + heavy upper lid
    const eyeY = cy + 4, gap = 13.5, ecx = cx + look * 6;
    [ecx - gap, ecx + gap].forEach((ex) => {
      parts.push(`<ellipse cx="${ex}" cy="${eyeY}" rx="9.4" ry="7" fill="#fff" stroke="${INK}" stroke-width="2.4"/>`);
      parts.push(`<circle cx="${ex + look * 5}" cy="${eyeY + 1}" r="4.4" fill="${INK}"/>`);
      parts.push(`<path d="M${ex - 11} ${eyeY - 1} Q${ex} ${eyeY - 9} ${ex + 11} ${eyeY - 1}" fill="${skin.base}" stroke="${INK}" stroke-width="2.6"/>`);
    });
    // brows
    parts.push(`<path d="M${ecx - gap - 9} ${eyeY - 14} q9 -5 17 -1 M${ecx + gap - 8} ${eyeY - 15} q9 -4 17 1" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`);
    // nose
    parts.push(`<path d="M${cx + look * 10} ${eyeY + 8} q${look * 6} 6 ${look * -1} 10" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`);
    // mouth
    const my = cy + 25, mx = cx + look * 8;
    if (mouth === 'lips') parts.push(S(`M${mx - 9} ${my} q4 -5 9 -2 q5 -3 9 2 q-9 8 -18 0 z`, '#c77a8f'));
    else if (mouth === 'smirk') parts.push(`<path d="M${mx - 9} ${my} q9 6 18 -3" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`);
    else if (mouth === 'open') parts.push(S(`M${mx - 9} ${my - 2} q9 2 18 0 q-2 10 -9 10 q-7 0 -9 -10 z`, '#3a2620'));
    else parts.push(`<path d="M${mx - 7} ${my} h14" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`);

    // glasses
    if (acc === 'glasses') {
      parts.push(`<g fill="rgba(255,255,255,0.18)" stroke="${INK}" stroke-width="1.6"><circle cx="${ecx - gap}" cy="${eyeY}" r="12.5"/><circle cx="${ecx + gap}" cy="${eyeY}" r="12.5"/><path d="M${ecx - gap + 12.5} ${eyeY} h${2 * gap - 25}" fill="none"/></g>`);
    }

    // front hair: a voluminous cap with a parted fringe, then style details on top
    const v = 22 + Math.floor(r() * 12), part = look * (6 + Math.floor(r() * 10));
    const cap = (low = 40, vol = v) => `M${x0 - 4} ${y0 + low} C${x0 - 10} ${y0 - vol} ${x1 + 10} ${y0 - vol} ${x1 + 4} ${y0 + low}
      C${x1 - 2} ${y0 + 26} ${cx + part + 16} ${y0 + 32} ${cx + part} ${y0 + 15} C${cx + part - 14} ${y0 + 32} ${x0 + 2} ${y0 + 26} ${x0 - 4} ${y0 + low} Z`;
    const shine = (x, y, len = 16) => `<path d="M${x} ${y} q${len / 2} -${len / 3} ${len} 0" fill="none" stroke="${hair.hi}" stroke-width="3" stroke-linecap="round"/>`;
    if (style === 'bun') {
      parts.push(S(`M${cx - 16} ${y0 - 4} c-6 -24 38 -24 32 0 c-8 6 -24 6 -32 0 z`, hair.base));
      parts.push(S(cap(34, 14), hair.base));
      parts.push(shine(cx - 8, y0 - 16, 14), shine(x0 + 10, y0 + 6, 18));
    } else if (style === 'curly') {
      let d = `M${x0 - 4} ${y0 + 34}`;
      const n = 8, rx = w / 2 + 8, ry = h / 2 - 4;
      for (let i = 1; i <= n; i++) {
        const a = Math.PI * (1 + i / n);
        d += ` A10 10 0 0 1 ${(cx + rx * Math.cos(a)).toFixed(1)} ${(cy - 10 + ry * Math.sin(a) * 1.05).toFixed(1)}`;
      }
      d += ` C${x1 - 6} ${y0 + 22} ${x0 + 6} ${y0 + 22} ${x0 - 4} ${y0 + 34} Z`;
      parts.push(S(d, hair.base));
    } else if (style === 'short' || style === 'waves') {
      parts.push(S(cap(36), hair.base));
      if (style === 'waves') parts.push(`<path d="M${x0 + 6} ${y0 + 4} q7 -8 14 0 t14 0 t14 0" fill="none" stroke="${hair.hi}" stroke-width="3" stroke-linecap="round"/>`);
      else parts.push(shine(x0 + 12, y0 + 2));
    } else if (style === 'buzz') {
      parts.push(S(cap(26, 8), hair.base));
      parts.push(`<path d="M${cx - 20} ${y0 + 2} q8 -8 16 0 q6 -10 16 -2 q-4 10 -16 8 q-8 6 -16 -6 z" fill="${hair.hi}" opacity="0.9"/>`);
    } else if (style === 'pigtails' || style === 'bob') {
      parts.push(S(cap(42), hair.base));
      parts.push(shine(x0 + 10, y0 + 2, 20));
    } else if (style === 'ponytail') {
      parts.push(S(cap(32, 14), hair.base));
      parts.push(`<path d="M${x0 + 2} ${y0 + 16} Q${cx} ${y0 - 8} ${x1 - 2} ${y0 + 16}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${x0 + 2} ${y0 + 16} Q${cx} ${y0 - 8} ${x1 - 2} ${y0 + 16}" fill="none" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/>`);
    } else if (style === 'cap') {
      parts.push(S(`M${x0 - 4} ${y0 + 34} q-4 10 4 16 l4 -16 z M${x1 + 4} ${y0 + 34} q4 10 -4 16 l-4 -16 z`, hair.base));
      parts.push(S(`M${x0 - 3} ${y0 + 24} C${x0} ${y0 - 14} ${x1} ${y0 - 14} ${x1 + 3} ${y0 + 24} Z`, accent));
      const bx = look > 0 ? x1 : x0;
      parts.push(S(`M${cx + look * 4} ${y0 + 22} L${bx + look * 12} ${y0 + 24} q${look * 6} -8 ${-look * 4} -12 L${cx} ${y0 + 12} Z`, accent));
    } else if (style === 'puffs') {
      [[x0 + 12, y0 - 4], [cx, y0 - 12], [x1 - 12, y0 - 4]].forEach(([px, py]) => parts.push(`<circle cx="${px}" cy="${py}" r="11" fill="${hair.base}" stroke="${INK}" stroke-width="2.6"/>`));
      parts.push(S(cap(30, 10), hair.base));
    }

    if (acc === 'headphones') {
      parts.push(`<path d="M${x0 - 2} ${cy} C${x0 - 2} ${y0 - 16} ${x1 + 2} ${y0 - 16} ${x1 + 2} ${cy}" fill="none" stroke="${INK}" stroke-width="7"/>`);
      parts.push(`<rect x="${x0 - 10}" y="${cy - 10}" width="14" height="24" rx="6" fill="#4a4a4a" stroke="${INK}" stroke-width="2.4"/><rect x="${x1 - 4}" y="${cy - 10}" width="14" height="24" rx="6" fill="#4a4a4a" stroke="${INK}" stroke-width="2.4"/>`);
    }

    const label = opts.label ? ` aria-label="${opts.label}" role="img"` : ' aria-hidden="true"';
    return `<svg viewBox="0 0 120 120" class="face"${label} xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
  }

  // A doodled four-point star like the ones scattered round the heads
  function star(size = 40, color = '#e9e4c9') {
    return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" class="doodle" aria-hidden="true"><path d="M20 3 L23 16 L37 19 L24 23 L21 37 L17 24 L3 22 L16 17 Z" fill="none" stroke="${color}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
  }

  function crowd(seed, n) {
    const out = [];
    for (let i = 0; i < n; i++) out.push(head(`${seed}-${i}`));
    return out;
  }

  global.Faces = { head, crowd, star, rng, hash };
})(window);
