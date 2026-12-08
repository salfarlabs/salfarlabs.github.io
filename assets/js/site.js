// Salfar Labs: shared page behaviour. No libraries, no tracking.
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header: solid background after scrolling, mobile menu toggle.
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 10); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    var btn = header.querySelector(".menu-btn");
    if (btn) {
      btn.addEventListener("click", function () {
        var open = header.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      header.querySelectorAll(".nav a").forEach(function (a) {
        a.addEventListener("click", function () {
          header.classList.remove("open");
          btn.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  // Reveal elements as they scroll into view.
  var revealables = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealables.forEach(function (el, i) {
      if (el.dataset.delay) el.style.transitionDelay = el.dataset.delay + "ms";
      io.observe(el);
    });
  } else {
    revealables.forEach(function (el) { el.classList.add("in"); });
  }

  // Count-up numbers.
  var counters = document.querySelectorAll("[data-count]");
  var runCount = function (el) {
    var end = parseInt(el.dataset.count, 10), start = null, dur = 1400;
    if (reduced) { el.textContent = end; return; }
    var step = function (t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { el.textContent = "0"; cio.observe(el); });
  }

  // Gentle 3D tilt on cards (mouse only).
  if (!reduced && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll("[data-tilt]").forEach(function (el) {
      el.addEventListener("pointermove", function (ev) {
        var r = el.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(900px) rotateX(" + (-y * 6) + "deg) rotateY(" + (x * 8) + "deg) translateY(-4px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  // Rotating words in a headline.
  document.querySelectorAll(".rotator").forEach(function (rot) {
    var items = rot.querySelectorAll("span"), i = 0;
    if (items.length < 2 || reduced) return;
    setInterval(function () {
      items[i].classList.remove("on"); items[i].classList.add("off");
      var prev = items[i];
      setTimeout(function () { prev.classList.remove("off"); }, 500);
      i = (i + 1) % items.length;
      items[i].classList.add("on");
    }, 2600);
  });

  // Carousels.
  document.querySelectorAll("[data-carousel]").forEach(function (car) {
    var track = car.querySelector(".car-track");
    var step = function (dir) {
      var fig = track.querySelector("figure");
      var w = fig ? fig.getBoundingClientRect().width + 22 : 260;
      track.scrollBy({ left: dir * w, behavior: reduced ? "auto" : "smooth" });
    };
    car.querySelectorAll("[data-dir]").forEach(function (b) {
      b.addEventListener("click", function () { step(parseInt(b.dataset.dir, 10)); });
    });
  });

  // FAQ search.
  var search = document.querySelector(".faq-search");
  if (search) {
    var items = document.querySelectorAll(".faq details");
    var empty = document.querySelector(".faq-empty");
    search.addEventListener("input", function () {
      var q = search.value.trim().toLowerCase(), shown = 0;
      items.forEach(function (d) {
        var hit = !q || d.textContent.toLowerCase().indexOf(q) !== -1;
        d.hidden = !hit; if (hit) shown++;
        if (q && hit) d.open = true;
      });
      document.querySelectorAll(".faq h2[data-group]").forEach(function (h) {
        var any = document.querySelectorAll('.faq details[data-group="' + h.dataset.group + '"]:not([hidden])').length;
        h.hidden = !any;
      });
      if (empty) empty.hidden = shown !== 0;
    });
  }

  // Interactive hero: glossy balls that drift, bump and get pushed by the pointer.
  var canvas = document.getElementById("hero-canvas");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var COLORS = ["#ff4d5e", "#ffe14d", "#3a6ff8", "#7be35a", "#2ec4b6", "#f15bb5", "#ff9f1c", "#9b5de5"];
    var balls = [], W = 0, H = 0, dpr = 1, pointer = { x: -9999, y: -9999 }, running = true, visible = true;
    var resize = function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    var add = function (x, y, burst) {
      var small = W < 700;
      var r = (small ? 10 : 14) + Math.random() * (small ? 18 : 30);
      balls.push({
        x: x, y: y, r: r, c: COLORS[(Math.random() * COLORS.length) | 0],
        vx: (Math.random() - 0.5) * (burst ? 7 : 0.6), vy: (Math.random() - 0.5) * (burst ? 7 : 0.6)
      });
      if (balls.length > (small ? 26 : 44)) balls.shift();
    };
    resize();
    var n = W < 700 ? 14 : 26;
    for (var k = 0; k < n; k++) {
      // Keep the left side (behind the text) quieter on wide screens.
      var x = W < 900 ? Math.random() * W : W * 0.45 + Math.random() * W * 0.55;
      add(x, Math.random() * H, false);
    }
    var draw = function (b) {
      var g = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.1, b.x, b.y, b.r);
      g.addColorStop(0, "rgba(255,255,255,0.85)");
      g.addColorStop(0.25, b.c);
      g.addColorStop(1, shade(b.c));
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    };
    var shadeCache = {};
    function shade(hex) {
      if (shadeCache[hex]) return shadeCache[hex];
      var n = parseInt(hex.slice(1), 16);
      var r = Math.round(((n >> 16) & 255) * 0.55), gg = Math.round(((n >> 8) & 255) * 0.55), b = Math.round((n & 255) * 0.55);
      return (shadeCache[hex] = "rgb(" + r + "," + gg + "," + b + ")");
    }
    var tick = function () {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < balls.length; i++) {
        var b = balls[i];
        // Pointer pushes balls away.
        var dx = b.x - pointer.x, dy = b.y - pointer.y, d2 = dx * dx + dy * dy, R = 140;
        if (d2 < R * R && d2 > 1) {
          var d = Math.sqrt(d2), f = (1 - d / R) * 1.4;
          b.vx += (dx / d) * f; b.vy += (dy / d) * f;
        }
        // Soft collisions.
        for (var j = i + 1; j < balls.length; j++) {
          var o = balls[j], ox = o.x - b.x, oy = o.y - b.y, min = o.r + b.r, od2 = ox * ox + oy * oy;
          if (od2 < min * min && od2 > 0.01) {
            var od = Math.sqrt(od2), push = (min - od) * 0.04, nx = ox / od, ny = oy / od;
            b.vx -= nx * push; b.vy -= ny * push; o.vx += nx * push; o.vy += ny * push;
          }
        }
        b.vx *= 0.985; b.vy *= 0.985;
        b.vx += (Math.random() - 0.5) * 0.04; b.vy += (Math.random() - 0.5) * 0.04;
        b.x += b.vx; b.y += b.vy;
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.8; }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.8; }
        if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * 0.8; }
        if (b.y > H - b.r) { b.y = H - b.r; b.vy = -Math.abs(b.vy) * 0.8; }
        draw(b);
      }
      requestAnimationFrame(tick);
    };
    var hero = canvas.parentElement;
    hero.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    });
    hero.addEventListener("pointerleave", function () { pointer.x = pointer.y = -9999; });
    hero.addEventListener("pointerdown", function (e) {
      if (e.target.closest("a, button")) return;
      var r = canvas.getBoundingClientRect();
      for (var q = 0; q < 3; q++) add(e.clientX - r.left, e.clientY - r.top, true);
      if (reduced) { ctx.clearRect(0, 0, W, H); balls.forEach(draw); }
    });
    window.addEventListener("resize", function () { resize(); if (reduced) balls.forEach(draw); });
    var setRunning = function () {
      var should = visible && !document.hidden && !reduced;
      if (should && !running) { running = true; requestAnimationFrame(tick); }
      else if (!should) running = false;
    };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; setRunning(); }).observe(hero);
    }
    document.addEventListener("visibilitychange", setRunning);
    if (reduced) { running = false; balls.forEach(draw); } else requestAnimationFrame(tick);
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
