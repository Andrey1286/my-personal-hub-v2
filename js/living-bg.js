(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = document.createElement('canvas');
  canvas.id = 'living-bg';
  var st = document.createElement('style');
  st.textContent = '#living-bg{position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:-1;pointer-events:none}';
  (document.head || document.documentElement).appendChild(st);
  (document.body || document.documentElement).appendChild(canvas);
  var ctx = canvas.getContext('2d');
  if (!ctx) return;
  var S = 0.13, W = 0, H = 0, T = 0, lastR = 0, lastM = 0;
  var focusX = 0.5, focusY = 0.5, tx = 0.5, ty = 0.5, heat = 0.3;
  var cells = [];
  var PAL_L = ['158,200,238', '127,178,232', '180,166,238', '127,212,200', '242,196,155'];
  var PAL_D = ['47,95,158', '58,95,160', '90,74,168', '47,143,134', '176,122,74'];
  var LINK_L = '99,120,220', LINK_D = '99,179,237';
  var GLOW_L = '49,130,206', GLOW_D = '99,179,237';

  function isDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function dark() { return isDark(); }

  function size() {
    var w = Math.max(1, Math.round(window.innerWidth * S));
    var h = Math.max(1, Math.round(window.innerHeight * S));
    if (w === W && h === H) return;
    W = w; H = h;
    canvas.width = W; canvas.height = H;
    ctx = canvas.getContext('2d');
    if (!cells.length) makeCells();
  }
  function makeCells() {
    cells = [];
    var n = W < 150 ? 7 : (W < 260 ? 9 : 11);
    for (var i = 0; i < n; i++) {
      cells.push({
        bx: Math.random(), by: Math.random(),
        bx0: 0, by0: 0,
        ax: 0.04 + Math.random() * 0.07, ay: 0.04 + Math.random() * 0.07,
        f1: 0.06 + Math.random() * 0.09, f2: 0.05 + Math.random() * 0.08,
        p1: Math.random() * 6.283, p2: Math.random() * 6.283,
        r: 0.2 + Math.random() * 0.16,
        c: i % 5,
        fp: 0.22 + Math.random() * 0.3, ph: Math.random() * 6.283
      });
      cells[i].bx0 = cells[i].bx; cells[i].by0 = cells[i].by;
    }
  }
  function render(now) {
    T = now / 1000;
    dark();
    var darkOn = isDark();
    var pal = darkOn ? PAL_D : PAL_L;
    var link = darkOn ? LINK_D : LINK_L;
    var glow = darkOn ? GLOW_D : GLOW_L;
    var baseA = darkOn ? 0.16 : 0.11;
    var linkA = darkOn ? 0.10 : 0.07;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    var mn = Math.min(W, H), k = 0, cellsPos = [], i, j, a, b, dx, dy, d, li;
    for (i = 0; i < cells.length; i++) {
      var c = cells[i];
      var x = (c.bx + c.ax * Math.sin(c.f1 * T + c.p1)) * W;
      var y = (c.by + c.ay * Math.sin(c.f2 * T + c.p2)) * H;
      dx = x - focusX * W; dy = y - focusY * H;
      d = Math.sqrt(dx * dx + dy * dy) / mn;
      k = Math.exp(-d * d / 0.045) * heat;
      cellsPos.push({ x: x, y: y, k: k });
    }
    for (i = 0; i < cells.length; i++) {
      for (j = i + 1; j < cells.length; j++) {
        a = cellsPos[i]; b = cellsPos[j];
        dx = a.x - b.x; dy = a.y - b.y;
        d = Math.sqrt(dx * dx + dy * dy) / mn;
        if (d > 0.42) continue;
        var pulse = 0.5 + 0.5 * Math.sin(T * 0.6 + i * 1.7 + j * 2.3);
        li = (1 - d / 0.42) * (0.35 + 0.65 * pulse) * linkA * (1 + 1.6 * (a.k + b.k));
        if (li > 0.55) li = 0.55;
        ctx.strokeStyle = 'rgba(' + link + ',' + li.toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    for (i = 0; i < cells.length; i++) {
      var c2 = cells[i], p3 = cellsPos[i];
      var amp = c2.r * mn * (1 + 0.14 * Math.sin(T * c2.fp + c2.ph));
      var rr = amp * (1 + 0.35 * p3.k);
      var al = (baseA + 0.05 * Math.sin(T * c2.fp + c2.ph)) * (1 + 2.2 * p3.k);
      var maxA = darkOn ? 0.5 : 0.36;
      if (al > maxA) al = maxA;
      var g = ctx.createRadialGradient(p3.x, p3.y, 0, p3.x, p3.y, Math.max(4, rr));
      g.addColorStop(0, 'rgba(' + pal[c2.c] + ',' + al.toFixed(3) + ')');
      g.addColorStop(1, 'rgba(' + pal[c2.c] + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p3.x, p3.y, Math.max(4, rr), 0, 6.283); ctx.fill();
    }
    var fx = focusX * W, fy = focusY * H;
    var fr = mn * (0.16 + 0.03 * Math.sin(T * 1.4));
    var fa = (darkOn ? 0.20 : 0.14) * heat;
    var fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, Math.max(4, fr * (1 + 0.25 * heat)));
    fg.addColorStop(0, 'rgba(' + glow + ',' + fa.toFixed(3) + ')');
    fg.addColorStop(1, 'rgba(' + glow + ',0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(fx, fy, Math.max(4, fr * (1 + 0.25 * heat)), 0, 6.283); ctx.fill();
  }
  function onMove(x, y) {
    tx = x / window.innerWidth; ty = y / window.innerHeight;
    lastM = performance.now();
    heat = heat < 1 ? Math.min(1, heat + 0.1) : 1;
  }
  window.addEventListener('mousemove', function (e) { onMove(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  var rsz;
  window.addEventListener('resize', function () {
    clearTimeout(rsz); rsz = setTimeout(size, 150);
  });
  if ('MutationObserver' in window) {
    new MutationObserver(function () { dark(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-season'] });
  }
  size(); makeCells();
  if (reduce) { render(performance.now()); return; }
  (function loop(now) {
    requestAnimationFrame(loop);
    if (now - lastR < 33) return;
    lastR = now;
    if (now - lastM > 4000) {
      tx = 0.5 + 0.33 * Math.sin(now / 9000);
      ty = 0.5 + 0.27 * Math.sin(now / 7000 + 1.3);
      if (heat > 0.32) heat *= 0.998;
    }
    focusX += (tx - focusX) * 0.055;
    focusY += (ty - focusY) * 0.055;
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      var x = (c.bx + c.ax * Math.sin(c.f1 * T + c.p1)) * W;
      var y = (c.by + c.ay * Math.sin(c.f2 * T + c.p2)) * H;
      var d = Math.sqrt((x - focusX * W) * (x - focusX * W) + (y - focusY * H) * (y - focusY * H)) / Math.min(W, H);
      var k = Math.exp(-d * d / 0.045) * heat;
      c.bx += (focusX - c.bx) * 0.0009 * k + (c.bx0 - c.bx) * 0.004;
      c.by += (focusY - c.by) * 0.0009 * k + (c.by0 - c.by) * 0.004;
    }
    render(now);
  })(0);
})();
