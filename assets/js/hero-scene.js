/*
 * Hero background: a small sparse "SfM" scene (a gate-like landmark as a point
 * cloud, posed database cameras on a loop, and a moving query camera that
 * localizes itself by casting 2D-3D matches into the map).
 * Plain 2D canvas, no dependencies. Pauses when off-screen, follows the
 * light/dark theme and draws a single still frame for reduced-motion users.
 */
(function () {
  "use strict";

  var canvas = document.querySelector(".hero-canvas");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var hero = canvas.parentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- deterministic random numbers ---------- */
  var seed = 1234567;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }
  function jitter(s) {
    return (rand() + rand() + rand() - 1.5) * s;
  }

  /* ---------- point cloud ---------- */
  var points = []; // {x, y, z, s} s = 1 for structure, 0 for ground
  function add(x, y, z, s) {
    points.push({ x: x + jitter(0.03), y: y + jitter(0.03), z: z + jitter(0.03), s: s });
  }

  // Six columns.
  for (var c = 0; c < 6; c++) {
    var cx = -1.75 + c * 0.7;
    for (var i = 0; i < 46; i++) {
      var a = rand() * Math.PI * 2;
      add(cx + Math.cos(a) * 0.12, rand() * 1.6, Math.sin(a) * 0.12, 1);
    }
  }
  // Beam on top of the columns (sample the box surface, mostly the front).
  for (var b = 0; b < 300; b++) {
    var face = rand();
    var bx = -2.1 + rand() * 4.2;
    if (face < 0.45) add(bx, 1.6 + rand() * 0.42, -0.35, 1);
    else if (face < 0.7) add(bx, 1.6 + rand() * 0.42, 0.35, 1);
    else if (face < 0.9) add(bx, 2.02, -0.35 + rand() * 0.7, 1);
    else add(bx, 1.6, -0.35 + rand() * 0.7, 1);
  }
  // Statue on the top.
  for (var q = 0; q < 70; q++) {
    var u = rand() * Math.PI * 2;
    var v = Math.acos(2 * rand() - 1);
    add(Math.sin(v) * Math.cos(u) * 0.38, 2.28 + Math.cos(v) * 0.26, Math.sin(v) * Math.sin(u) * 0.2, 1);
  }
  // Two low side buildings.
  [-1, 1].forEach(function (side) {
    for (var k = 0; k < 130; k++) {
      var f = rand();
      var x0 = side * (2.5 + rand() * 1.2);
      if (f < 0.6) add(x0, rand() * 1.15, -0.5, 1);
      else if (f < 0.8) add(x0, 1.15, -0.5 + rand(), 1);
      else add(side * 3.7, rand() * 1.15, -0.5 + rand(), 1);
    }
  });
  // Ground plane, denser near the landmark.
  for (var g = 0; g < 420; g++) {
    var r = Math.sqrt(rand()) * 5.2;
    var t = rand() * Math.PI * 2;
    add(Math.cos(t) * r * 1.15, 0, Math.sin(t) * r * 0.75, 0);
  }

  /* ---------- cameras on a loop around the landmark ---------- */
  var RX = 4.7,
    RZ = 3.3,
    CAM_Y = 1.05,
    TARGET = { x: 0, y: 1.0, z: 0 };
  function loopPoint(s) {
    var a = s * Math.PI * 2;
    return { x: Math.cos(a) * RX, y: CAM_Y + Math.sin(a * 3) * 0.08, z: Math.sin(a) * RZ };
  }
  var cameras = [];
  for (var n = 0; n < 15; n++) cameras.push(loopPoint(n / 15 + 0.013));

  function sub(p, q) {
    return { x: p.x - q.x, y: p.y - q.y, z: p.z - q.z };
  }
  function norm(p) {
    var l = Math.hypot(p.x, p.y, p.z) || 1;
    return { x: p.x / l, y: p.y / l, z: p.z / l };
  }
  function cross(p, q) {
    return { x: p.y * q.z - p.z * q.y, y: p.z * q.x - p.x * q.z, z: p.x * q.y - p.y * q.x };
  }
  function frustum(C, size) {
    var f = norm(sub(TARGET, C));
    var r = norm(cross(f, { x: 0, y: 1, z: 0 }));
    var up = cross(r, f);
    var d = 0.36 * size,
      w = 0.24 * size,
      h = 0.16 * size;
    var corners = [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ].map(function (s) {
      return {
        x: C.x + f.x * d + r.x * w * s[0] + up.x * h * s[1],
        y: C.y + f.y * d + r.y * w * s[0] + up.y * h * s[1],
        z: C.z + f.z * d + r.z * w * s[0] + up.z * h * s[1],
      };
    });
    return { apex: C, corners: corners, fwd: f };
  }

  /* ---------- view / projection ---------- */
  var W = 0,
    H = 0,
    DPR = 1,
    focal = 1,
    centerX = 0,
    centerY = 0,
    photoBox = null;
  var view = { yaw: -0.5, pitch: 0.38, dist: 10.5 };
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  function resize() {
    var rect = canvas.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width;
    H = rect.height;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    // Centre the scene on the portrait so the camera loop orbits around it.
    var photo = hero.querySelector(".hero-photo");
    if (photo && photo.offsetWidth) {
      var pr = photo.getBoundingClientRect();
      centerX = pr.left + pr.width / 2 - rect.left;
      centerY = pr.top + pr.height * 0.52 - rect.top;
      photoBox = { x0: pr.left - rect.left, x1: pr.right - rect.left, y0: pr.top - rect.top, y1: pr.bottom - rect.top };
      focal = pr.width * (W > 768 ? 3.9 : 3.3);
    } else {
      centerX = W * 0.72;
      centerY = H * 0.55;
      focal = Math.min(W, 1200) * 0.62;
    }
  }

  function project(p, cy, sy, cp, sp) {
    var x1 = cy * p.x + sy * p.z;
    var z1 = -sy * p.x + cy * p.z;
    var y1 = p.y - 1.0;
    var y2 = cp * y1 + sp * z1;
    var z2 = -sp * y1 + cp * z1;
    var depth = z2 + view.dist;
    return { x: centerX + (focal * x1) / depth, y: centerY - (focal * y2) / depth, d: depth };
  }

  /* ---------- colours from the active theme ---------- */
  var colors = {};
  function hexToRgb(str) {
    str = (str || "").trim();
    if (str.indexOf("rgb") === 0) {
      var m = str.match(/[\d.]+/g);
      return [+m[0], +m[1], +m[2]];
    }
    if (str[0] === "#") str = str.slice(1);
    if (str.length === 3)
      str = str
        .split("")
        .map(function (ch) {
          return ch + ch;
        })
        .join("");
    var v = parseInt(str, 16);
    if (isNaN(v)) return [120, 130, 150];
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    colors.text = hexToRgb(cs.getPropertyValue("--global-text-color-light"));
    colors.accent = hexToRgb(cs.getPropertyValue("--global-theme-color"));
    colors.accent2 = hexToRgb(cs.getPropertyValue("--accent-2"));
    colors.dark = document.documentElement.getAttribute("data-theme") === "dark";
  }
  function rgba(c, a) {
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a.toFixed(3) + ")";
  }

  /* ---------- 2D-3D matches cast by the query camera ---------- */
  var MATCH_PERIOD = 2.8;
  var matches = [];
  var lastCycle = -1;
  // Fade the scene where it passes behind the text column (left of the photo).
  function textFade(x) {
    if (!photoBox || W <= 768) return 1;
    var d = photoBox.x0 - x;
    if (d <= 30) return 1;
    return Math.max(0.28, 1 - (d - 30) / 240);
  }
  function hiddenByPhoto(sp2) {
    return photoBox && sp2.x > photoBox.x0 && sp2.x < photoBox.x1 && sp2.y > photoBox.y0 && sp2.y < photoBox.y1;
  }
  function pickMatches(C, proj) {
    var f = norm(sub(TARGET, C));
    var cands = [];
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      if (!p.s) continue;
      var d = sub(p, C);
      var dist = Math.hypot(d.x, d.y, d.z);
      var cosang = (d.x * f.x + d.y * f.y + d.z * f.z) / dist;
      if (cosang > 0.8 && !hiddenByPhoto(proj(p))) cands.push(p);
    }
    var out = [];
    for (var k = 0; k < 12 && cands.length; k++) {
      out.push(cands.splice(Math.floor(rand() * cands.length), 1)[0]);
    }
    return out;
  }

  /* ---------- drawing ---------- */
  var start = performance.now();
  function line(a, b) {
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }

  function draw(now) {
    var time = (now - start) / 1000;
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    var yaw = view.yaw + (reduceMotion ? 0 : time * 0.045) + mouse.x * 0.35;
    var pitch = view.pitch + mouse.y * 0.12;
    var cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch);

    ctx.clearRect(0, 0, W, H);
    var dark = colors.dark;
    var pointAlpha = dark ? 0.5 : 0.42;

    // Trajectory.
    ctx.beginPath();
    for (var s = 0; s <= 120; s++) {
      var lp = project(loopPoint(s / 120), cy, sy, cp, sp);
      if (s === 0) ctx.moveTo(lp.x, lp.y);
      else ctx.lineTo(lp.x, lp.y);
    }
    ctx.strokeStyle = rgba(colors.accent, dark ? 0.16 : 0.14);
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Points, faded with depth.
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      var pr = project(p, cy, sy, cp, sp);
      var fade = Math.max(0.15, Math.min(1, (16 - pr.d) / 9));
      ctx.fillStyle = rgba(colors.text, pointAlpha * fade * textFade(pr.x) * (p.s ? 1 : 0.55));
      var size = (p.s ? 1.6 : 1.2) * (10 / pr.d);
      ctx.fillRect(pr.x - size / 2, pr.y - size / 2, size, size);
    }

    // Database cameras.
    ctx.lineWidth = 1;
    for (var c = 0; c < cameras.length; c++) {
      var fr = frustum(cameras[c], 1);
      var A = project(fr.apex, cy, sy, cp, sp);
      var K = fr.corners.map(function (q) {
        return project(q, cy, sy, cp, sp);
      });
      ctx.strokeStyle = rgba(colors.accent, (dark ? 0.55 : 0.5) * textFade(A.x));
      ctx.beginPath();
      for (var j = 0; j < 4; j++) {
        line(A, K[j]);
        line(K[j], K[(j + 1) % 4]);
      }
      ctx.stroke();
    }

    // Query camera moving along the loop, localizing every few seconds.
    var qs = reduceMotion ? 0.62 : (time * 0.018 + 0.62) % 1;
    var Q = loopPoint(qs);
    Q = { x: Q.x * 0.86, y: Q.y + 0.25, z: Q.z * 0.86 };
    var cycle = Math.floor(time / MATCH_PERIOD);
    if (cycle !== lastCycle) {
      lastCycle = cycle;
      matches = pickMatches(Q, function (p) {
        return project(p, cy, sy, cp, sp);
      });
    }
    var phase = reduceMotion ? 0.5 : (time % MATCH_PERIOD) / MATCH_PERIOD;
    var grow = Math.min(1, phase / 0.25);
    var fadeOut = phase < 0.6 ? 1 : Math.max(0, 1 - (phase - 0.6) / 0.4);
    var QP = project(Q, cy, sy, cp, sp);
    var qFade = textFade(QP.x);
    fadeOut *= qFade;
    ctx.lineWidth = 1;
    for (var m = 0; m < matches.length; m++) {
      var MP = project(matches[m], cy, sy, cp, sp);
      var ex = QP.x + (MP.x - QP.x) * grow;
      var ey = QP.y + (MP.y - QP.y) * grow;
      ctx.strokeStyle = rgba(colors.accent2, 0.42 * fadeOut);
      ctx.beginPath();
      ctx.moveTo(QP.x, QP.y);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      if (grow >= 1) {
        ctx.fillStyle = rgba(colors.accent2, 0.9 * fadeOut);
        ctx.beginPath();
        ctx.arc(MP.x, MP.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    var qf = frustum(Q, 1.35);
    var QA = project(qf.apex, cy, sy, cp, sp);
    var QK = qf.corners.map(function (q) {
      return project(q, cy, sy, cp, sp);
    });
    ctx.fillStyle = rgba(colors.accent2, 0.16 * qFade);
    ctx.beginPath();
    ctx.moveTo(QK[0].x, QK[0].y);
    for (var z = 1; z < 4; z++) ctx.lineTo(QK[z].x, QK[z].y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(colors.accent2, 0.9 * qFade);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (var e = 0; e < 4; e++) {
      line(QA, QK[e]);
      line(QK[e], QK[(e + 1) % 4]);
    }
    ctx.stroke();
  }

  /* ---------- loop control ---------- */
  var running = false,
    visible = true,
    rafId = 0;
  function frame(now) {
    draw(now);
    if (running) rafId = requestAnimationFrame(frame);
  }
  function startLoop() {
    if (running || reduceMotion) return;
    running = true;
    rafId = requestAnimationFrame(frame);
  }
  function stopLoop() {
    running = false;
    cancelAnimationFrame(rafId);
  }
  function update() {
    if (visible && !document.hidden) startLoop();
    else stopLoop();
  }

  readColors();
  resize();
  draw(performance.now());
  canvas.classList.add("is-ready");

  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function () {
      resize();
      if (!running) draw(performance.now());
    });
    ro.observe(canvas);
    ro.observe(hero);
  } else {
    window.addEventListener("resize", resize);
  }

  new MutationObserver(function () {
    readColors();
    if (!running) draw(performance.now());
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  if (!reduceMotion) {
    window.addEventListener(
      "pointermove",
      function (ev) {
        mouse.tx = ev.clientX / window.innerWidth - 0.5;
        mouse.ty = ev.clientY / window.innerHeight - 0.5;
      },
      { passive: true }
    );
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        update();
      }).observe(hero);
    }
    document.addEventListener("visibilitychange", update);
    update();
  }
})();
