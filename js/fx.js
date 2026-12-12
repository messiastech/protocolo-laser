/* Protocolo LASER — efeitos: bipes (Web Audio), voz (Web Speech), vibração e tela acesa (Wake Lock).
   Tudo é opcional e falha em silêncio quando o navegador não suporta. */
(function (root) {
  "use strict";
  var ctx = null, ajustes = function () { return {}; }, voz = null, lock = null, querAcesa = false;

  function audio() {
    try {
      if (!ctx) {
        var AC = root.AudioContext || root.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }

  function bipe(freq, dur, vol) {
    if (!ajustes().som) return;
    var a = audio();
    if (!a) return;
    try {
      var o = a.createOscillator(), g = a.createGain(), t = a.currentTime, d = dur || 0.15;
      o.type = "sine";
      o.frequency.value = freq || 880;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.25, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + d + 0.03);
    } catch (e) { /* sem som */ }
  }

  function vibrar(p) {
    if (!ajustes().vibrar || !root.navigator || !navigator.vibrate) return;
    try { navigator.vibrate(p); } catch (e) { /* */ }
  }

  function escolherVoz() {
    try {
      var vs = speechSynthesis.getVoices();
      voz = vs.filter(function (v) { return /pt[-_]BR/i.test(v.lang); })[0] || vs.filter(function (v) { return /^pt/i.test(v.lang); })[0] || null;
    } catch (e) { voz = null; }
  }
  if (root.speechSynthesis) {
    escolherVoz();
    try { speechSynthesis.addEventListener("voiceschanged", escolherVoz); } catch (e) { /* */ }
  }

  function falar(txt, interromper) {
    if (!ajustes().voz || !root.speechSynthesis || !txt) return;
    try {
      if (interromper !== false) speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(txt);
      u.lang = "pt-BR";
      if (voz) u.voice = voz;
      u.rate = 1.05;
      speechSynthesis.speak(u);
    } catch (e) { /* sem voz */ }
  }

  async function aplicarLock() {
    try {
      if (querAcesa && !lock && "wakeLock" in navigator && document.visibilityState === "visible") {
        lock = await navigator.wakeLock.request("screen");
        lock.addEventListener("release", function () { lock = null; });
      } else if (!querAcesa && lock) {
        var l = lock; lock = null; await l.release();
      }
    } catch (e) { lock = null; }
  }
  if (root.document) document.addEventListener("visibilitychange", aplicarLock);

  root.LASER_FX = {
    configurar: function (fn) { ajustes = fn; },
    desbloquear: function () { audio(); },
    bipe: bipe,
    vibrar: vibrar,
    falar: falar,
    temVoz: function () { return !!root.speechSynthesis; },
    manterAcesa: function (on) { querAcesa = !!on; return aplicarLock(); },
    contagem: function () { bipe(523, 0.09, 0.16); },
    fimDescanso: function () { bipe(659, 0.12); setTimeout(function () { bipe(988, 0.22); }, 170); vibrar([120, 60, 120]); },
    concluido: function () { [523, 659, 784, 1047].forEach(function (f, i) { setTimeout(function () { bipe(f, 0.16, 0.2); }, i * 130); }); vibrar([60, 40, 60, 40, 160]); },
    /* metrônomo da cadência: tom diferente por fase */
    fase: function (tipo) {
      if (tipo === "AB") bipe(440, 0.07, 0.14);
      else if (tipo === "B") bipe(587, 0.07, 0.14);
      else if (tipo === "BA") bipe(880, 0.07, 0.14);
    }
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
