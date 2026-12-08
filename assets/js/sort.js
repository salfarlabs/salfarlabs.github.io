// Mini Hue Stack: a tiny colour-sort puzzle. Every level below was checked to be solvable.
// Each vial is listed bottom to top. Mount with <div data-sort></div>.
(function () {
  "use strict";
  var COLORS = { R: "#ff4d5e", Y: "#ffe14d", B: "#3a6ff8", G: "#7be35a", P: "#f15bb5" };
  var NAMES = { R: "red", Y: "yellow", B: "blue", G: "green", P: "pink" };
  var LEVELS = [
    ["RRBR", "YBBY", "YYRB", "", ""],
    ["RRGR", "BGBB", "YYYB", "YGRG", "", ""],
    ["RPRP", "YGBB", "YGYY", "GPGB", "PRBR", "", ""]
  ];
  var CAP = 4;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function mount(root) {
    root.classList.add("sort");
    root.innerHTML =
      '<div class="sort-top"><span>Level <strong data-l>1</strong> / ' + LEVELS.length + '</span><span>Moves <strong data-m>0</strong></span></div>' +
      '<div class="vials" role="group" aria-label="Puzzle vials"></div>' +
      '<p class="sort-status" aria-live="polite"></p>' +
      '<div class="sort-actions">' +
      '<button type="button" class="btn btn-ghost btn-sm" data-undo>Undo</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-restart>Restart</button>' +
      '<button type="button" class="btn btn-gold btn-sm" data-next>Next level</button></div>' +
      '<div class="confetti" aria-hidden="true"></div>';
    var box = root.querySelector(".vials"), status = root.querySelector(".sort-status");
    var lEl = root.querySelector("[data-l]"), mEl = root.querySelector("[data-m]"), conf = root.querySelector(".confetti");
    var level = 0, vials, sel = null, history = [], moves = 0, landed = -1;

    function full(v) { return v.length === CAP && v.every(function (c) { return c === v[0]; }); }
    function solved() { return vials.every(function (v) { return v.length === 0 || full(v); }); }
    function topRun(v) { var n = 0, c = v[v.length - 1]; for (var k = v.length - 1; k >= 0 && v[k] === c; k--) n++; return n; }

    function load(i) {
      level = i; vials = LEVELS[i].map(function (v) { return v.split(""); });
      sel = null; history = []; moves = 0; landed = -1;
      status.className = "sort-status";
      status.textContent = "Tap a vial to pick up its top colour.";
      render();
    }

    function render() {
      lEl.textContent = level + 1; mEl.textContent = moves;
      box.innerHTML = "";
      box.classList.toggle("many", vials.length > 6);
      vials.forEach(function (v, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "vial" + (sel === i ? " sel" : "") + (full(v) ? " done" : "");
        if (vials.length > 6) { b.style.width = "38px"; b.style.height = "154px"; }
        b.setAttribute("aria-pressed", sel === i ? "true" : "false");
        b.setAttribute("aria-label", "Vial " + (i + 1) + ": " +
          (v.length ? v.map(function (c) { return NAMES[c]; }).join(", ") + ", bottom to top" : "empty"));
        v.forEach(function (c, k) {
          var ball = document.createElement("span");
          ball.className = "b" + (i === landed && k >= v.length - landedN ? " lift" : "");
          ball.style.setProperty("--c", COLORS[c]);
          if (vials.length > 6) { ball.style.width = ball.style.height = "29px"; }
          b.appendChild(ball);
        });
        b.addEventListener("click", function () { tap(i); });
        box.appendChild(b);
      });
    }
    var landedN = 0;

    function burst() {
      if (reduced) return;
      var cols = ["#ff4d5e", "#ffe14d", "#3a6ff8", "#7be35a", "#f15bb5", "#ffb703"];
      for (var k = 0; k < 40; k++) {
        var p = document.createElement("i");
        p.style.left = Math.random() * 100 + "%";
        p.style.background = cols[k % cols.length];
        p.style.animationDelay = Math.random() * 0.4 + "s";
        conf.appendChild(p);
      }
      setTimeout(function () { conf.innerHTML = ""; }, 2300);
    }

    function tap(i) {
      if (solved()) return;
      landed = -1;
      if (sel === null) {
        if (vials[i].length) sel = i;
      } else if (sel === i) {
        sel = null;
      } else {
        var from = vials[sel], to = vials[i], c = from[from.length - 1];
        if (to.length === CAP || (to.length && to[to.length - 1] !== c)) {
          status.textContent = "That colour can't go there.";
          var el = box.children[i]; el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
          sel = null; render(); return;
        }
        history.push(vials.map(function (v) { return v.slice(); }));
        var n = Math.min(topRun(from), CAP - to.length);
        for (var k = 0; k < n; k++) to.push(from.pop());
        moves++; sel = null; landed = i; landedN = n;
        status.textContent = "Nice pour.";
        if (solved()) {
          status.className = "sort-status win";
          status.textContent = level < LEVELS.length - 1 ? "Sorted in " + moves + " moves! Try the next one." :
            "All " + LEVELS.length + " sorted! The full game has endless more.";
          setTimeout(burst, 150);
        }
      }
      render();
      var again = box.children[i]; if (again) again.focus();
    }

    root.querySelector("[data-undo]").addEventListener("click", function () {
      if (!history.length) return;
      vials = history.pop(); moves = Math.max(0, moves - 1); sel = null; landed = -1;
      status.className = "sort-status"; status.textContent = "Undone."; render();
    });
    root.querySelector("[data-restart]").addEventListener("click", function () { load(level); });
    root.querySelector("[data-next]").addEventListener("click", function () { load((level + 1) % LEVELS.length); });
    load(0);
  }

  document.querySelectorAll("[data-sort]").forEach(mount);
})();
