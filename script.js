(() => {
const C = LOVE_LETTER_CONFIG, $ = id => document.getElementById(id);
const cv = $('c'), x = cv.getContext('2d'), TAU = Math.PI * 2;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lowPower = (navigator.hardwareConcurrency || 4) <= 4;
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const lerp = (a, b, t) => a + (b - a) * t;
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const trace = (g, pts) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); };

/* Envelope, drawn once in a 620x400 space */
function textured(pts, base, seed, folds) {
  const [c, g] = layer(620, 400), r = rng(seed);
  trace(g, pts); g.clip(); g.fillStyle = '#24221f'; g.fillRect(0, 0, 620, 400);
  for (let y = 0; y < 400; y += 4.6) for (let px = 0; px < 620; px += 3.8) {
    const l = base + (r() - .5) * 85 + Math.sin(px * .05 + y * .02) * 8 - y * .04;
    g.fillStyle = `rgb(${l},${l - 4},${l - 13})`;
    g.fillRect(px + r(), y + r(), 1 + r() * 1.7, 1.4 + r() * 2.4);
  }
  for (const [a, b] of folds) {
    for (const [off, col, w] of [[3, 'rgba(0,0,0,.6)', 6], [0, 'rgba(235,228,210,.6)', 1.5]]) {
      g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1] + off); g.lineTo(b[0], b[1] + off); g.stroke();
    }
  }
  return c;
}
const back = textured([[0,0],[620,0],[620,400],[0,400]], 65, 1, []);
const front = textured([[0,0],[310,215],[620,0],[620,400],[0,400]], 138, 2,
  [[[0,0],[310,215]], [[620,0],[310,215]], [[0,400],[255,184]], [[620,400],[365,184]]]);
const flap = textured([[0,0],[620,0],[310,240]], 158, 3, [[[0,0],[310,240]], [[620,0],[310,240]]]);
const inner = textured([[0,0],[620,0],[310,240]], 90, 4, []);

/* Wax seal, 160x160 */
const [seal, sg] = layer(160, 160);
(() => {
  const r = rng(9), pts = [];
  for (let i = 0; i < 90; i++) {
    const t = i / 90 * TAU, n = 1 + Math.sin(t * 3 + 1) * .025 + (r() - .5) * .025;
    pts.push([80 + 16 * Math.sin(t) ** 3 * 4.2 * n, 74 - (13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) * 4.3 * n]);
  }
  sg.shadowColor = '#000'; sg.shadowBlur = 10; sg.shadowOffsetY = 6;
  const gr = sg.createRadialGradient(58, 48, 4, 80, 80, 88);
  gr.addColorStop(0, '#d0425c'); gr.addColorStop(.35, C.accentColor); gr.addColorStop(1, '#350611');
  trace(sg, pts); sg.fillStyle = gr; sg.fill(); sg.shadowColor = 'transparent'; sg.clip();
  for (let i = 0; i < 2200; i++) { sg.fillStyle = r() > .5 ? 'rgba(255,150,160,.2)' : 'rgba(20,0,4,.35)'; sg.fillRect(r() * 160, r() * 160, 1.6, 1.6); }
  trace(sg, pts); sg.lineWidth = 7; sg.strokeStyle = 'rgba(35,0,8,.45)'; sg.stroke();
})();
const crack = [[84,0],[76,45],[88,68],[73,90],[84,112],[78,160]];

/* Rose: built from petal geometry, then sampled into particles. 400x600 space */
const bez = (g, a) => { g.beginPath(); g.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 6) g.bezierCurveTo(...a.slice(i, i + 6)); g.closePath(); };
function petal(g, a, light, dark) {
  g.save(); g.translate(200, 170);
  const ys = a.filter((v, i) => i % 2), gr = g.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys) * .9);
  gr.addColorStop(0, light); gr.addColorStop(1, dark);
  bez(g, a); g.fillStyle = gr; g.fill(); g.strokeStyle = '#e0465f'; g.lineWidth = 3; g.stroke(); g.restore();
}
const parts = [], rr = rng(21);
function sample(delay, draw) {
  const [c, g] = layer(400, 600); draw(g);
  const d = g.getImageData(0, 0, 400, 600).data, step = lowPower ? 4 : 3;
  for (let y = 0; y < 600; y += step) for (let px = 0; px < 400; px += step) {
    const i = (y * 400 + px) * 4;
    if (d[i + 3] < 128) continue;
    const k = .8 + rr() * .4;
    parts.push({ x: px + rr() - .5, y: y + rr() - .5, col: `rgb(${d[i]*k|0},${d[i+1]*k|0},${d[i+2]*k|0})`,
      d: delay(px, y) + rr() * .3, sx: rr(), sy: rr(), ph: rr() * TAU, s: step * (.65 + rr() * .3) });
  }
}
sample((px, y) => .5 + (590 - y) / 360 * 1.7, g => {
  g.strokeStyle = '#356b3c'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(204, 590); g.bezierCurveTo(214, 470, 188, 360, 200, 255); g.stroke();
  g.fillStyle = '#4b7c45';
  for (const [y, s] of [[520,1],[455,-1],[360,1],[310,-1]]) trace(g, [[202, y],[202 + s * 13, y - 8],[202, y - 9]]), g.fill();
});
sample((px) => 2.1 + Math.abs(px - 200) / 110, g => {
  const leaf = (px, py, ang, len) => {
    g.save(); g.translate(px, py); g.rotate(ang);
    const up = [], dn = [];
    for (let i = 0; i <= 16; i++) { const u = i / 16, w = Math.sin(u * Math.PI) ** .8 * len * .31 * (i % 2 ? 1 : .9); up.push([u * len, -w]); dn.unshift([u * len, w]); }
    trace(g, up.concat(dn)); const gr = g.createLinearGradient(0, -len * .3, 0, len * .3);
    gr.addColorStop(0, '#5d9452'); gr.addColorStop(1, '#173a23'); g.fillStyle = gr; g.fill();
    g.strokeStyle = '#8ab576'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(len * .9, 0); g.stroke(); g.restore();
  };
  g.strokeStyle = '#356b3c'; g.lineWidth = 4;
  for (const [a, b, c, d] of [[200,412,135,385],[197,470,265,450]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  leaf(140, 387, 3.3, 85); leaf(160, 395, -1.9, 57); leaf(165, 397, 1.9, 52);
  leaf(260, 452, .1, 82); leaf(240, 456, -1.2, 57); leaf(240, 457, 1.4, 50);
});
sample((px, y) => 3.3 + rr() * .4, g => {
  petal(g, [-60,20,-95,-70,-40,-115,5,-108,55,-118,100,-65,62,20,30,40,-30,40,-60,20], '#8e1232', '#2c040f');
  petal(g, [-20,70,-110,55,-135,-10,-108,-55,-70,-62,-40,-20,-20,70], '#a3173a', '#3a0614');
  petal(g, [20,70,110,55,138,-5,112,-52,72,-64,40,-20,20,70], '#96143a', '#330512');
});
sample((px, y) => 4.2 + Math.hypot(px - 200, y - 140) / 120, g => {
  petal(g, [-66,0,-72,-75,-5,-95,20,-84,68,-80,82,-35,62,10,20,35,-30,35,-66,0], '#b51c42', '#3d0513');
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const R = 52 - i * 7, a = i * 2.3;
    g.beginPath(); g.ellipse(200 + Math.sin(a) * 4, 133 + i, R, R * .62, Math.sin(a) * .2, a, a + 4.6);
    g.fillStyle = i % 2 ? '#4a0718' : '#7c0f2c'; g.fill();
    g.strokeStyle = '#d93456'; g.lineWidth = 4; g.stroke();
  }
  petal(g, [-92,-25,-60,-40,-10,20,30,45,30,75,0,94,-10,92,-70,85,-100,30,-92,-25], '#c02247', '#43061a');
  petal(g, [95,-32,65,-42,30,10,-25,48,-30,80,0,94,12,92,70,85,105,25,95,-32], '#ad1a3f', '#39050f');
  petal(g, [-70,35,-30,55,30,58,72,30,65,80,30,100,0,100,-35,100,-65,75,-70,35], '#a5163a', '#2e040e');
  g.fillStyle = '#2f5c34';
  for (const [a, b] of [[152,292],[180,312],[224,310],[250,286]]) trace(g, [[188,258],[212,258],[a,b]]), g.fill();
});
let roseCache = null;

/* Particles used to assemble the envelope */
const bits = [];
(() => {
  const [c, g] = layer(620, 400); g.drawImage(front, 0, 0); g.globalCompositeOperation = 'destination-over'; g.drawImage(flap, 0, 0); g.drawImage(back, 0, 0);
  const d = g.getImageData(0, 0, 620, 400).data, r = rng(5), st = lowPower ? 11 : 8;
  for (let y = 2; y < 400; y += st) for (let px = 2; px < 620; px += st) { const i = (y * 620 + px) * 4; bits.push({ x: px, y, col: `rgb(${d[i]},${d[i+1]},${d[i+2]})`, sx: r(), sy: r(), d: r() * .4 }); }
})();
const [grain, gg] = layer(128, 128);
(() => { const r = rng(7); for (let i = 0; i < 1300; i++) { gg.fillStyle = r() > .5 ? 'rgba(255,255,255,.08)' : 'rgba(90,65,35,.12)'; gg.fillRect(r() * 128, r() * 128, 1, 1); } })();
const pr = rng(33), drift = Array.from({ length: 16 }, () => ({ x: pr(), y: pr(), s: 3 + pr() * 6, v: .008 + pr() * .018, p: pr() * TAU }));
const specks = Array.from({ length: 50 }, () => [pr(), pr(), pr()]);

/* Layout and text */
let W, H, env, paper, small, text;
const rtl = C.direction === 'rtl' || (C.direction !== 'ltr' && /[\u0590-\u08FF]/.test(C.letter.join('')));
const full = [...C.letter, '', C.signature].join('\n');
const graphemes = s => window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(s), v => v.segment) : Array.from(s);
function layout() {
  W = innerWidth; H = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, lowPower ? 1.5 : 2);
  cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const ew = Math.min(W * (W < 700 ? .85 : .5), H * .8), eh = ew / 1.55;
  env = { x: (W - ew) / 2, y: H * .47 - eh / 2, w: ew, h: eh };
  const pw = Math.min(W * .9, 500), ph = Math.min(H - 100, 620);
  paper = { x: (W - pw) / 2, y: Math.max(12, (H - 70 - ph) / 2), w: pw, h: ph };
  for (let size = 21; size >= 8; size -= .5) {
    x.font = `${size}px Georgia, "Times New Roman", serif`;
    const lines = [], max = pw - 56;
    for (const raw of full.split('\n')) {
      let line = '';
      for (const word of raw.split(' ')) {
        const t = line ? line + ' ' + word : word;
        if (line && x.measureText(t).width > max) { lines.push(line); line = word; } else line = t;
      }
      lines.push(line);
    }
    text = { size, lines: lines.map(graphemes), lh: size * 1.55 };
    if (lines.length * text.lh <= ph - 56) break;
  }
  let t = 0;
  text.times = text.lines.map(l => { const a = l.map(ch => t += /[.!?؟…]/.test(ch) ? .4 : /[,،;:]/.test(ch) ? .22 : .055); t += .3; return a; });
  text.end = reduce ? 0 : t;
  const hit = $('hit'); Object.assign(hit.style, { left: env.x + 'px', top: env.y + 'px', width: ew + 'px', height: eh + 'px' });
  $('hint').style.top = env.y + eh + 26 + 'px';
}

/* State */
let state, time, last = 0;
function go(s) { state = s; time = 0; }
function reset() {
  go('ASSEMBLING');
  for (const id of ['next', 'replay', 'hit']) $(id).hidden = true;
  $('caption').className = $('hint').className = ''; $('sr').textContent = '';
}
$('hit').setAttribute('aria-label', `${C.openingPrompt} (${C.recipient})`);
$('hint').textContent = C.openingPrompt; $('next').textContent = C.continueLabel;
$('replay').textContent = C.replayLabel; $('caption').textContent = C.roseCaption;
$('hit').onclick = () => { if (state !== 'SEALED') return; $('hit').hidden = true; $('hint').className = ''; go('OPENING'); };
$('next').onclick = () => { if (state !== 'LETTER') return; $('next').hidden = true; $('sr').textContent = ''; go('DISSOLVING'); };
$('replay').onclick = reset;

/* Drawing */
function drawPaper(p, typed) {
  x.fillStyle = C.paperColor; x.fillRect(p.x, p.y, p.w, p.h);
  x.fillStyle = x.createPattern(grain, 'repeat'); x.fillRect(p.x, p.y, p.w, p.h);
  x.strokeStyle = 'rgba(75,55,40,.45)'; x.lineWidth = 1;
  for (const m of [9, 13]) x.strokeRect(p.x + m, p.y + m, p.w - m * 2, p.h - m * 2);
  if (typed === null) return;
  x.font = `${text.size}px Georgia, "Times New Roman", serif`; x.fillStyle = '#2b201c';
  x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = rtl ? 'right' : 'left'; x.textBaseline = 'top';
  const lx = rtl ? p.x + p.w - 28 : p.x + 28, top = p.y + Math.max(28, (p.h - text.lines.length * text.lh) / 2);
  let cur = [lx, top];
  text.lines.forEach((l, i) => {
    const n = l.filter((c, j) => typed >= text.times[i][j]).length;
    if (!n) return;
    const s = l.slice(0, n).join(''), y = top + i * text.lh; x.fillText(s, lx, y);
    cur = [lx + (rtl ? -1 : 1) * (x.measureText(s).width + 3), y];
  });
  if (typed < text.end && typed % 1 < .6) x.fillRect(cur[0], cur[1], 1.5, text.size);
}
function drawEnvelope(open, rise, alpha, drop, sealT) {
  const { w, h } = env, ex = env.x, ey = env.y + drop;
  x.save(); x.globalAlpha = alpha; x.drawImage(back, ex, ey, w, h);
  const a = ease(open) * Math.PI, cs = Math.cos(a), fh = h * .6;
  const drawFlap = () => {
    const img = cs > 0 ? flap : inner, n = 30;
    for (let i = 0; i < n; i++) {
      const u = i / n, wide = w * (1 + Math.sin(a) * .1 * u);
      x.drawImage(img, 0, u * 240, 620, 240 / n, ex - (wide - w) / 2, ey + u * fh * cs, wide, fh * cs / n + (cs < 0 ? -.6 : .6));
    }
  };
  if (cs <= 0) drawFlap();
  if (rise > 0) {
    x.save(); x.beginPath(); x.rect(0, 0, W, ey + h - 2); x.clip();
    drawPaper({ x: ex + w * .06, y: ey + h * .08 - rise * h * .65, w: w * .88, h: h * .88 }, null); x.restore();
  }
  x.drawImage(front, ex, ey, w, h);
  if (cs > 0) drawFlap();
  if (sealT < 1.4) {
    const pulse = reduce || sealT > 0 ? 1 + Math.sin(clamp(sealT / .35) * Math.PI) * .08 : 1 + Math.sin(time * 2) * .018;
    const s = w * .24 * pulse, sx = env.x + w / 2 - s / 2, sy = ey + h * .56 - s / 2, k = s / 160, split = ease((sealT - .35) / .9);
    for (const side of [-1, 1]) {
      x.save(); x.globalAlpha = alpha * (1 - split); x.translate(sx + side * split * s * .22, sy + split * s * .08); x.scale(k, k);
      trace(x, [[side < 0 ? 0 : 160, 0], ...crack, [side < 0 ? 0 : 160, 160]]); x.clip(); x.drawImage(seal, 0, 0); x.restore();
    }
    if (split > 0) {
      const r = rng(77); x.fillStyle = C.accentColor; x.globalAlpha = 1 - split;
      for (let i = 0; i < 220; i++) x.fillRect(sx + s * (.15 + r() * .7) + (r() - .5) * split * s, sy + s * (.2 + r() * .6) + (r() - .2) * split * s * .7, 2, 2);
    }
  }
  x.restore();
}
function drawRose(t) {
  const k = Math.min(W * .95 / 340, (H - 130) / 560), ox = W / 2 - 200 * k, oy = (H - 130 - 600 * k) / 2 + 10;
  const p = paper;
  if (t > 8 && roseCache && roseCache.key === W + 'x' + H) { x.drawImage(roseCache.c, 0, 0, W, H); return; }
  const paint = g => {
    for (const q of parts) {
      const m = ease((t - q.d) / 1.8), px = p.x + q.sx * p.w, py = p.y + q.sy * p.h;
      const loose = Math.sin(m * Math.PI) * 18 + (1 - m) * ease(t) * 12;
      g.globalAlpha = lerp(Math.max(.2, 1 - t * .25), 1, m);
      g.fillStyle = m > .45 ? q.col : C.paperColor;
      g.fillRect(lerp(px, ox + q.x * k, m) + Math.sin(q.ph + t) * loose, lerp(py, oy + q.y * k, m) + Math.cos(q.ph + t * .8) * loose, q.s * k, q.s * k);
    }
    g.globalAlpha = 1;
  };
  if (t > 8) {
    const [c, g] = layer(cv.width, cv.height); g.scale(cv.width / W, cv.height / H); paint(g);
    roseCache = { c, key: W + 'x' + H }; x.drawImage(c, 0, 0, W, H);
  } else paint(x);
}
function frame(now) {
  const dt = Math.min((now - last) / 1000 || 0, .05); last = now; time += dt;
  x.globalAlpha = 1; x.fillStyle = C.backgroundColor; x.fillRect(0, 0, W, H);
  x.fillStyle = '#8b857a';
  for (const [a, b, c] of specks) { x.globalAlpha = .12 + c * .3; x.fillRect(a * W, b * H, 1 + c, 1 + c); }
  const bloom = state === 'ROSE' || state === 'ROSE_GROWING';
  x.fillStyle = C.accentColor;
  drift.forEach((d, i) => {
    if (!bloom && i > 5) return;
    const t = reduce ? 0 : now / 1000, px = d.x * W + Math.sin(t * .5 + d.p) * 18, py = ((d.y + t * d.v) % 1) * H;
    x.globalAlpha = bloom ? .55 : .25; x.beginPath(); x.ellipse(px, py, d.s, d.s * .6, d.p + t * .4, 0, TAU); x.fill();
  });
  x.globalAlpha = 1;
  const speed = reduce ? 6 : 1, t = time * speed;
  if (state === 'ASSEMBLING') {
    const k = env.w / 620;
    for (const b of bits) {
      const m = ease((t - b.d) / 1.1); x.globalAlpha = m; x.fillStyle = b.col;
      x.fillRect(lerp(b.sx * W, env.x + b.x * k, m), lerp(b.sy * H, env.y + b.y * k, m), 9 * k * m + 1, 9 * k * m + 1);
    }
    if (t > 1.3) drawEnvelope(0, 0, ease((t - 1.3) / .4), 0, 0);
    if (t >= 1.7) { go('SEALED'); $('hit').hidden = false; }
  } else if (state === 'SEALED') {
    drawEnvelope(0, 0, 1, 0, 0); if (t > .8) $('hint').className = 'on';
  } else if (state === 'OPENING') {
    const settle = ease((t - 3.1) / 1.2), rise = ease((t - 2) / 1.1);
    if (settle < 1) drawEnvelope((t - .8) / 1.2, rise, 1 - settle, settle * H * .45, t);
    if (settle > 0) {
      const from = { x: env.x + env.w * .06, y: env.y - env.h * .57, w: env.w * .88, h: env.h * .88 }, p = {};
      for (const key in from) p[key] = lerp(from[key], paper[key], settle);
      x.globalAlpha = clamp(settle * 4); drawPaper(p, null); x.globalAlpha = 1;
    }
    if (t >= 4.3) { go('LETTER'); $('sr').textContent = full; }
  } else if (state === 'LETTER') {
    drawPaper(paper, reduce ? text.end : time);
    if (time >= text.end && $('next').hidden) $('next').hidden = false;
  } else {
    if (state === 'DISSOLVING') {
      if (t < 1.2) { x.globalAlpha = 1 - ease(t / 1.2); drawPaper(paper, text.end + 1); x.globalAlpha = 1; }
      drawRose(t);
      if (t > 1.5) { state = 'ROSE_GROWING'; }
    } else drawRose(t);
    if (state === 'ROSE_GROWING' && t > 7.8) { state = 'ROSE'; $('caption').className = 'on'; $('replay').hidden = false; }
  }
  requestAnimationFrame(frame);
}
addEventListener('resize', () => { layout(); roseCache = null; });
document.addEventListener('visibilitychange', () => { last = 0; });
layout(); reset(); requestAnimationFrame(frame);
})();
