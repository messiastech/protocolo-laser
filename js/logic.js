/* Protocolo LASER — lógica pura (sem DOM). Roda no navegador e no Node (testes). */
(function (root) {
  "use strict";
  var P = root.PROTOCOLO || (typeof require !== "undefined" ? require("./data.js") : null);
  var DIA = 86400000;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  /* ---------- Estado ---------- */
  function estadoInicial() {
    var niveis = {};
    Object.keys(P.exercicios).forEach(function (id) {
      if (!P.exercicios[id].compartilhaNivelCom) niveis[id] = { nivel: 1, intens: 0 };
    });
    return {
      schema: 1,
      onboarding: false,
      proxima: P.ordemSessoes[0],
      sessoesConcluidas: 0,
      faseManual: null,
      niveis: niveis,
      historico: [],
      testes: [],
      flags: { reentrada: false, descidaTemporaria: 0, moido: 0, sessaoEmAndamento: null, faltaAvaliada: null },
      ajustes: {
        tema: "escuro", som: true, vibrar: true, voz: true, cadencia: false, animar: true,
        descansoSeg: P.descanso.padraoSeg, descansoPesadoSeg: P.descanso.pesadoSeg
      }
    };
  }

  function migrar(s) {
    var base = estadoInicial();
    if (!s || typeof s !== "object") return base;
    var out = Object.assign({}, base, s);
    out.flags = Object.assign({}, base.flags, s.flags || {});
    out.ajustes = Object.assign({}, base.ajustes, s.ajustes || {});
    out.niveis = Object.assign({}, base.niveis, s.niveis || {});
    if (!Array.isArray(out.historico)) out.historico = [];
    if (!Array.isArray(out.testes)) out.testes = [];
    if (P.ordemSessoes.indexOf(out.proxima) < 0) out.proxima = P.ordemSessoes[0];
    out.schema = 1;
    return out;
  }

  function validarBackup(obj) {
    return !!(obj && typeof obj === "object" && obj.schema && obj.niveis && typeof obj.niveis === "object");
  }

  /* ---------- Exercícios e níveis ---------- */
  function refId(id) {
    var e = P.exercicios[id];
    return e && e.compartilhaNivelCom ? e.compartilhaNivelCom : id;
  }

  function exDados(id) {
    var e = P.exercicios[id];
    if (!e) return null;
    var base = e.compartilhaNivelCom ? P.exercicios[e.compartilhaNivelCom] : e;
    var lista = e.niveisDe ? P.exercicios[e.niveisDe].niveis : base.niveis;
    var proprio = e.compartilhaNivelCom ? {} : e;
    return Object.assign({}, base, proprio, { id: id, ref: refId(id), niveis: lista, nome: e.nome, slot: e.slot });
  }

  function infoNivel(state, id) {
    var d = exDados(id);
    var reg = state.niveis[d.ref] || { nivel: 1, intens: 0 };
    var total = d.niveis.length;
    var salvo = Math.min(Math.max(1, reg.nivel | 0), total);
    var temp = state.flags && state.flags.descidaTemporaria > 0 ? 1 : 0;
    var usado = Math.max(1, salvo - temp);
    var n = d.niveis[usado - 1];
    return {
      id: id, ref: d.ref, dados: d, total: total,
      nivelSalvo: salvo, nivel: usado, temporario: usado !== salvo,
      intens: temp ? 0 : (reg.intens || 0),
      nomeNivel: n.nome,
      faixa: n.faixa || d.faixa || null,
      medida: n.medida || d.medida,
      porLado: !!n.porLado,
      pesado: !!d.pesado,
      subirManual: !!d.subirManual
    };
  }

  function idsComNivel() { return Object.keys(P.exercicios).filter(function (id) { return !P.exercicios[id].compartilhaNivelCom; }); }

  /* ---------- Fase, fila, datas ---------- */
  function fase(state) {
    if (state.faseManual) return state.faseManual;
    return state.sessoesConcluidas < P.fases.adaptacao.ateSessao ? "adaptacao" : "escultura";
  }

  function proximaDe(id) {
    var o = P.ordemSessoes;
    return o[(o.indexOf(id) + 1) % o.length];
  }

  function diaLocal(iso) {
    var d = new Date(iso);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  }
  function diasEntre(aISO, bISO) { return Math.round((diaLocal(bISO) - diaLocal(aISO)) / DIA); }

  function ultimaSessao(state) { var h = state.historico; return h.length ? h[h.length - 1] : null; }

  /* Dias SEM treinar entre a última sessão e hoje (ontem = 0). */
  function avaliarFaltas(state, agora) {
    var u = ultimaSessao(state);
    if (!u) return { dias: null, acao: "nada", sessaoRef: null };
    var gap = Math.max(0, diasEntre(u.data, agora) - 1);
    var acao = gap <= P.faltas[0].ateDias ? "nada" : (gap <= P.faltas[1].ateDias ? "reentrada" : "descer");
    return { dias: gap, acao: acao, sessaoRef: u.id };
  }

  function treinouHoje(state, agora) {
    var u = ultimaSessao(state);
    return !!u && diasEntre(u.data, agora) === 0;
  }

  /* ---------- Plano da sessão ---------- */
  function idxTodos(arr) { return arr.map(function (_, i) { return i; }); }

  function planoSessao(state, sessaoId, versao) {
    var s = P.sessoes[sessaoId], v = P.versoes[versao], f = fase(state), F = P.fases[f];
    var reentrada = !!state.flags.reentrada;
    var moido = state.flags.moido > 0;
    var blocos = v.blocos.map(function (nb) {
      var series = v.series === "fase" ? F.series[nb - 1] : v.series;
      if (reentrada) series = Math.min(series, 2);
      return { n: nb, itens: s.blocos[nb - 1].slice(), series: series };
    });
    var rir = versao === "minima" ? P.versoes.minima.alvo : ((reentrada || moido) ? "3" : F.rir);
    return {
      sessao: sessaoId, nome: s.nome, versao: versao, fase: f, blocos: blocos,
      aquecimento: v.aquecimento === "todos" ? idxTodos(P.aquecimento) : v.aquecimento.slice(),
      faisca: v.faisca, faiscaId: s.faisca,
      selo: v.selo === "todos" ? idxTodos(P.selo) : v.selo.slice(),
      rir: rir, reentrada: reentrada
    };
  }

  function passos(plano) {
    var out = [];
    if (plano.aquecimento.length) out.push({ tipo: "aquec", itens: plano.aquecimento });
    plano.blocos.forEach(function (b) {
      for (var s = 1; s <= b.series; s++) {
        b.itens.forEach(function (id, i) {
          out.push({ tipo: "serie", ex: id, serie: s, de: b.series, bloco: b.n, pos: i, nItens: b.itens.length });
        });
      }
    });
    if (plano.faisca === "sim" || plano.faisca === "opcional") out.push({ tipo: "faisca", id: plano.faiscaId, opcional: plano.faisca === "opcional" });
    if (plano.selo.length) out.push({ tipo: "selo", itens: plano.selo });
    out.push({ tipo: "resumo" });
    return out;
  }

  function seriesPlanejadas(plano) {
    var m = {};
    plano.blocos.forEach(function (b) { b.itens.forEach(function (id) { m[id] = b.series; }); });
    return m;
  }

  function blocosConcluidos(plano, registros) {
    var cont = {};
    registros.forEach(function (r) { cont[r.ex] = (cont[r.ex] || 0) + 1; });
    return plano.blocos.filter(function (b) {
      return b.itens.every(function (id) { return (cont[id] || 0) >= b.series; });
    }).length;
  }

  /* Valor da mesma série na última vez em que o exercício (mesmo ref e nível) foi feito. */
  function ultimoValor(state, id, serie) {
    var ref = refId(id);
    for (var i = state.historico.length - 1; i >= 0; i--) {
      var ss = state.historico[i].series || [];
      for (var j = 0; j < ss.length; j++) {
        if (refId(ss[j].ex) === ref && ss[j].serie === serie && !ss[j].pulada) return ss[j];
      }
    }
    return null;
  }

  /* ---------- Conclusão e progressão ---------- */
  function concluir(state, sessao, agoraISO) {
    var st = clone(state);
    var mudancas = [];
    var planejadas = seriesPlanejadas(sessao.plano);
    var porEx = {};
    (sessao.registros || []).forEach(function (r) { (porEx[r.ex] = porEx[r.ex] || []).push(r); });
    var emDescida = state.flags.descidaTemporaria > 0;

    Object.keys(planejadas).forEach(function (id) {
      var regs = porEx[id] || [];
      if (!regs.length) return;
      var info = infoNivel(state, id);
      var reg = Object.assign({ nivel: 1, intens: 0 }, st.niveis[info.ref]);
      var dor = regs.some(function (r) { return r.dor; });
      if (dor) {
        var antes = reg.nivel;
        reg.nivel = Math.max(1, reg.nivel - 1);
        reg.intens = 0;
        st.niveis[info.ref] = reg;
        mudancas.push({ ex: id, ref: info.ref, tipo: "desceu", de: antes, para: reg.nivel });
        return;
      }
      if (regs.length < planejadas[id]) return;
      if (info.subirManual || info.medida === "feito" || !info.faixa || emDescida) return;
      var topo = info.faixa[1];
      var todas = regs.every(function (r) { return Number(r.valor) >= topo; });
      if (!todas) return;
      if (reg.nivel < info.total) {
        var a = reg.nivel;
        reg.nivel += 1;
        reg.intens = 0;
        mudancas.push({ ex: id, ref: info.ref, tipo: "subiu", de: a, para: reg.nivel });
      } else if ((reg.intens || 0) < P.intensificadores.length - 1) {
        reg.intens = (reg.intens || 0) + 1;
        mudancas.push({ ex: id, ref: info.ref, tipo: "intens", para: reg.intens });
      }
      st.niveis[info.ref] = reg;
    });

    st.historico.push({
      id: uid(), data: agoraISO, sessao: sessao.plano.sessao, versao: sessao.plano.versao,
      duracaoSeg: Math.max(0, Math.round((Date.parse(agoraISO) - (sessao.inicio || Date.parse(agoraISO))) / 1000)),
      series: (sessao.registros || []).map(function (r) {
        return { ex: r.ex, nivel: r.nivel, serie: r.serie, valor: r.valor, medida: r.medida, dor: !!r.dor, pulada: !!r.pulada };
      }),
      mudancas: mudancas
    });
    st.sessoesConcluidas += 1;
    st.proxima = proximaDe(sessao.plano.sessao);
    st.flags.reentrada = false;
    if (st.flags.descidaTemporaria > 0) st.flags.descidaTemporaria -= 1;
    if (st.flags.moido > 0) st.flags.moido -= 1;
    st.flags.sessaoEmAndamento = null;
    return { estado: st, mudancas: mudancas };
  }

  function ajustarNivel(state, id, delta) {
    var st = clone(state);
    var info = infoNivel(state, id);
    var reg = Object.assign({ nivel: 1, intens: 0 }, st.niveis[info.ref]);
    reg.nivel = Math.min(info.total, Math.max(1, reg.nivel + delta));
    reg.intens = 0;
    st.niveis[info.ref] = reg;
    return st;
  }

  /* ---------- Painel / estatísticas ---------- */
  function ultimos28(state, agoraISO) {
    var rank = { completa: 3, expressa: 2, minima: 1 };
    var hoje = diaLocal(agoraISO);
    var dias = [];
    for (var i = 27; i >= 0; i--) dias.push({ t: hoje - i * DIA, versao: null });
    state.historico.forEach(function (h) {
      var idx = 27 - Math.round((hoje - diaLocal(h.data)) / DIA);
      if (idx >= 0 && idx < 28) {
        var atual = dias[idx].versao;
        if (!atual || rank[h.versao] > rank[atual]) dias[idx].versao = h.versao;
      }
    });
    return dias;
  }

  function sessoesNoPeriodo(state, agoraISO, nDias) {
    var hoje = diaLocal(agoraISO);
    return state.historico.filter(function (h) { return (hoje - diaLocal(h.data)) / DIA < nDias; }).length;
  }

  function testeDevido(state, agoraISO) {
    var t = state.testes;
    if (!t.length) return state.sessoesConcluidas >= P.fases.adaptacao.ateSessao;
    return diasEntre(t[t.length - 1].data, agoraISO) >= 28;
  }

  function vo2Cooper(m) { return m ? Math.round(((m - 504.9) / 44.73) * 10) / 10 : null; }
  function cinturaAltura(c, a) { return c && a ? Math.round((c / a) * 100) / 100 : null; }

  var API = {
    P: P, clone: clone, uid: uid, estadoInicial: estadoInicial, migrar: migrar, validarBackup: validarBackup,
    refId: refId, exDados: exDados, infoNivel: infoNivel, idsComNivel: idsComNivel,
    fase: fase, proximaDe: proximaDe, diasEntre: diasEntre, ultimaSessao: ultimaSessao,
    avaliarFaltas: avaliarFaltas, treinouHoje: treinouHoje,
    planoSessao: planoSessao, passos: passos, seriesPlanejadas: seriesPlanejadas,
    blocosConcluidos: blocosConcluidos, ultimoValor: ultimoValor,
    concluir: concluir, ajustarNivel: ajustarNivel,
    ultimos28: ultimos28, sessoesNoPeriodo: sessoesNoPeriodo, testeDevido: testeDevido,
    vo2Cooper: vo2Cooper, cinturaAltura: cinturaAltura
  };
  root.LASER = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof globalThis !== "undefined" ? globalThis : this);
