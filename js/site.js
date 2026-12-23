'use strict';
{
  const $ = id => document.getElementById(id);

  // Links to the previous site used #/about, #/resume and so on.
  const old = {about: 'about', resume: 'experience', portfolio: 'games', contact: 'contact'};
  const hash = location.hash.match(/^#\/(\w+)/);
  if (hash && old[hash[1]]) location.replace('#' + old[hash[1]]);

  $('copy').addEventListener('click', async e => {
    const b = e.currentTarget;
    try {
      await navigator.clipboard.writeText('anshuljainofficial@gmail.com');
      b.textContent = 'Copied';
    } catch {
      b.textContent = 'Select the address above';
    }
    setTimeout(() => { b.textContent = 'Copy email'; }, 2000);
  });

  /* Netcode demo.
     The local simulation runs at 60 ticks a second and every tick is recorded.
     The server sees a tick half a ping later, and broadcasts 20 snapshots a second.
     A snapshot arrives another half ping later, or is lost. */
  const HZ = 60, SNAP = 3, KEEP = 600, BUFFER = 6;
  const W = 16, H = 8.6, GROUND = 7.4;
  const PLATFORMS = [[1.2, 5.2, 3.6], [6.4, 4.7, 3.2], [11.2, 5.2, 3.6]]; // x, y, width
  const COINS = [[3, 4.4], [8, 6.7], [8, 3.9], [14.4, 6.7], [13, 4.4], [1.2, 6.7]];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const me = {x: 4, y: GROUND, vx: 0, vy: 0, ground: true, face: 1, coin: 0};
  const hist = [], lost = [];
  let tick = 0, lastInput = -1e9, wantJump = false;
  const held = {left: false, right: false};
  const net = {ping: 240, loss: 10, predict: true, smooth: true};

  const autopilot = () => {
    const [cx, cy] = COINS[me.coin], dx = cx - me.x;
    const above = cy < me.y - 1.2;
    if (above && Math.abs(dx) < 0.6 && me.ground) wantJump = true;
    return Math.abs(dx) > 0.2 ? Math.sign(dx) * 0.8 : 0;
  };

  const step = () => {
    let dir = held.right - held.left;
    if (!reduced && tick - lastInput > 4 * HZ) dir = autopilot();
    me.vx += (dir * 0.115 - me.vx) * 0.2;
    if (dir) me.face = Math.sign(dir);
    if (wantJump && me.ground) { me.vy = -0.27; me.ground = false; }
    wantJump = false;
    me.vy += 0.0125;
    const before = me.y;
    me.x = Math.min(W - 0.5, Math.max(0.5, me.x + me.vx));
    me.y += me.vy;
    me.ground = false;
    for (const [px, py, pw] of [[0, GROUND, W], ...PLATFORMS]) {
      if (me.vy >= 0 && before <= py + 1e-6 && me.y >= py && me.x > px - 0.25 && me.x < px + pw + 0.25) {
        me.y = py; me.vy = 0; me.ground = true;
      }
    }
    const [cx, cy] = COINS[me.coin];
    if (Math.hypot(cx - me.x, cy - (me.y - 0.5)) < 0.75) me.coin = (me.coin + 1) % COINS.length;
    hist[tick % KEEP] = {...me};
    lost[tick % KEEP] = Math.random() * 100 < net.loss;
    tick++;
  };

  const at = t => hist[Math.max(0, tick - KEEP + 1, Math.min(tick - 1, t)) % KEEP];
  const half = () => Math.round(net.ping / 2000 * HZ);
  const onServer = () => at(tick - 1 - half());

  // What a client draws when it only knows the snapshots that reached it.
  const received = () => {
    const now = tick - 1 - 2 * half();
    const find = (t, dir, end) => {
      for (t = (dir < 0 ? Math.floor : Math.ceil)(t / SNAP) * SNAP; dir < 0 ? t > end : t <= end; t += dir * SNAP)
        if (t >= 0 && !lost[t % KEEP]) return t;
      return null;
    };
    const floor = Math.max(0, tick - KEEP + 10);
    if (!net.smooth) return at(find(now, -1, floor) ?? floor);
    const t = now - BUFFER, a = find(t, -1, floor) ?? floor, b = find(t + 0.01, 1, now);
    const A = at(a);
    if (b === null || b <= a) return A;
    const B = at(b), k = (t - a) / (b - a);
    return {...A, x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k};
  };

  const css = getComputedStyle(document.documentElement);
  const C = Object.fromEntries(['yellow', 'pink', 'cyan', 'ink'].map(n => [n, css.getPropertyValue('--' + n).trim()]));

  const scene = c => {
    c.fillStyle = C.cyan; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffe98f'; c.beginPath(); c.arc(12.9, 2, 1.05, 0, 7); c.fill();
    c.fillStyle = '#c4f0fd';
    for (const [x, y, s] of [[2.6, 1.7, 1], [8.7, 2.3, .75]]) {
      c.beginPath(); c.arc(x, y, .55 * s, 0, 7); c.arc(x + .8 * s, y - .25 * s, .75 * s, 0, 7); c.arc(x + 1.7 * s, y, .55 * s, 0, 7);
      c.rect(x, y, 1.7 * s, .55 * s); c.fill();
    }
    c.fillStyle = '#7fdcf7'; hill(c, 6.9, [[0, 5.6], [3, 4.3], [6, 5.9], [9.5, 4], [13, 5.7], [16, 4.8]]);
    c.fillStyle = '#189fce'; hill(c, 7.4, [[0, 6.9], [2.5, 6.1], [6, 6.9], [10.5, 5.9], [14, 6.8], [16, 6.3]]);
    c.fillStyle = C.pink; c.fillRect(0, GROUND, W, H);
    c.fillStyle = '#ff8dbb'; c.fillRect(0, GROUND, W, .16);
    c.fillStyle = '#d92a72';
    for (let x = .5; x < W; x += 1.6) c.fillRect(x, GROUND + .5, .8, .22);
    for (const [x, y, w] of PLATFORMS) {
      c.fillStyle = '#d99700'; round(c, x, y, w, .55, .16);
      c.fillStyle = C.yellow; round(c, x, y, w, .34, .16);
    }
  };
  const hill = (c, base, pts) => {
    c.beginPath(); c.moveTo(0, H); c.lineTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], m = (ax + bx) / 2;
      c.bezierCurveTo(m, ay, m, by, bx, by);
    }
    c.lineTo(W, H); c.fill();
  };
  const round = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };

  const coin = (c, i) => {
    const [x, y] = COINS[i], s = reduced ? 1 : Math.abs(Math.cos(tick / 16)) * .8 + .2;
    c.fillStyle = C.ink; c.beginPath(); c.ellipse(x, y, .36 * s + .06, .42, 0, 0, 7); c.fill();
    c.fillStyle = C.yellow; c.beginPath(); c.ellipse(x, y, .3 * s, .35, 0, 0, 7); c.fill();
  };

  const hero = (c, p) => {
    const run = p.ground && Math.abs(p.vx) > .02 ? Math.sin(p.x * 5) * .16 : 0;
    c.save(); c.translate(p.x, p.y);
    c.fillStyle = C.ink;
    round(c, -.32 + run, -.24, .26, .24, .08); round(c, .06 - run, -.24, .26, .24, .08);
    c.scale(p.face, 1);
    round(c, -.5, -1.22, 1, 1.06, .3);
    c.fillStyle = '#fff'; round(c, -.42, -1.14, .84, .9, .24);
    c.fillStyle = C.pink; c.beginPath(); c.roundRect(-.42, -1.14, .84, .32, [.24, .24, 0, 0]); c.fill();
    c.fillStyle = C.ink; round(c, .1, -.88, .52, .13, .06);
    round(c, .02, -.68, .12, .22, .06); round(c, .24, -.68, .12, .22, .06);
    c.restore();
  };

  const ghost = (c, p) => {
    c.save(); c.translate(p.x, p.y); c.strokeStyle = C.ink; c.lineWidth = .08; c.setLineDash([.2, .14]);
    c.beginPath(); c.roundRect(-.5, -1.22, 1, 1.22, .3); c.stroke();
    c.restore();
    c.fillStyle = C.ink; c.font = '700 .5px Figtree, sans-serif'; c.textAlign = 'center';
    c.fillText('server', Math.min(W - 1, Math.max(1, p.x)), p.y - 1.42);
  };

  const canvases = [$('mine'), $('theirs')];
  const fit = () => canvases.forEach(v => {
    const d = Math.min(devicePixelRatio || 1, 2);
    v.width = Math.round(v.clientWidth * d); v.height = Math.round(v.clientHeight * d);
  });
  const draw = () => {
    const mine = net.predict ? at(tick - 1) : received(), theirs = received();
    canvases.forEach((v, i) => {
      const c = v.getContext('2d'), p = i ? theirs : mine;
      c.setTransform(v.width / W, 0, 0, v.height / H, 0, 0);
      scene(c); coin(c, p.coin);
      if (!i && net.predict) {
        const s = onServer();
        if (Math.hypot(s.x - p.x, s.y - p.y) > .7) ghost(c, s);
      }
      hero(c, p);
    });
  };

  const notes = () => {
    const late = net.ping + (net.smooth ? 100 : 0);
    $('pingOut').textContent = net.ping + ' ms';
    $('lossOut').textContent = net.loss + '%';
    $('mineNote').textContent = net.predict ? 'responds at once' : `responds about ${late} ms late`;
    $('theirsNote').textContent = `sees you about ${late} ms late` + (net.smooth ? ', smoothly' : ', in jumps');
  };
  const read = () => {
    net.ping = +$('ping').value; net.loss = +$('loss').value;
    net.predict = $('predict').checked; net.smooth = $('smooth').checked;
    notes(); wake();
  };
  for (const id of ['ping', 'loss', 'predict', 'smooth']) $(id).addEventListener('input', read);

  const press = (key, down) => {
    lastInput = tick;
    if (key === 'jump') { if (down) wantJump = true; } else held[key] = down;
    $(key).classList.toggle('on', down);
    wake();
  };
  for (const key of ['left', 'jump', 'right']) {
    const b = $(key);
    b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); press(key, true); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => press(key, false));
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) press(key, true); } });
    b.addEventListener('keyup', () => press(key, false));
    b.addEventListener('blur', () => press(key, false));
  }
  const KEYS = {ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump'};
  const stage = $('stage');
  // Arrow keys work straight away while the demo is on screen, unless a control has focus.
  // Up and Space scroll the page, so those need the demo to be focused first.
  const mineKey = e => {
    const k = KEYS[e.code], a = document.activeElement;
    if (!k || e.ctrlKey || e.metaKey || e.altKey) return null;
    if (a === stage) return k;
    return visible && a === document.body && k !== 'jump' ? k : null;
  };
  addEventListener('keydown', e => {
    const k = mineKey(e);
    if (!k) return;
    e.preventDefault();
    if (document.activeElement !== stage) stage.focus({preventScroll: true});
    if (!e.repeat) press(k, true);
  });
  addEventListener('keyup', e => { const k = KEYS[e.code]; if (k && $(k).classList.contains('on')) press(k, false); });
  addEventListener('blur', () => { for (const k of ['left', 'right', 'jump']) press(k, false); });

  let visible = true, frame = 0, last = 0, debt = 0;
  const loop = now => {
    frame = 0;
    debt = Math.min(debt + (last ? now - last : 0), 100); last = now;
    while (debt >= 1000 / HZ) { step(); debt -= 1000 / HZ; }
    draw();
    // With reduced motion the scene only runs shortly after input.
    if (visible && !(reduced && tick - lastInput > 3 * HZ)) frame = requestAnimationFrame(loop);
  };
  const wake = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(loop); } };

  for (let i = 0; i < 200; i++) step();
  if (reduced) lastInput = tick - 4 * HZ;
  const sizes = new ResizeObserver(() => { fit(); draw(); });
  sizes.observe(stage);
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
  seen.observe(stage);
  fit(); read();
}
