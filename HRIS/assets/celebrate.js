// Celebrations: one set of phones, shown in both versions, with confetti that falls and flutters like paper
(function () {
  var W = 402, H = 874, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var colors = ["52,211,153", "255,138,101", "91,155,255", "167,139,250", "255,196,77", "255,255,255"];
  // Starting positions are the ones in the Figma frame, so the first frame matches the design
  var start = [[225,60],[32,457],[314,342],[270,82],[20,488],[384,98],[113,89],[220,172],[141,41],[189,123],[262,71],[19,214],[131,228],[181,228],[53,141],[373,447],[10,168],[276,383],[145,305],[183,454],[319,466],[284,363],[334,88],[216,432],[21,145],[93,154],[0,324],[192,216],[297,176],[108,187],[27,97],[177,196],[169,63],[364,353],[58,176],[332,195],[84,272],[315,300],[56,427],[335,450],[102,214],[282,168],[324,374],[291,248],[70,362],[262,405]];
  var specks = [[144.5, 192.5, "255,255,255,.5"], [244.5, 272.5, "255,196,77,.9"], [98.5, 400.5, "255,255,255,.4"], [352.5, 344.5, "255,138,101,.8"]];
  var scenes = [], raf = 0, last = 0;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function piece(p, i) {
    var big = i % 3 === 0;
    return { x: p[0], y: p[1], w: big ? 12 : 8, h: big ? 5 : 4, c: colors[i % colors.length],
      v: big ? rnd(62, 88) : rnd(40, 64), sway: rnd(8, 20), sf: rnd(.8, 1.6), sp: rnd(0, 6.28),
      rot: rnd(-1.5, 1.5), spin: rnd(-.7, .7), flip: rnd(-.6, .6), ff: rnd(2.2, 4.6), t: 0 };
  }
  // A second wave waits above the screen, so the rain never thins out
  function more() { var a = []; for (var i = 0; i < 30; i++) a.push(piece([rnd(0, W), -10 - i * 14], i + 1)); return a; }
  document.querySelectorAll("[data-cels] canvas").forEach(function (c) { scenes.push({ c: c, g: c.getContext("2d"), on: false, ps: start.map(piece).concat(more()) }); });
  function size(s) {
    var d = Math.min(devicePixelRatio || 1, 2), w = Math.round(s.c.clientWidth * d), h = Math.round(s.c.clientHeight * d);
    if (w && (s.c.width !== w || s.c.height !== h)) { s.c.width = w; s.c.height = h; }
  }
  function draw(s, dt) {
    var g = s.g, k = s.c.width / W;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, s.c.width, s.c.height);
    g.setTransform(k, 0, 0, k, 0, 0);
    specks.forEach(function (d) { g.fillStyle = "rgba(" + d[2] + ")"; g.beginPath(); g.arc(d[0], d[1], 2.5, 0, 6.3); g.fill(); });
    s.ps.forEach(function (p) {
      p.t += dt;
      var face = Math.cos(p.flip + p.t * p.ff);              // 1 is flat to the viewer, 0 is edge on
      p.y += p.v * (1.25 - .5 * Math.abs(face)) * dt;        // a flat piece catches air and slows down
      if (p.y > H + 16) { p.y = rnd(-60, -14); p.x = rnd(0, W); }
      var x = p.x + p.sway * (Math.sin(p.sp + p.t * p.sf) - Math.sin(p.sp));
      g.setTransform(k, 0, 0, k, x * k, p.y * k);
      g.rotate(p.rot + p.spin * p.t + .35 * Math.sin(p.sp + p.t * p.sf));
      g.scale(1, Math.max(.4, Math.abs(face)));
      g.fillStyle = "rgba(" + p.c + "," + (face < 0 ? .75 : .95) + ")";
      g.beginPath(); g.roundRect ? g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 2) : g.rect(-p.w / 2, -p.h / 2, p.w, p.h); g.fill();
    });
  }
  function frame(t) {
    var dt = Math.min(.05, (t - last) / 1000); last = t; raf = 0;
    var any = false;
    scenes.forEach(function (s) { if (s.on) { any = true; draw(s, dt); } });
    if (any) raf = requestAnimationFrame(frame);
  }
  // Only the phones on screen are drawn
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var s = scenes.find(function (s) { return s.c === e.target; });
      s.on = e.isIntersecting && !still;
      if (e.isIntersecting) { size(s); draw(s, 0); }
    });
    if (!raf && !still) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
  scenes.forEach(function (s) { io.observe(s.c); });
  addEventListener("resize", function () { scenes.forEach(function (s) { if (s.c.clientWidth) { size(s); draw(s, 0); } }); });
})();
