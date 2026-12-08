// Mini Deep Dig: tap the rock, dig through the game's real layers and find its real artifacts.
// A small web toy, not the full game. Mount with <div data-dig></div>.
(function () {
  "use strict";
  var IMG = "assets/img/dd/";
  // Layer name, base, dark, light, accent (from the game's content.dart).
  var LAYERS = [
    ["Topsoil", "#7A5230", "#4E3220", "#A5754A", "#9BD45A"],
    ["Red Clay", "#A8533C", "#6E3327", "#D27A5C", "#FFC27A"],
    ["Sandstone", "#C79A55", "#8A6836", "#E9C583", "#FFF0B8"],
    ["Limestone", "#8E9AA6", "#5B6672", "#BCC7D1", "#EFF6FF"],
    ["Coal Seam", "#3A3A48", "#21212B", "#5C5C70", "#FF9A3D"],
    ["Iron Vein", "#7B5A52", "#4B3631", "#A98478", "#FF6B4A"],
    ["Copper Lode", "#2F6E63", "#1C453E", "#4FA08F", "#FF9C5B"],
    ["Silver Reef", "#55607A", "#343B4F", "#8793B3", "#E8F1FF"],
    ["Gold Reef", "#6B4E2A", "#432F17", "#9A7440", "#FFD84A"],
    ["Crystal Cavern", "#3E3A8C", "#24215A", "#6661C9", "#7CF3FF"],
    ["Obsidian Deep", "#221A36", "#110C1E", "#40325F", "#E44DFF"],
    ["Magma Core", "#5A1E1E", "#320E0E", "#93342A", "#FFB02E"]
  ];
  var RARITY = {
    common: { label: "Common", weight: 700, color: "#7c8db5" },
    rare: { label: "Rare", weight: 240, color: "#3fa9ff" },
    epic: { label: "Epic", weight: 50, color: "#b45cff" },
    legendary: { label: "Legendary", weight: 10, color: "#ffb52e" }
  };
  var A = window.DD_ARTIFACTS || [];
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fmt(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + "M";
    if (n >= 1e4) return (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + "K";
    return String(n);
  }

  function mount(root) {
    root.classList.add("dig");
    root.innerHTML =
      '<div class="dig-hud"><span class="dig-coins"><img src="' + IMG + 'coin.svg" alt="" width="28" height="28"><span data-coins>0</span></span>' +
      '<span class="dig-depth"><strong data-depth>0 m</strong><span data-layer>Topsoil</span></span></div>' +
      '<div class="dig-progress" aria-hidden="true"><i></i></div>' +
      '<div class="dig-stage">' +
      '<button type="button" class="rock" aria-label="Rock. Tap to dig.">' +
      '<svg viewBox="0 0 100 100" aria-hidden="true"><path class="k1" d="M50 8 L44 30 L56 42 L47 60"/><path class="k2" d="M10 46 L30 50 L40 64 L34 84"/><path class="k3" d="M92 56 L72 58 L62 74 L70 92 M56 42 L76 30"/></svg>' +
      '</button>' +
      '<img class="pick" src="' + IMG + 'pick_gold.svg" alt="" width="72" height="72">' +
      '</div>' +
      '<img class="dig-foreman" src="' + IMG + 'foreman_happy.svg" alt="" width="84" height="84">' +
      '<div class="dig-bubble">Tap the rock, boss!</div>' +
      '<div class="dig-foot"><span>Artifacts <strong data-found>0</strong> / ' + A.length + '</span><button type="button" data-reset>Start over</button></div>' +
      '<div class="find" role="dialog" aria-modal="false" aria-label="Artifact found"><div class="find-card"><div class="art"><img alt=""></div>' +
      '<div class="r"></div><h4></h4><p></p><button type="button" class="btn btn-gold btn-sm" data-close>Keep digging</button></div></div>';

    var $ = function (s) { return root.querySelector(s); };
    var rock = $(".rock"), pick = $(".pick"), stage = $(".dig-stage"), bar = $(".dig-progress i");
    var coinsEl = $("[data-coins]"), depthEl = $("[data-depth]"), layerEl = $("[data-layer]"), foundEl = $("[data-found]");
    var foreman = $(".dig-foreman"), bubble = $(".dig-bubble"), find = $(".find");
    var s, idleTimer, bubbleTimer;

    function reset() {
      s = { coins: 0, rocks: 0, hp: 0, max: 0, found: {} };
      newRock(); say("Tap the rock, boss!", "happy"); update();
    }
    function layer() { return LAYERS[s.rocks % LAYERS.length]; }
    function layerName() {
      var loop = Math.floor(s.rocks / LAYERS.length);
      return (loop ? "Abyssal " : "") + layer()[0];
    }
    function newRock() {
      var L = layer();
      s.max = s.hp = 5 + Math.min(10, Math.floor(s.rocks * 0.8));
      rock.style.setProperty("--l1", L[1]); rock.style.setProperty("--l2", L[2]);
      rock.style.setProperty("--l3", L[3]); rock.style.setProperty("--l4", L[4]);
      root.style.background = "linear-gradient(180deg, " + L[2] + " 0%, #120c2e 75%)";
      rock.className = "rock";
    }
    function update() {
      coinsEl.textContent = fmt(s.coins);
      depthEl.textContent = s.rocks * 10 + " m";
      layerEl.textContent = layerName();
      foundEl.textContent = Object.keys(s.found).length;
      bar.style.width = (100 * (1 - s.hp / s.max)) + "%";
      var dmg = 1 - s.hp / s.max;
      rock.classList.toggle("c1", dmg > 0.25); rock.classList.toggle("c2", dmg > 0.5); rock.classList.toggle("c3", dmg > 0.75);
    }
    function say(text, mood) {
      bubble.textContent = text; bubble.classList.remove("hide");
      foreman.src = IMG + "foreman_" + (mood || "happy") + ".svg";
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(function () { bubble.classList.add("hide"); }, 2600);
    }
    function idle() {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(function () { say("Zzz… still digging?", "sleepy"); }, 9000);
    }
    function floater(text, x, y, crit) {
      var f = document.createElement("span");
      f.className = "floater" + (crit ? " crit" : "");
      f.textContent = text; f.style.left = x + "px"; f.style.top = y + "px";
      stage.appendChild(f); setTimeout(function () { f.remove(); }, 800);
    }
    function chips(x, y, n, color) {
      if (reduced) return;
      for (var k = 0; k < n; k++) {
        var c = document.createElement("i");
        c.className = "chip"; c.style.left = x + "px"; c.style.top = y + "px"; c.style.background = color;
        var a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
        c.style.setProperty("--dx", Math.cos(a) * d + "px"); c.style.setProperty("--dy", Math.sin(a) * d - 20 + "px");
        stage.appendChild(c); setTimeout(function (el) { el.remove(); }.bind(null, c), 650);
      }
    }
    function pickArtifact() {
      var set = Math.min(2, Math.floor((s.rocks % LAYERS.length) / 4));
      var pool = A.filter(function (a) { return a.set === set; });
      var total = 0; pool.forEach(function (a) { total += RARITY[a.rarity].weight; });
      var r = Math.random() * total;
      for (var k = 0; k < pool.length; k++) { r -= RARITY[pool[k].rarity].weight; if (r <= 0) return pool[k]; }
      return pool[0];
    }
    function showFind(a, isNew) {
      var R = RARITY[a.rarity];
      find.style.setProperty("--rc", R.color);
      find.querySelector(".art img").src = IMG + "artifacts/" + a.file;
      find.querySelector(".art img").alt = a.name;
      find.querySelector(".r").textContent = R.label + (isNew ? " · New!" : " · Duplicate");
      find.querySelector("h4").textContent = a.name;
      find.querySelector("p").textContent = "“" + a.lore + "”";
      find.classList.add("show");
      find.querySelector("[data-close]").focus();
      say(a.rarity === "legendary" ? "LEGENDARY! Frame it!" : "Look at that find!", "excited");
    }

    rock.addEventListener("click", function (ev) {
      if (find.classList.contains("show")) return;
      var rect = stage.getBoundingClientRect();
      var x = ev.clientX ? ev.clientX - rect.left : rect.width / 2;
      var y = ev.clientY ? ev.clientY - rect.top : rect.height / 2;
      var L = layer(), lvl = s.rocks % LAYERS.length + 1;
      var crit = Math.random() < 0.12, dmg = crit ? 3 : 1, gain = (crit ? 3 : 1) * lvl * (1 + Math.floor(s.rocks / LAYERS.length));
      s.hp -= dmg; s.coins += gain;
      floater("+" + fmt(gain), x - 10, y - 20, crit);
      chips(x, y, crit ? 10 : 5, L[3]);
      rock.classList.remove("hit"); void rock.offsetWidth; rock.classList.add("hit");
      setTimeout(function () { rock.classList.remove("hit"); }, 90);
      pick.classList.add("swing"); setTimeout(function () { pick.classList.remove("swing"); }, 110);
      if (crit) say("Critical swing!", "excited");
      if (s.hp <= 0) {
        var bonus = 10 * lvl * (1 + Math.floor(s.rocks / LAYERS.length));
        s.coins += bonus; s.rocks++;
        chips(rect.width / 2, rect.height / 2, 18, L[4]);
        floater("+" + fmt(bonus), rect.width / 2 - 20, rect.height / 2 - 60, true);
        newRock();
        rock.classList.add("boom");
        foreman.classList.remove("bounce"); void foreman.offsetWidth; foreman.classList.add("bounce");
        if (Math.random() < 0.34 && A.length) {
          var a = pickArtifact(), isNew = !s.found[a.id];
          s.found[a.id] = true;
          setTimeout(function () { showFind(a, isNew); }, 250);
        } else {
          say(s.rocks % LAYERS.length === 0 ? "We broke through! Deeper!" : "Welcome to " + layerName() + "!", "happy");
        }
      }
      update(); idle();
    });
    var close = function () { find.classList.remove("show"); rock.focus(); };
    find.querySelector("[data-close]").addEventListener("click", close);
    find.addEventListener("click", function (e) { if (e.target === find) close(); });
    root.addEventListener("keydown", function (e) { if (e.key === "Escape" && find.classList.contains("show")) close(); });
    $("[data-reset]").addEventListener("click", reset);
    reset();
  }

  document.querySelectorAll("[data-dig]").forEach(mount);
})();
