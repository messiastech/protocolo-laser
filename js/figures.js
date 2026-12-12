/* Protocolo LASER — figuras animadas em SVG.
   Boneco 2D com cinemática inversa de 2 ossos: cada pose define quadril, inclinação do
   tronco e alvos de mãos/pés; joelhos e cotovelos são resolvidos a cada quadro.
   O ritmo segue a cadência do protocolo (desce 2–3 s, pausa 1 s, sobe firme). */
(function (root) {
  "use strict";
  var SEG = { thigh: 42, shin: 40, upper: 30, fore: 28, torso: 54, neck: 6, head: 10, foot: 13 };
  var GROUND = 200;
  var DIRS = { f: [1, 0], b: [-1, 0], u: [0, -1], d: [0, 1], fd: [0.7, 0.7], fu: [0.7, -0.7], bd: [-0.7, 0.7], bu: [-0.7, -0.7] };
  var NS = "http://www.w3.org/2000/svg";

  function rad(a) { return a * Math.PI / 180; }
  function add(p, v, k) { return [p[0] + v[0] * k, p[1] + v[1] * k]; }
  function norm(v) { var m = Math.hypot(v[0], v[1]) || 1; return [v[0] / m, v[1] / m]; }
  function vec(h) { return typeof h === "string" ? (DIRS[h] || DIRS.f) : h; }

  /* IK de 2 ossos: raiz a, alvo t, comprimentos l1 e l2, dica de dobra (direção). */
  function ik(a, t, l1, l2, hint) {
    var dx = t[0] - a[0], dy = t[1] - a[1], d = Math.hypot(dx, dy) || 0.001;
    var ux = dx / d, uy = dy / d;
    if (d >= l1 + l2 - 0.01) return [add(a, [ux, uy], l1), add(a, [ux, uy], l1 + l2)];
    d = Math.max(d, Math.abs(l1 - l2) + 0.01);
    var x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    var px = a[0] + ux * x, py = a[1] + uy * x;
    var c1 = [px - uy * h, py + ux * h], c2 = [px + uy * h, py - ux * h];
    var hv = vec(hint);
    var s1 = (c1[0] - px) * hv[0] + (c1[1] - py) * hv[1];
    return [s1 >= 0 ? c1 : c2, t];
  }

  function solve(p) {
    var t = p.torso || 0, td = [Math.sin(rad(t)), -Math.cos(rad(t))];
    var perp = [Math.cos(rad(t)), Math.sin(rad(t))];
    var sh = add(p.hip, td, SEG.torso);
    var o = { hip: p.hip, sh: sh, neck: add(sh, td, SEG.neck), head: add(sh, td, SEG.neck + SEG.head) };
    var front = !!p.front;
    ["N", "F"].forEach(function (s, i) {
      var k = s === "N" ? 1 : -1;
      var hipS = front ? add(p.hip, perp, 9 * k) : p.hip;
      var shS = front ? add(sh, perp, 15 * k) : sh;
      var leg = ik(hipS, p.ank[i], SEG.thigh, SEG.shin, (p.knee || ["f", "f"])[i]);
      o["hip" + s] = hipS; o["knee" + s] = leg[0]; o["ank" + s] = leg[1];
      o["toe" + s] = add(leg[1], norm(vec((p.toe || ["f", "f"])[i])), SEG.foot);
      o["sh" + s] = shS;
      if (p.elb && p.elb[i]) { o["elb" + s] = p.elb[i]; o["hand" + s] = p.hand[i]; }
      else {
        var arm = ik(shS, p.hand[i], SEG.upper, SEG.fore, (p.elbow || ["b", "b"])[i]);
        o["elb" + s] = arm[0]; o["hand" + s] = arm[1];
      }
    });
    return o;
  }

  /* Interpolação de poses (números e vetores; dicas em texto trocam na metade). */
  function prep(p) {
    var q = JSON.parse(JSON.stringify(p));
    q.toe = (q.toe || ["f", "f"]).map(function (h) { return norm(vec(h)).slice(); });
    return q;
  }
  function lerp(a, b, t) {
    if (typeof a === "number") return a + (b - a) * t;
    if (Array.isArray(a)) return a.map(function (v, i) { return lerp(v, b[i], t); });
    if (a && typeof a === "object") {
      var o = {};
      Object.keys(a).forEach(function (k) { o[k] = (b && k in b) ? lerp(a[k], b[k], t) : a[k]; });
      return o;
    }
    return t < 0.5 ? a : b;
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  /* ---------- Biblioteca de animações ---------- */
  var SEQ = {
    desce: [["A", 0.5, "Prepare"], ["AB", 2.5, "Desce 2–3 s"], ["B", 1, "Pausa 1 s alongado"], ["BA", 1, "Sobe firme"]],
    sobe: [["A", 1, "Pausa alongado"], ["AB", 1, "Sobe firme"], ["B", 1, "Segura 1 s"], ["BA", 3, "Desce 3 s"]],
    lenta: [["A", 0.6, "Prepare"], ["AB", 3, "Puxa 3 s"], ["B", 0.6, "Segura"], ["BA", 3, "Volta 3 s resistindo"]],
    panturrilha: [["A", 2, "Pausa 2 s alongado"], ["AB", 1, "Sobe máximo"], ["B", 1, "Segura 1 s"], ["BA", 2, "Desce 2 s"]],
    estende: [["A", 0.6, "Lombar colada"], ["AB", 3, "Estende 3 s"], ["B", 0.5, "Pausa"], ["BA", 1.5, "Volta"]],
    tibial: [["A", 0.4, "Prepare"], ["AB", 0.8, "Pontas para cima"], ["B", 0.6, "Segura"], ["BA", 1.5, "Desce devagar"]],
    alterna: [["A", 0.32, "Ritmo forte"], ["AB", 0.3, "Ritmo forte"], ["B", 0.32, "Ritmo forte"], ["BA", 0.3, "Ritmo forte"]],
    salto: [["A", 0.7, "Agache e prepare"], ["AB", 0.22, "Salta!"], ["B", 0.35, "No ar"], ["BA", 0.35, "Aterrisse macio"]],
    segura: [["B", 4, "Segure firme — respire"]]
  };

  var A = {
    agachamento: { seq: "desce",
      a: { hip: [128, 118], torso: 5, ank: [[132, 198], [127, 198]], knee: ["f", "f"], toe: ["f", "f"], hand: [[186, 70], [182, 72]], elbow: ["d", "d"] },
      b: { hip: [112, 170], torso: 38, ank: [[132, 198], [127, 198]], knee: ["f", "f"], toe: ["f", "f"], hand: [[198, 126], [194, 128]], elbow: ["d", "d"] } },
    pistol: { seq: "desce",
      a: { hip: [126, 118], torso: 5, ank: [[130, 198], [166, 184]], knee: ["f", "u"], toe: ["f", "fu"], hand: [[184, 70], [180, 72]], elbow: ["d", "d"] },
      b: { hip: [110, 172], torso: 40, ank: [[130, 198], [190, 170]], knee: ["f", "u"], toe: ["f", "u"], hand: [[200, 124], [196, 126]], elbow: ["d", "d"] } },
    afundo: { seq: "desce",
      a: { hip: [120, 138], torso: 5, ank: [[160, 198], [72, 189]], knee: ["f", "d"], toe: ["f", "fd"], hand: [[128, 140], [122, 140]], elbow: ["b", "b"] },
      b: { hip: [116, 155.5], torso: 10, ank: [[160, 198], [72, 189]], knee: ["f", "d"], toe: ["f", "fd"], hand: [[130, 158], [124, 158]], elbow: ["b", "b"] } },
    nordico: { seq: "desce",
      a: { hip: [110, 154], torso: 0, ank: [[70, 197], [66, 197]], knee: ["f", "f"], toe: ["b", "b"], hand: [[120, 110], [116, 112]], elbow: ["d", "d"] },
      b: { hip: [80.3, 166.3], torso: -45, ank: [[70, 197], [66, 197]], knee: ["f", "f"], toe: ["b", "b"], hand: [[52, 136], [48, 138]], elbow: ["d", "d"] } },
    sissy: { seq: "desce",
      a: { hip: [126, 112], torso: -5, ank: [[130, 190], [126, 190]], knee: ["f", "f"], toe: ["fd", "fd"], hand: [[176, 62], [172, 64]], elbow: ["d", "d"] },
      b: { hip: [127.7, 135.1], torso: -50, ank: [[130, 190], [126, 190]], knee: ["f", "f"], toe: ["fd", "fd"], hand: [[140, 96], [136, 98]], elbow: ["d", "d"] } },
    viuva: { seq: "sobe",
      a: { hip: [150, 190], torso: -90, ank: [[205, 198], [201, 198]], knee: ["u", "u"], toe: ["f", "f"], hand: [[126, 170], [124, 172]], elbow: ["d", "d"] },
      b: { hip: [150, 190], torso: -65, ank: [[205, 198], [201, 198]], knee: ["u", "u"], toe: ["f", "f"], hand: [[130, 168], [128, 170]], elbow: ["d", "d"] } },
    ytw: { seq: "sobe",
      a: { hip: [150, 190], torso: -90, ank: [[228, 194], [230, 194]], knee: ["d", "d"], toe: ["f", "f"], hand: [[42, 196], [46, 196]], elbow: ["u", "u"] },
      b: { hip: [150, 190], torso: -90, ank: [[228, 194], [230, 194]], knee: ["d", "d"], toe: ["f", "f"], hand: [[44, 176], [48, 178]], elbow: ["u", "u"] } },
    remada: { seq: "lenta",
      a: { hip: [110, 188], torso: -4, ank: [[168, 197], [192, 195]], knee: ["u", "u"], toe: ["f", "u"], hand: [[139, 172], [86, 192]], elbow: ["d", "b"] },
      b: { hip: [110, 188], torso: 2, ank: [[136, 197], [192, 195]], knee: ["u", "u"], toe: ["f", "u"], hand: [[131, 166], [86, 192]], elbow: ["b", "b"] } },
    flexao: { seq: "desce",
      a: { hip: [128.6, 158.8], torso: 69, ank: [[52, 188], [50, 188]], knee: ["u", "u"], toe: ["d", "d"], hand: [[178, 198], [174, 198]], elbow: ["b", "b"] },
      b: { hip: [133.8, 182], torso: 86, ank: [[52, 188], [50, 188]], knee: ["u", "u"], toe: ["d", "d"], hand: [[178, 198], [174, 198]], elbow: ["b", "b"] } },
    pike: { seq: "desce",
      a: { hip: [125, 116], torso: 125, ank: [[100, 196], [96, 196]], knee: ["f", "f"], toe: ["f", "f"], hand: [[160, 198], [156, 198]], elbow: ["b", "b"] },
      b: { hip: [126, 118], torso: 140, ank: [[100, 196], [96, 196]], knee: ["f", "f"], toe: ["f", "f"], hand: [[160, 198], [156, 198]], elbow: ["b", "b"] } },
    paradaMao: { seq: "desce", wall: 200,
      a: { hip: [172, 86], torso: 177, ank: [[193, 10], [191, 12]], knee: ["f", "f"], toe: ["u", "u"], hand: [[178, 198], [174, 198]], elbow: ["b", "b"] },
      b: { hip: [172, 118], torso: 178, ank: [[193, 42], [191, 44]], knee: ["f", "f"], toe: ["u", "u"], hand: [[178, 198], [174, 198]], elbow: ["b", "b"] } },
    ponte: { seq: "sobe",
      a: { hip: [144, 190], torso: -90, ank: [[190, 198], [186, 198]], knee: ["u", "u"], toe: ["f", "f"], hand: [[146, 197], [142, 197]], elbow: ["u", "u"] },
      b: { hip: [146, 156], torso: -118, ank: [[190, 198], [186, 198]], knee: ["u", "u"], toe: ["f", "f"], hand: [[146, 197], [142, 197]], elbow: ["u", "u"] } },
    stiff: { seq: "desce",
      a: { hip: [128, 118], torso: 0, ank: [[130, 198], [124, 192]], knee: ["f", "f"], toe: ["f", "f"], hand: [[132, 122], [128, 122]], elbow: ["b", "b"] },
      b: { hip: [116, 124], torso: 80, ank: [[130, 198], [38, 128]], knee: ["f", "d"], toe: ["f", "d"], hand: [[172, 172], [168, 172]], elbow: ["b", "b"] } },
    ponteIsquio: { seq: "sobe",
      a: { hip: [140, 190], torso: -90, ank: [[220, 195], [216, 195]], knee: ["u", "u"], toe: ["u", "u"], hand: [[140, 197], [136, 197]], elbow: ["u", "u"] },
      b: { hip: [146, 168], torso: -108, ank: [[220, 195], [216, 195]], knee: ["u", "u"], toe: ["u", "u"], hand: [[140, 197], [136, 197]], elbow: ["u", "u"] } },
    lateralParede: { seq: "sobe", wall: 176, vista: "frente",
      a: { front: true, hip: [139.3, 119.5], torso: 11, ank: [[132, 198], [116, 198]], knee: ["f", "b"], toe: ["f", "b"], elb: [[170, 97], [130, 93]], hand: [[170, 91], [128, 120]] },
      b: { front: true, hip: [134, 118], torso: 0, ank: [[132, 198], [116, 198]], knee: ["f", "b"], toe: ["f", "b"], elb: [[168, 88], [120, 92]], hand: [[168, 82], [118, 120]] } },
    posteriorParede: { seq: "sobe", wall: 58,
      a: { hip: [89.3, 120.7], torso: -15, ank: [[110, 198], [106, 198]], knee: ["f", "f"], toe: ["f", "f"], elb: [[64, 72], [66, 74]], hand: [[64, 52], [66, 54]] },
      b: { hip: [110, 118], torso: 0, ank: [[110, 198], [106, 198]], knee: ["f", "f"], toe: ["f", "f"], elb: [[86, 68], [88, 70]], hand: [[86, 48], [88, 50]] } },
    roscaPerna: { seq: "sobe", wall: 90,
      a: { hip: [102, 120], torso: 0, ank: [[144, 160], [102, 198]], knee: ["u", "f"], toe: ["fd", "f"], hand: [[120, 122], [117, 123]], elbow: ["d", "d"] },
      b: { hip: [102, 120], torso: 0, ank: [[130, 128], [102, 198]], knee: ["u", "f"], toe: ["fd", "f"], hand: [[116, 108], [113, 109]], elbow: ["d", "d"] } },
    prancha: { seq: "segura",
      a: { hip: [128.6, 158.8], torso: 69, ank: [[52, 188], [50, 188]], knee: ["u", "u"], toe: ["d", "d"], hand: [[178, 198], [174, 198]], elbow: ["b", "b"] },
      b: { hip: [128.6, 158.8], torso: 69, ank: [[52, 188], [50, 188]], knee: ["u", "u"], toe: ["d", "d"], hand: [[178, 198], [174, 198]], elbow: ["b", "b"] } },
    pescoco: { seq: "segura",
      a: { hip: [128, 118], torso: 0, ank: [[130, 198], [126, 198]], knee: ["f", "f"], toe: ["f", "f"], hand: [[141, 48], [126, 120]], elbow: ["d", "b"] },
      b: { hip: [128, 118], torso: 0, ank: [[130, 198], [126, 198]], knee: ["f", "f"], toe: ["f", "f"], hand: [[141, 48], [126, 120]], elbow: ["d", "b"] } },
    deadbug: { seq: "estende",
      a: { hip: [150, 190], torso: -90, ank: [[188, 150], [188, 150]], knee: ["u", "u"], toe: ["f", "f"], hand: [[96, 136], [98, 136]], elbow: ["b", "b"] },
      b: { hip: [150, 190], torso: -90, ank: [[188, 150], [228, 182]], knee: ["u", "u"], toe: ["f", "f"], hand: [[44, 180], [98, 136]], elbow: ["u", "b"] } },
    canoa: { seq: "segura",
      a: { hip: [150, 192], torso: -82, ank: [[228, 174], [230, 176]], knee: ["u", "u"], toe: ["f", "f"], hand: [[42, 172], [44, 174]], elbow: ["u", "u"] },
      b: { hip: [150, 192], torso: -82, ank: [[228, 174], [230, 176]], knee: ["u", "u"], toe: ["f", "f"], hand: [[42, 172], [44, 174]], elbow: ["u", "u"] } },
    pranchaLateral: { seq: "segura", vista: "frente",
      a: { front: true, hip: [118, 170], torso: 70, ank: [[40, 196], [42, 186]], knee: ["d", "u"], toe: ["b", "b"], elb: [[174, 196], [136, 126]], hand: [[178, 193], [122, 152]] },
      b: { front: true, hip: [118, 170], torso: 70, ank: [[40, 196], [42, 186]], knee: ["d", "u"], toe: ["b", "b"], elb: [[174, 196], [136, 126]], hand: [[178, 193], [122, 152]] } },
    elevacaoPernas: { seq: "sobe",
      a: { hip: [150, 190], torso: -90, ank: [[230, 192], [232, 193]], knee: ["u", "u"], toe: ["f", "f"], hand: [[146, 197], [142, 197]], elbow: ["u", "u"] },
      b: { hip: [150, 188], torso: -90, ank: [[156, 110], [158, 112]], knee: ["f", "f"], toe: ["u", "u"], hand: [[146, 197], [142, 197]], elbow: ["u", "u"] } },
    panturrilha: { seq: "panturrilha", wall: 198,
      a: { hip: [147.4, 122.8], torso: 20, ank: [[120, 198], [118, 198]], knee: ["f", "f"], toe: ["f", "f"], hand: [[192, 84], [190, 86]], elbow: ["d", "d"] },
      b: { hip: [146.7, 111.9], torso: 18, ank: [[124, 188], [122, 188]], knee: ["f", "f"], toe: ["fd", "fd"], hand: [[192, 84], [190, 86]], elbow: ["d", "d"] } },
    soleo: { seq: "panturrilha", wall: 198,
      a: { hip: [124, 130], torso: 8, ank: [[132, 198], [130, 198]], knee: ["f", "f"], toe: ["f", "f"], hand: [[186, 92], [184, 94]], elbow: ["d", "d"] },
      b: { hip: [127, 120], torso: 8, ank: [[134, 188], [132, 188]], knee: ["f", "f"], toe: ["fd", "fd"], hand: [[186, 92], [184, 94]], elbow: ["d", "d"] } },
    tibial: { seq: "tibial", wall: 84,
      a: { hip: [98, 124], torso: -12, ank: [[130, 198], [127, 198]], knee: ["f", "f"], toe: ["f", "f"], hand: [[92, 126], [90, 127]], elbow: ["b", "b"] },
      b: { hip: [98, 124], torso: -12, ank: [[130, 198], [127, 198]], knee: ["f", "f"], toe: ["fu", "fu"], hand: [[92, 126], [90, 127]], elbow: ["b", "b"] } },
    joelhoAlto: { seq: "alterna",
      a: { hip: [128, 116], torso: 4, ank: [[156, 152], [127, 198]], knee: ["u", "f"], toe: ["fd", "f"], hand: [[112, 118], [160, 90]], elbow: ["b", "d"] },
      b: { hip: [128, 116], torso: 4, ank: [[127, 198], [156, 152]], knee: ["f", "u"], toe: ["f", "fd"], hand: [[160, 90], [112, 118]], elbow: ["d", "b"] } },
    salto: { seq: "salto",
      a: { hip: [118, 152], torso: 30, ank: [[132, 198], [128, 198]], knee: ["f", "f"], toe: ["f", "f"], hand: [[110, 150], [106, 150]], elbow: ["b", "b"] },
      b: { hip: [128, 100], torso: 0, ank: [[132, 178], [128, 178]], knee: ["f", "f"], toe: ["fd", "fd"], hand: [[170, 10], [166, 12]], elbow: ["d", "d"] } },
    agachamentoFundo: { seq: "segura",
      a: { hip: [112, 172], torso: 34, ank: [[132, 198], [127, 198]], knee: ["f", "f"], toe: ["f", "f"], hand: [[170, 150], [166, 152]], elbow: ["d", "d"] },
      b: { hip: [112, 172], torso: 34, ank: [[132, 198], [127, 198]], knee: ["f", "f"], toe: ["f", "f"], hand: [[170, 150], [166, 152]], elbow: ["d", "d"] } }
  };

  /* Exercício + nível → animação */
  function chave(id, nivel) {
    var n = nivel || 1;
    switch (id) {
      case "1A": return n <= 3 ? "agachamento" : "pistol";
      case "1B": return "afundo";
      case "1C": return n % 2 === 1 ? "nordico" : "sissy";
      case "2A": return "viuva";
      case "2B": return "remada";
      case "2C": return n === 1 ? "ytw" : "viuva";
      case "3A": case "3C": return "flexao";
      case "3B": return n <= 3 ? "pike" : "paradaMao";
      case "4A": return "ponte";
      case "4B": return "stiff";
      case "4C": return "ponteIsquio";
      case "5A": case "5C": return "lateralParede";
      case "5B": return "posteriorParede";
      case "6A": case "6C": return "roscaPerna";
      case "6B1": return n <= 2 ? "prancha" : "flexao";
      case "6B2": return "pescoco";
      case "7A": return n <= 2 ? "deadbug" : "canoa";
      case "7B": return "pranchaLateral";
      case "7C": return "elevacaoPernas";
      case "8A": case "8C": return "panturrilha";
      case "8B1": return "soleo";
      case "8B2": case "8C2": return "tibial";
      case "faiscaA": case "faiscaC": return "joelhoAlto";
      case "faiscaB": return "salto";
      case "selo0": return "agachamentoFundo";
      default: return null;
    }
  }

  /* ---------- Renderização ---------- */
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }

  function Figura(container, key, opts) {
    this.c = container;
    this.opts = opts || {};
    this.set(key);
  }

  Figura.prototype.set = function (key) {
    this.key = key;
    this.def = A[key];
    this.c.innerHTML = "";
    if (!this.def) return;
    this.seq = SEQ[this.def.seq];
    this.total = this.seq.reduce(function (s, p) { return s + p[1]; }, 0);
    this.pa = prep(this.def.a);
    this.pb = prep(this.def.b);
    var svg = el("svg", { viewBox: "0 0 260 220", class: "fig-svg", role: "img", "aria-hidden": "true" });
    el("line", { x1: 4, y1: GROUND + 1, x2: 256, y2: GROUND + 1, class: "fig-chao" }, svg);
    if (this.def.wall) el("line", { x1: this.def.wall, y1: 0, x2: this.def.wall, y2: GROUND + 1, class: "fig-parede" }, svg);
    var gF = el("g", { class: "fig-longe" }, svg), gT = el("g", { class: "fig-tronco" }, svg), gN = el("g", { class: "fig-perto" }, svg);
    var mk = function (g) { var o = {}; ["coxa", "canela", "pe", "braco", "antebraco"].forEach(function (n) { o[n] = el("line", {}, g); }); return o; };
    this.F = mk(gF);
    this.T = { tronco: el("line", {}, gT), cabeca: el("circle", { r: SEG.head }, gT) };
    this.N = mk(gN);
    this.svg = svg;
    this.c.appendChild(svg);
    this.fase = -1;
    this.desenhar(this.def.seq === "segura" ? this.pb : this.pa);
  };

  function ln(l, a, b) {
    l.setAttribute("x1", a[0].toFixed(1)); l.setAttribute("y1", a[1].toFixed(1));
    l.setAttribute("x2", b[0].toFixed(1)); l.setAttribute("y2", b[1].toFixed(1));
  }

  Figura.prototype.desenhar = function (pose) {
    var o = solve(pose), self = this;
    [["N", this.N], ["F", this.F]].forEach(function (par) {
      var s = par[0], g = par[1];
      ln(g.coxa, o["hip" + s], o["knee" + s]);
      ln(g.canela, o["knee" + s], o["ank" + s]);
      ln(g.pe, o["ank" + s], o["toe" + s]);
      ln(g.braco, o["sh" + s], o["elb" + s]);
      ln(g.antebraco, o["elb" + s], o["hand" + s]);
    });
    ln(this.T.tronco, o.hip, o.neck);
    this.T.cabeca.setAttribute("cx", o.head[0].toFixed(1));
    this.T.cabeca.setAttribute("cy", o.head[1].toFixed(1));
    void self;
  };

  /* Avança a animação para o tempo t (s). Retorna o índice e o rótulo da fase. */
  Figura.prototype.quadro = function (t) {
    if (!this.def) return null;
    var tt = t % this.total, acc = 0;
    for (var i = 0; i < this.seq.length; i++) {
      var ph = this.seq[i];
      if (tt < acc + ph[1] || i === this.seq.length - 1) {
        var k = Math.min(1, (tt - acc) / ph[1]);
        var pose = ph[0] === "A" ? this.pa : ph[0] === "B" ? this.pb
          : ph[0] === "AB" ? lerp(this.pa, this.pb, ease(k)) : lerp(this.pb, this.pa, ease(k));
        this.desenhar(pose);
        if (i !== this.fase) {
          this.fase = i;
          if (this.opts.onFase) this.opts.onFase(i, ph[2], ph[0], ph[1]);
        }
        return { i: i, rotulo: ph[2], progresso: k };
      }
      acc += ph[1];
    }
    return null;
  };

  /* ---------- Gerenciador: anima só o que está visível ---------- */
  /* Os bonecos são conteúdo instrutivo: animam mesmo com "reduzir movimento"; o app permite desligar. */
  var ativos = new Set(), raf = 0, t0 = 0, estatico = false;
  var io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.target.__fig) en.target.__fig.visivel = en.isIntersecting; });
  }) : null;

  function loop(ts) {
    if (!t0) t0 = ts;
    ativos.forEach(function (f) {
      if (!f.c.isConnected) { ativos.delete(f); if (io) io.unobserve(f.c); return; }
      if (f.visivel === false || f.pausada) return;
      var r = f.quadro((ts - (f.inicio || t0)) / 1000);
      if (r && f.opts.onTick) f.opts.onTick(r);
    });
    raf = ativos.size ? requestAnimationFrame(loop) : 0;
  }

  function montar(container, key, opts) {
    if (container.__fig) { ativos.delete(container.__fig); if (io) io.unobserve(container); }
    var f = new Figura(container, key, opts);
    container.__fig = f;
    if (!f.def) return f;
    if (estatico && !(opts && opts.forcarAnimacao)) { f.desenhar(f.pb); return f; }
    f.inicio = (typeof performance !== "undefined" ? performance.now() : 0);
    ativos.add(f);
    if (io) io.observe(container);
    if (!raf) raf = requestAnimationFrame(loop);
    return f;
  }

  function parar(container) {
    if (container && container.__fig) { ativos.delete(container.__fig); container.__fig.pausada = true; }
  }

  root.LASER_FIG = { montar: montar, parar: parar, chave: chave, ANIM: A, SEQ: SEQ, solve: solve, estatico: function (v) { estatico = !!v; } };
})(typeof globalThis !== "undefined" ? globalThis : this);
