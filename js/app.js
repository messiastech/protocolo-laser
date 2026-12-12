/* Protocolo LASER — interface (SPA com rotas por hash, View Transitions, PWA). */
(() => {
  "use strict";
  const L = window.LASER, P = window.PROTOCOLO, FIG = window.LASER_FIG, FX = window.LASER_FX;
  const CHAVE = "laser.v1", VERSAO_APP = "1.0.1";
  const ORDEM_SLOTS = ["Joelho", "Puxar", "Empurrar", "Quadril", "Ombros", "Braços", "Core", "Panturrilha"];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const agoraISO = () => new Date().toISOString();
  const hojeYMD = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const reduzMov = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  let S = carregar();
  let timers = [];
  let instalarEvt = null;
  FX.configurar(() => S.ajustes);
  FIG.estatico(!S.ajustes.animar);

  /* ---------- Persistência ---------- */
  function carregar() {
    try { const raw = localStorage.getItem(CHAVE); return L.migrar(raw ? JSON.parse(raw) : null); }
    catch (e) { return L.estadoInicial(); }
  }
  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(S)); }
    catch (e) { toast("Não consegui salvar no aparelho (armazenamento cheio ou bloqueado)."); }
  }

  /* ---------- Utilidades de UI ---------- */
  function toast(msg, acao) {
    const t = $("#toast");
    t.innerHTML = `<span>${esc(msg)}</span>` + (acao ? `<button class="btn-link">${esc(acao.rotulo)}</button>` : "");
    t.classList.add("on");
    if (acao) t.querySelector("button").onclick = () => { t.classList.remove("on"); acao.fn(); };
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("on"), acao ? 10000 : 3500);
  }

  function dialogo({ titulo, texto, html, botoes }) {
    return new Promise((res) => {
      const d = $("#dlg");
      d.innerHTML = `<form method="dialog" class="dlg"><h2>${esc(titulo)}</h2>${texto ? `<p>${esc(texto)}</p>` : ""}${html || ""}
        <div class="dlg-acoes">${botoes.map((b, i) => `<button value="${i}" class="btn ${b.classe || "pri"}">${esc(b.rotulo)}</button>`).join("")}</div></form>`;
      d.returnValue = "";
      d.onclose = () => { const i = d.returnValue; res(i === "" ? null : (botoes[+i] || {}).valor ?? null); };
      d.showModal();
    });
  }

  function acoes(el, mapa) {
    el.onclick = (e) => {
      const b = e.target.closest("[data-acao]");
      if (b && el.contains(b) && mapa[b.dataset.acao]) { e.preventDefault(); mapa[b.dataset.acao](b, e); }
    };
  }

  function intervalo(fn, ms) { const id = setInterval(fn, ms); timers.push(id); return id; }
  function ir(rota) { if (location.hash !== "#/" + rota) location.hash = "#/" + rota; else render(); }
  function transicao(fn) {
    if (document.startViewTransition && !reduzMov()) document.startViewTransition(fn); else fn();
  }

  const exNome = (id) => P.exercicios[id].nome;
  const curto = (id) => exNome(id).split(/ — | \(/)[0];
  const unidade = (m) => (m === "seg" ? "s" : m === "reps" ? "reps" : "");
  const faixaTxt = (f, m) => (f ? `${f[0]}–${f[1]} ${unidade(m)}` : "feito");
  const fmtN = (n) => Number(n).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  const fmtTempo = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const dataBR = (iso) => new Date(iso.length === 10 ? iso + "T12:00:00" : iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });

  /* ---------- Roteador ---------- */
  const TELAS = { hoje: telaHoje, treino: telaTreino, niveis: telaNiveis, painel: telaPainel, guia: telaGuia, ajustes: telaAjustes, inicio: telaInicio };
  function rotaAtual() { const r = (location.hash.replace(/^#\/?/, "") || "hoje").split("/")[0]; return TELAS[r] ? r : "hoje"; }

  function render() {
    timers.forEach(clearInterval); timers = [];
    scrollTo(0, 0);
    let r = rotaAtual();
    if (!S.onboarding && r !== "inicio" && r !== "guia") { history.replaceState(null, "", "#/inicio"); r = "inicio"; }
    document.body.dataset.rota = r;
    $$(".nav a").forEach((a) => a.toggleAttribute("aria-current", a.dataset.rota === r));
    if (r !== "treino") FX.manterAcesa(false);
    const main = $("#app");
    main.onclick = null; main.oninput = null; main.onchange = null;
    TELAS[r](main);
  }

  /* =====================================================================
     HOJE
     ===================================================================== */
  function avaliarFaltas(now) {
    const f = L.avaliarFaltas(S, now);
    if (f.acao === "nada" || S.flags.faltaAvaliada === f.sessaoRef) return;
    if (f.acao === "reentrada") { S.flags.reentrada = true; S.flags.diasFora = f.dias; S.flags.faltaAvaliada = f.sessaoRef; salvar(); }
    else if (f.acao === "descer") { S.flags.ofertaDescida = f.dias; S.flags.faltaAvaliada = f.sessaoRef; salvar(); }
  }

  function bannerHoje(now) {
    const sess = S.flags.sessaoEmAndamento;
    if (sess) {
      const total = L.passos(sess.plano).length;
      return `<div class="banner destaque"><p><b>Sessão ${sess.plano.sessao} (${esc(P.versoes[sess.plano.versao].nome)}) em andamento</b> — passo ${sess.idx + 1} de ${total}.</p>
        <div class="banner-acoes"><button class="btn pri" data-acao="continuar">Continuar</button><button class="btn sec" data-acao="encerrarHoje">Encerrar</button></div></div>`;
    }
    if (S.flags.ofertaDescida) {
      return `<div class="banner"><p><b>Você ficou ${S.flags.ofertaDescida} dias sem treinar.</b> Nada se perdeu. Quer descer 1 nível em tudo por 4 sessões? A volta é bem mais rápida que o primeiro ganho.</p>
        <div class="banner-acoes"><button class="btn pri" data-acao="aceitarDescida">Descer por 4 sessões</button><button class="btn sec" data-acao="recusarDescida">Manter níveis</button></div></div>`;
    }
    if (S.flags.reentrada) return `<div class="banner"><p><b>Reentrada.</b> Você ficou ${S.flags.diasFora || "14+"} dias fora: hoje é 2 séries em tudo e RIR 3. Vale só para esta sessão.</p></div>`;
    if (S.flags.descidaTemporaria > 0) return `<div class="banner"><p><b>Descida temporária ativa:</b> 1 nível abaixo por mais ${S.flags.descidaTemporaria} sessão(ões).</p></div>`;
    if (S.flags.moido > 0) return `<div class="banner"><p><b>Modo recuperação:</b> prefira a versão Expressa com RIR 3 por mais ${S.flags.moido} sessão(ões).</p></div>`;
    if (L.testeDevido(S, now)) return `<div class="banner"><p><b>Hora do teste de longevidade.</b> A cada 4 semanas: flexões, sentar-levantar, equilíbrio, cintura.</p><div class="banner-acoes"><a class="btn pri" href="#/painel">Abrir painel</a></div></div>`;
    if (S.sessoesConcluidas >= P.fases.adaptacao.ateSessao && !S.flags.avisoFase && !S.faseManual) {
      return `<div class="banner"><p><b>Fase 2 — Escultura começou.</b> Agora são 3 séries nos blocos 1 e 2, RIR 1–2 e a última série de cada exercício pode ir até a falha técnica.</p><div class="banner-acoes"><button class="btn sec" data-acao="okFase">Entendi</button></div></div>`;
    }
    return "";
  }

  function telaHoje(main) {
    const now = agoraISO();
    avaliarFaltas(now);
    const id = S.proxima, s = P.sessoes[id], fase = L.fase(S), F = P.fases[fase];
    const dias = L.ultimos28(S, now);
    const subidas = S.historico.reduce((n, h) => n + (h.mudancas || []).filter((m) => m.tipo === "subiu").length, 0);
    const sugerida = S.flags.moido > 0 ? "expressa" : "completa";
    const desc = { completa: "4 blocos + Faísca + Selo", expressa: "Blocos 1 e 2 · 2 séries", minima: "1 série dos blocos 1 e 2" };
    main.innerHTML = `
      <section class="hero">
        <p class="eyebrow">Próxima da fila</p>
        <div class="hero-linha"><span class="letra" aria-hidden="true">${id}</span>
          <div><h1>Sessão ${id} — ${esc(s.nome)}</h1><p class="sub">${esc(F.nome)} · pare com ${esc(F.rir.split(";")[0])} reps sobrando</p></div></div>
        <ol class="chips">${s.blocos.map((b, i) => `<li><span class="bl">B${i + 1}</span>${b.map((e) => esc(curto(e))).join(" ⇄ ")}</li>`).join("")}</ol>
      </section>
      ${bannerHoje(now)}
      <section class="versoes" aria-label="Escolha a versão de hoje">
        ${["completa", "expressa", "minima"].map((v) => `<button class="versao ${v === sugerida ? "sugerida" : ""}" data-acao="iniciar" data-versao="${v}">
          <strong>${esc(P.versoes[v].nome)}</strong><span class="min">${esc(P.versoes[v].minutos)} min</span><small>${desc[v]}</small></button>`).join("")}
      </section>
      <section class="card">
        <div class="card-topo"><h2>Últimos 28 dias</h2><span class="nota">Faltas não quebram nada.</span></div>
        <div class="dias" role="img" aria-label="Sessões nos últimos 28 dias">${dias.map((d) => `<span class="dia ${d.versao || ""}" title="${new Date(d.t).toLocaleDateString("pt-BR", { timeZone: "UTC" })}${d.versao ? " · " + d.versao : ""}"></span>`).join("")}</div>
        <p class="legenda"><i class="dia completa"></i>Completa <i class="dia expressa"></i>Expressa <i class="dia minima"></i>Mínima</p>
      </section>
      <section class="stats">
        <div><b>${S.sessoesConcluidas}</b><span>sessões</span></div>
        <div><b>${L.sessoesNoPeriodo(S, now, 7)}</b><span>últimos 7 dias</span></div>
        <div><b>${subidas}</b><span>níveis subidos</span></div>
        <div><b>${fase === "adaptacao" ? 1 : 2}</b><span>fase</span></div>
      </section>
      <section class="links-hoje">
        <a class="btn sec" href="#/guia">Como funciona</a>
        <button class="btn-link" data-acao="moido">Estou moído</button>
      </section>`;
    acoes(main, {
      iniciar: (b) => iniciar(b.dataset.versao),
      continuar: () => ir("treino"),
      encerrarHoje: () => encerrarSessao(),
      aceitarDescida: () => { S.flags.descidaTemporaria = 4; S.flags.ofertaDescida = null; salvar(); toast("Descida de 1 nível por 4 sessões ativada."); render(); },
      recusarDescida: () => { S.flags.ofertaDescida = null; salvar(); render(); },
      okFase: () => { S.flags.avisoFase = true; salvar(); render(); },
      moido: async () => {
        const g = P.guia.find((x) => x.titulo === "Sinais de excesso");
        const r = await dialogo({ titulo: "Estou moído", texto: g.texto, botoes: [{ rotulo: "Ativar recuperação (3 sessões)", valor: "sim" }, { rotulo: "Cancelar", valor: null, classe: "sec" }] });
        if (r) { S.flags.moido = 3; salvar(); render(); }
      }
    });
  }

  async function iniciar(versao) {
    FX.desbloquear();
    if (S.flags.sessaoEmAndamento) {
      const r = await dialogo({ titulo: "Já existe uma sessão em andamento", texto: "Quer continuar a sessão aberta ou descartá-la e começar outra?", botoes: [{ rotulo: "Continuar a aberta", valor: "cont" }, { rotulo: "Descartar e começar", valor: "nova", classe: "perigo" }, { rotulo: "Cancelar", valor: null, classe: "sec" }] });
      if (r === "cont") return ir("treino");
      if (r !== "nova") return;
    } else if (L.treinouHoje(S, agoraISO())) {
      const r = await dialogo({ titulo: "Você já treinou hoje", texto: "Não precisa compensar faltas. Continuar mesmo assim?", botoes: [{ rotulo: "Treinar mesmo assim", valor: "sim" }, { rotulo: "Cancelar", valor: null, classe: "sec" }] });
      if (!r) return;
    }
    S.flags.sessaoEmAndamento = {
      plano: L.planoSessao(S, S.proxima, versao), idx: 0, registros: [], inicio: Date.now(),
      pular: {}, dorEx: {}, descanso: null, anunciado: -1, faiscaSim: false
    };
    salvar();
    ir("treino");
  }

  /* =====================================================================
     TREINO
     ===================================================================== */
  function ajustarIdx(sess, passos, i) {
    while (i < passos.length - 1 && passos[i].tipo === "serie" && sess.pular[passos[i].ex]) i++;
    return Math.min(i, passos.length - 1);
  }

  function rotuloPasso(p) {
    if (!p) return "";
    if (p.tipo === "aquec") return "Aquecimento";
    if (p.tipo === "serie") return `Bloco ${p.bloco} · ${curto(p.ex)} · série ${p.serie}/${p.de}`;
    if (p.tipo === "faisca") return `Faísca — ${P.faisca[p.id].nome}`;
    if (p.tipo === "selo") return "Selo";
    return "Resumo";
  }

  function avancar(sess, passos, de) {
    sess.idx = ajustarIdx(sess, passos, de + 1);
    salvar();
    transicao(render);
  }

  function telaTreino(main) {
    const sess = S.flags.sessaoEmAndamento;
    if (!sess) {
      main.innerHTML = `<section class="vazio"><h1>Nenhuma sessão aberta</h1><p>Escolha a versão do dia na tela Hoje.</p><a class="btn pri" href="#/hoje">Ir para Hoje</a></section>`;
      return;
    }
    FX.manterAcesa(true);
    const passos = L.passos(sess.plano);
    sess.idx = ajustarIdx(sess, passos, sess.idx);
    const p = passos[sess.idx];
    const pct = Math.round((sess.idx / (passos.length - 1)) * 100);
    const topo = `<header class="treino-topo">
        <button class="btn-icone" data-acao="sair" aria-label="Sair do treino">✕</button>
        <div class="treino-titulo"><strong>Sessão ${sess.plano.sessao} · ${esc(P.versoes[sess.plano.versao].nome)}</strong><span>${esc(rotuloPasso(p))}</span></div>
        <span class="cron" id="cron" aria-label="Tempo de sessão">00:00</span></header>
      <div class="barra" role="progressbar" aria-label="Progresso da sessão" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>`;
    const mapa = { sair: () => sairTreino(sess, passos) };
    if (sess.descanso && sess.descanso.ate > Date.now() && p.tipo !== "resumo") passoDescanso(main, sess, passos, p, topo, mapa);
    else {
      if (sess.descanso) { sess.descanso = null; salvar(); }
      const fn = { aquec: passoAquec, serie: passoSerie, faisca: passoFaisca, selo: passoSelo, resumo: passoResumo }[p.tipo];
      fn(main, sess, passos, p, topo, mapa);
    }
    acoes(main, mapa);
    const cron = $("#cron");
    const tick = () => { if (cron) cron.textContent = fmtTempo((Date.now() - sess.inicio) / 1000); };
    tick(); intervalo(tick, 1000);
  }

  async function sairTreino(sess, passos) {
    const r = await dialogo({
      titulo: "Sair do treino?", texto: "Seu progresso desta sessão fica salvo.",
      botoes: [{ rotulo: "Continuar depois", valor: "depois", classe: "sec" }, { rotulo: "Encerrar agora", valor: "fim", classe: "perigo" }, { rotulo: "Voltar ao treino", valor: null }]
    });
    if (r === "depois") ir("hoje");
    else if (r === "fim") encerrarSessao(passos);
  }

  async function encerrarSessao(passosOpc) {
    const sess = S.flags.sessaoEmAndamento;
    if (!sess) return;
    const passos = passosOpc || L.passos(sess.plano);
    if (L.blocosConcluidos(sess.plano, sess.registros) >= 1) {
      sess.idx = passos.length - 1; sess.descanso = null; salvar();
      ir("treino");
    } else {
      const r = await dialogo({ titulo: "Descartar a sessão?", texto: "Nenhum bloco foi concluído, então ela não conta. A fila continua na mesma sessão.", botoes: [{ rotulo: "Descartar", valor: "sim", classe: "perigo" }, { rotulo: "Cancelar", valor: null, classe: "sec" }] });
      if (r) { S.flags.sessaoEmAndamento = null; salvar(); ir("hoje"); }
    }
  }

  /* --- Aquecimento --- */
  function passoAquec(main, sess, passos, p, topo, mapa) {
    main.innerHTML = topo + `<section class="passo">
      <p class="eyebrow">Aquecimento · ~2 min</p><h1>Só para ligar o corpo</h1>
      <ol class="check">${p.itens.map((ix) => { const it = P.aquecimento[ix]; return `<li><label><input type="checkbox"><span>${esc(it.t)}</span></label>${it.seg ? `<button class="btn-chip" data-acao="mini" data-seg="${it.seg}">${it.seg} s ▶</button>` : ""}</li>`; }).join("")}</ol>
      <button class="btn pri grande" data-acao="prox">Começar os blocos</button></section>`;
    mapa.prox = () => avancar(sess, passos, sess.idx);
    mapa.mini = (b) => miniTimer(b, +b.dataset.seg);
    FX.falar("Aquecimento. Só para ligar o corpo.");
  }

  function miniTimer(btn, seg) {
    if (btn._id) return;
    const fim = Date.now() + seg * 1000;
    FX.bipe(660, 0.1);
    btn._id = intervalo(() => {
      const r = Math.max(0, Math.ceil((fim - Date.now()) / 1000));
      btn.textContent = r + " s";
      if (r === 0) { clearInterval(btn._id); btn._id = null; btn.textContent = "✓"; FX.fimDescanso(); const cb = btn.closest("li") && btn.closest("li").querySelector("input"); if (cb) cb.checked = true; }
    }, 200);
  }

  /* --- Série --- */
  function falarSerie(info, p) {
    const f = info.faixa;
    const alvo = f ? `${f[0]} a ${f[1]} ${info.medida === "seg" ? "segundos" : "repetições"}` : "";
    FX.falar(`${curto(p.ex)}. Nível ${info.nivel}. ${info.nomeNivel}. ${alvo}${info.porLado ? ", por lado" : ""}. Série ${p.serie} de ${p.de}.`);
  }

  function passoSerie(main, sess, passos, p, topo, mapa) {
    const info = L.infoNivel(S, p.ex), d = info.dados;
    const ult = L.ultimoValor(S, p.ex, p.serie);
    const ultV = ult && ult.nivel === info.nivel ? ult.valor : null;
    const primeira = sess.registros.find((r) => r.ex === p.ex && r.serie === 1);
    const mecanica = info.faixa && primeira && Number(primeira.valor) < info.faixa[0];
    const bloco = sess.plano.blocos.find((b) => b.n === p.bloco);
    const ultimaDoEx = p.serie === p.de && sess.plano.fase === "escultura" && sess.plano.rir.indexOf("falha") > -1 && sess.plano.versao !== "minima";
    const rir = sess.plano.versao === "minima" ? "falha técnica" : (ultimaDoEx ? "falha técnica (última)" : sess.plano.rir.split(";")[0] + " reps");
    const valor0 = ultV != null ? ultV : (info.faixa ? info.faixa[0] : 1);
    const metro = sess.metro != null ? sess.metro : !!S.ajustes.cadencia;
    let entrada = "";
    if (info.medida === "reps") {
      entrada = `<div class="stepper"><button type="button" data-acao="menos" aria-label="Menos uma">−</button>
        <input id="val" type="number" inputmode="numeric" min="0" max="300" value="${valor0}" aria-label="Repetições feitas">
        <button type="button" data-acao="mais" aria-label="Mais uma">+</button></div><p class="dica">repetições${info.porLado ? " por lado" : ""} — toque em −/+ ou digite</p>`;
    } else if (info.medida === "seg") {
      entrada = `<div class="stepper"><button type="button" data-acao="menos" aria-label="Menos um segundo">−</button>
        <input id="val" type="number" inputmode="numeric" min="0" max="600" value="${valor0}" aria-label="Segundos sustentados">
        <button type="button" data-acao="mais" aria-label="Mais um segundo">+</button></div>
        <button type="button" class="btn sec" data-acao="crono" id="btnCrono">▶ Cronometrar</button><p class="dica">segundos${info.porLado ? " por lado" : ""}</p>`;
    } else {
      entrada = `<button type="button" class="btn sec" data-acao="guiarPescoco" id="btnGuia">▶ Guiar 4 × 10 s</button><p class="dica">Frente, trás, direita, esquerda — 10 s cada.</p>`;
    }
    main.innerHTML = topo + `<section class="serie">
      <div class="par" aria-label="Exercícios deste bloco">${bloco.itens.map((id) => `<span class="${id === p.ex ? "on" : ""}">${esc(curto(id))}</span>`).join('<i aria-hidden="true">⇄</i>')}</div>
      <p class="eyebrow">Bloco ${p.bloco} · Série ${p.serie} de ${p.de}</p>
      <h1>${esc(d.nome)}</h1>
      <p class="nivel"><b>N${info.nivel}</b><span>/${info.total}</span> ${esc(info.nomeNivel)}${info.porLado ? ' <em>por lado</em>' : ""}</p>
      <div class="fig-box">
        <div class="fig" id="fig" aria-label="Demonstração animada: ${esc(d.nome)}"></div>
        <div class="fase-linha"><span id="faseRot">&nbsp;</span><i><b id="faseBar"></b></i></div>
        <button type="button" class="btn-chip metro" data-acao="metro" aria-pressed="${metro}">♪ Metrônomo ${metro ? "ligado" : "desligado"}</button>
      </div>
      <dl class="alvo"><div><dt>Alvo</dt><dd>${faixaTxt(info.faixa, info.medida)}</dd></div><div><dt>Parar com</dt><dd>${esc(rir)}</dd></div><div><dt>Última vez</dt><dd>${ultV != null ? esc(ultV) : "—"}</dd></div></dl>
      ${info.intens ? `<p class="aviso">Intensificador: ${esc(P.intensificadores[info.intens])}</p>` : ""}
      ${info.temporario ? `<p class="aviso">Descida temporária: usando N${info.nivel} (seu nível é N${info.nivelSalvo}).</p>` : ""}
      ${mecanica ? `<p class="aviso forte">${esc(P.regras.serieMecanica)}</p>` : ""}
      <div class="entrada">${entrada}</div>
      <details class="como"><summary>Como fazer</summary><p>${esc(d.como)}</p><p><b>Erros comuns:</b> ${esc(d.erros)}</p>${d.cuidado ? `<p class="cuidado">${esc(d.cuidado)}</p>` : ""}<p class="mini-txt">${esc(P.cadencia)}</p></details>
      <div class="botoes"><button type="button" class="btn sec" data-acao="dor" aria-pressed="${!!sess.dorEx[p.ex]}">Dor articular</button>
        <button type="button" class="btn pri grande" data-acao="feita">Série feita ✓</button></div>
      <p class="atalho">Teclado: Enter = série feita · ↑↓ = ajustar</p>
    </section>`;

    const rot = $("#faseRot"), bar = $("#faseBar");
    FIG.montar($("#fig"), FIG.chave(p.ex, info.nivel), {
      onFase: (i, rotulo, tipo) => { rot.textContent = rotulo; if (sess.metro != null ? sess.metro : S.ajustes.cadencia) FX.fase(tipo); },
      onTick: (r) => { bar.style.width = Math.round(r.progresso * 100) + "%"; }
    });
    if (sess.anunciado !== sess.idx) { sess.anunciado = sess.idx; salvar(); falarSerie(info, p); }

    const inp = $("#val");
    const ajusta = (dv) => { if (inp) { inp.value = Math.max(0, (Number(inp.value) || 0) + dv); FX.vibrar(8); } };
    mapa.menos = () => ajusta(-1);
    mapa.mais = () => ajusta(1);
    mapa.metro = (b) => { sess.metro = !(sess.metro != null ? sess.metro : S.ajustes.cadencia); salvar(); b.setAttribute("aria-pressed", sess.metro); b.textContent = `♪ Metrônomo ${sess.metro ? "ligado" : "desligado"}`; };
    mapa.crono = (b) => cronometro(b, inp, info);
    mapa.guiarPescoco = (b) => guiaPescoco(b);
    mapa.dor = async (b) => {
      if (sess.dorEx[p.ex]) { sess.dorEx[p.ex] = false; salvar(); b.setAttribute("aria-pressed", "false"); return; }
      const r = await dialogo({
        titulo: "Dor articular registrada",
        texto: "Dor na articulação (não a queimação do músculo) acima de 3 de 10: este exercício desce 1 nível na próxima vez. Quer pular as séries restantes dele hoje?",
        botoes: [{ rotulo: "Pular o restante dele hoje", valor: "pular", classe: "perigo" }, { rotulo: "Continuar com cuidado", valor: "cont", classe: "sec" }, { rotulo: "Cancelar", valor: null, classe: "sec" }]
      });
      if (!r) return;
      sess.dorEx[p.ex] = true;
      if (r === "pular") {
        sess.registros.push({ ex: p.ex, nivel: info.nivel, serie: p.serie, valor: 0, medida: info.medida, dor: true, pulada: true });
        sess.pular[p.ex] = true;
        return concluirSerie(sess, passos, info, true);
      }
      salvar(); b.setAttribute("aria-pressed", "true");
    };
    mapa.feita = () => {
      const v = info.medida === "feito" ? 1 : Math.max(0, Number(inp && inp.value) || 0);
      sess.registros.push({ ex: p.ex, nivel: info.nivel, serie: p.serie, valor: v, medida: info.medida, dor: !!sess.dorEx[p.ex] });
      concluirSerie(sess, passos, info, false);
    };
    teclado = (e) => {
      if (e.target.closest("dialog")) return;
      if (e.key === "Enter" && !e.target.closest("button")) { e.preventDefault(); mapa.feita(); }
      else if (e.key === "ArrowUp" && inp) { e.preventDefault(); ajusta(1); }
      else if (e.key === "ArrowDown" && inp) { e.preventDefault(); ajusta(-1); }
    };
  }
  let teclado = null;
  document.addEventListener("keydown", (e) => { if (document.body.dataset.rota === "treino" && teclado && $(".serie")) teclado(e); });

  function concluirSerie(sess, passos, info, pulou) {
    FX.vibrar(30);
    const prox = ajustarIdx(sess, passos, sess.idx + 1);
    sess.idx = prox;
    if (passos[prox].tipo !== "resumo") {
      const dur = info.pesado ? S.ajustes.descansoPesadoSeg : S.ajustes.descansoSeg;
      sess.descanso = { ate: Date.now() + dur * 1000, total: dur };
    }
    salvar();
    if (pulou) toast("Séries restantes puladas. Ele desce 1 nível na próxima vez.");
    transicao(render);
  }

  function cronometro(btn, inp, info) {
    if (btn._id) {
      clearInterval(btn._id); btn._id = null;
      btn.textContent = "▶ Cronometrar"; FX.bipe(523, 0.12); return;
    }
    const ini = Date.now(); let avisado = 0;
    btn.textContent = "■ Parar"; FX.bipe(784, 0.1);
    btn._id = intervalo(() => {
      const s = Math.floor((Date.now() - ini) / 1000);
      inp.value = s;
      if (info.faixa && s >= info.faixa[0] && avisado < 1) { avisado = 1; FX.bipe(880, 0.12); }
      if (info.faixa && s >= info.faixa[1] && avisado < 2) { avisado = 2; FX.fimDescanso(); FX.falar("Topo da faixa!"); }
    }, 200);
  }

  function guiaPescoco(btn) {
    if (btn._id) return;
    const dirs = ["Frente", "Trás", "Direita", "Esquerda"];
    let k = 0, fim = Date.now() + 10000;
    FX.falar(dirs[0]);
    btn._id = intervalo(() => {
      const r = Math.max(0, Math.ceil((fim - Date.now()) / 1000));
      btn.textContent = `${dirs[k]} · ${r} s`;
      if (r === 0) {
        k++;
        if (k >= dirs.length) { clearInterval(btn._id); btn._id = null; btn.textContent = "✓ Concluído"; FX.fimDescanso(); return; }
        fim = Date.now() + 10000; FX.bipe(660, 0.1); FX.falar(dirs[k]);
      }
    }, 200);
  }

  /* --- Descanso --- */
  function passoDescanso(main, sess, passos, p, topo, mapa) {
    let html = `<h2>${esc(rotuloPasso(p))}</h2>`, info = null;
    if (p.tipo === "serie") {
      info = L.infoNivel(S, p.ex);
      html = `<h2>${esc(exNome(p.ex))}</h2><p>N${info.nivel} — ${esc(info.nomeNivel)} · série ${p.serie} de ${p.de} · alvo ${faixaTxt(info.faixa, info.medida)}</p><div class="fig mini" id="figProx"></div>`;
    }
    main.innerHTML = topo + `<section class="descanso">
      <p class="eyebrow">Descanso</p>
      <div class="anel" id="anel" role="timer" aria-live="off"><output id="restam">--</output><span>segundos</span></div>
      <div class="acoes-linha"><button class="btn sec" data-acao="mais15">+15 s</button><button class="btn pri" data-acao="pularDesc">Pular descanso</button></div>
      <div class="prox"><p class="eyebrow">A seguir</p>${html}</div>
      <p class="dica">No par, um músculo descansa enquanto o outro trabalha. Respire fundo.</p></section>`;
    if (info) FIG.montar($("#figProx"), FIG.chave(p.ex, info.nivel));
    const anel = $("#anel"), out = $("#restam");
    let ultimo = -1;
    const fim = () => {
      sess.descanso = null; salvar();
      FX.fimDescanso();
      if (p.tipo === "serie") FX.falar("Vai! " + curto(p.ex));
      transicao(render);
    };
    const tick = () => {
      const rest = Math.max(0, Math.ceil((sess.descanso.ate - Date.now()) / 1000));
      out.textContent = rest;
      anel.style.setProperty("--p", Math.max(0, (sess.descanso.ate - Date.now()) / (sess.descanso.total * 1000)));
      if (rest !== ultimo && rest > 0 && rest <= 3) FX.contagem();
      ultimo = rest;
      if (rest === 0) fim();
    };
    tick(); intervalo(tick, 200);
    mapa.mais15 = () => { sess.descanso.ate += 15000; sess.descanso.total += 15; salvar(); tick(); };
    mapa.pularDesc = () => { sess.descanso = null; salvar(); transicao(render); };
  }

  /* --- Roteiro guiado (Faísca e Selo) --- */
  function roteiro(box, itens, aoFim) {
    let j = -1, fimItem = 0, ultimo = -1;
    const desenha = () => {
      box.innerHTML = `<ol class="roteiro">${itens.map((it, k) => `<li class="${k < j ? "feito" : k === j ? "atual" : ""}"><span>${esc(it.t)}</span>${it.seg ? `<em>${it.seg} s</em>` : ""}</li>`).join("")}</ol>
        <div class="roteiro-ctrl">${j < 0 ? `<button class="btn pri grande" data-r="ini">▶ Iniciar</button>`
          : itens[j] && itens[j].seg ? `<div class="contagem"><output id="rCont">${itens[j].seg}</output><span>s</span></div><button class="btn sec" data-r="pula">Pular este</button>`
          : `<button class="btn pri grande" data-r="ok">Feito ✓</button>`}</div>`;
    };
    const proximo = () => {
      j++;
      if (j >= itens.length) { aoFim(); return; }
      const it = itens[j];
      FX.falar(it.t);
      if (it.seg) { fimItem = Date.now() + it.seg * 1000; ultimo = -1; FX.bipe(784, 0.1); }
      desenha();
    };
    box.onclick = (e) => {
      const b = e.target.closest("[data-r]");
      if (!b) return;
      if (b.dataset.r === "ini") FX.desbloquear();
      proximo();
    };
    intervalo(() => {
      const it = itens[j];
      if (!it || !it.seg) return;
      const r = Math.max(0, Math.ceil((fimItem - Date.now()) / 1000));
      const o = $("#rCont", box);
      if (o) o.textContent = r;
      if (r !== ultimo && r > 0 && r <= 3) FX.contagem();
      ultimo = r;
      if (r === 0) { FX.fimDescanso(); proximo(); }
    }, 200);
    desenha();
  }

  function expandir(lista) {
    const out = [];
    lista.forEach((it) => {
      if (it.porLado) { out.push({ t: it.t + " — lado 1", seg: it.seg }); out.push({ t: it.t + " — lado 2", seg: it.seg }); }
      else out.push(it);
    });
    return out;
  }

  function passoFaisca(main, sess, passos, p, topo, mapa) {
    const f = P.faisca[p.id];
    if (p.opcional && !sess.faiscaSim) {
      main.innerHTML = topo + `<section class="passo"><p class="eyebrow">Opcional</p><h1>Fazer a Faísca hoje?</h1>
        <p>${esc(f.nome)} — 3 a 4 minutos de condicionamento. É o que mais move o VO2máx, o marcador de longevidade mais forte.</p>
        <div class="acoes-linha"><button class="btn pri" data-acao="sim">Fazer a Faísca</button><button class="btn sec" data-acao="nao">Pular</button></div></section>`;
      mapa.sim = () => { sess.faiscaSim = true; salvar(); render(); };
      mapa.nao = () => avancar(sess, passos, sess.idx);
      return;
    }
    main.innerHTML = topo + `<section class="passo">
      <p class="eyebrow">Faísca · condicionamento</p><h1>${esc(f.nome)}</h1>
      <p class="sub">Esforço: ${esc(f.esforco)}</p>
      ${sess.plano.fase === "adaptacao" ? `<p class="aviso">${esc(P.faisca.fase1)}</p>` : ""}
      ${f.alternativa ? `<p class="mini-txt">${esc(f.alternativa)}</p>` : ""}
      <div class="fig" id="fig"></div>
      <div id="rot"></div>
      <button class="btn sec" data-acao="prox">Concluir Faísca →</button></section>`;
    FIG.montar($("#fig"), FIG.chave("faisca" + p.id));
    roteiro($("#rot"), f.passos, () => { FX.falar("Faísca concluída."); avancar(sess, passos, sess.idx); });
    mapa.prox = () => avancar(sess, passos, sess.idx);
  }

  function passoSelo(main, sess, passos, p, topo, mapa) {
    main.innerHTML = topo + `<section class="passo">
      <p class="eyebrow">Selo · ~2 min</p><h1>Mobilidade e equilíbrio</h1>
      <div class="fig" id="fig"></div>
      <div id="rot"></div>
      <button class="btn sec" data-acao="prox">Concluir Selo →</button></section>`;
    FIG.montar($("#fig"), "agachamentoFundo");
    roteiro($("#rot"), expandir(p.itens.map((ix) => P.selo[ix])), () => avancar(sess, passos, sess.idx));
    mapa.prox = () => avancar(sess, passos, sess.idx);
  }

  /* --- Resumo --- */
  function textoMudanca(m) {
    const d = L.exDados(m.ex);
    if (m.tipo === "subiu") return `▲ ${curto(m.ex)}: sobe para N${m.para} — ${d.niveis[m.para - 1].nome}`;
    if (m.tipo === "desceu") return m.de === m.para
      ? `▼ ${curto(m.ex)}: fica no N1 (dor articular). Se a dor persistir, troque por outro exercício do mesmo grupo e procure avaliação.`
      : `▼ ${curto(m.ex)}: desce para N${m.para} (dor articular)`;
    return `◆ ${curto(m.ex)}: intensificador — ${P.intensificadores[m.para]}`;
  }

  function passoResumo(main, sess, passos, p, topo, mapa) {
    const prev = L.concluir(S, sess, agoraISO());
    const series = sess.registros.filter((r) => !r.pulada).length;
    const min = Math.max(1, Math.round((Date.now() - sess.inicio) / 60000));
    main.innerHTML = topo + `<section class="resumo">
      <div class="selo-ok" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><path d="M30 52l13 13 27-30"/></svg></div>
      <h1>Sessão ${sess.plano.sessao} feita</h1>
      <p class="sub">${series} séries · ${min} min · versão ${esc(P.versoes[sess.plano.versao].nome)}</p>
      ${prev.mudancas.length ? `<h2>Na próxima vez</h2><ul class="mudancas">${prev.mudancas.map((m) => `<li class="${m.tipo}">${esc(textoMudanca(m))}</li>`).join("")}</ul>`
        : `<p class="mini-txt">Nenhum exercício bateu o topo da faixa em todas as séries — tente mais reps na próxima. É assim que a escada sobe.</p>`}
      <p>Próxima da fila: <b>Sessão ${L.proximaDe(sess.plano.sessao)}</b></p>
      <button class="btn pri grande" data-acao="concluir">Concluir e salvar</button></section>`;
    mapa.concluir = () => {
      const r = L.concluir(S, sess, agoraISO());
      S = r.estado; salvar();
      FX.concluido();
      FX.falar(`Sessão concluída. Próxima: sessão ${S.proxima}.`);
      document.body.classList.add("laser-fx"); setTimeout(() => document.body.classList.remove("laser-fx"), 1400);
      ir("hoje");
      toast(r.mudancas.some((m) => m.tipo === "subiu") ? "Sessão salva. Você subiu de nível!" : "Sessão salva. Faltas não quebram nada — volte quando puder.");
    };
  }

  /* =====================================================================
     NÍVEIS
     ===================================================================== */
  function historicoEx(ref, n) {
    const out = [];
    for (let i = S.historico.length - 1; i >= 0 && out.length < n; i--) {
      const ss = (S.historico[i].series || []).filter((r) => L.refId(r.ex) === ref && !r.pulada);
      if (ss.length) out.push({ data: S.historico[i].data, nivel: ss[0].nivel, vals: ss.map((r) => r.valor) });
    }
    return out;
  }
  const compart = { "5A": "5C", "8A": "8C", "8B2": "8C2" };

  function telaNiveis(main) {
    const ids = L.idsComNivel();
    main.innerHTML = `<section class="cab"><h1>Níveis</h1><p class="sub">Sua posição em cada escada. Sobe sozinho quando você bate o topo da faixa em todas as séries; aqui você também pode ajustar à mão.</p></section>` +
      ORDEM_SLOTS.map((slot) => {
        const doSlot = ids.filter((id) => P.exercicios[id].slot === slot);
        return `<section class="slot"><h2>${esc(slot)}</h2>${doSlot.map((id) => {
          const info = L.infoNivel(S, id), d = info.dados, h = historicoEx(id, 3);
          return `<article class="nv">
            <div class="fig mini" data-fig="${id}" data-n="${info.nivelSalvo}"></div>
            <div class="nv-info">
              <h3><span class="id">${id}${compart[id] ? "/" + compart[id] : ""}</span> ${esc(d.nome)}</h3>
              <p class="nv-nivel"><b>N${info.nivelSalvo}</b>/${info.total} — ${esc(d.niveis[info.nivelSalvo - 1].nome)}</p>
              ${info.intens ? `<p class="mini-txt">Intensificador: ${esc(P.intensificadores[info.intens])}</p>` : ""}
              <p class="hist">${h.length ? h.map((x) => `<span>${dataBR(x.data)} · N${x.nivel}: ${x.vals.join("·")}</span>`).join("") : "<span>Sem registros ainda</span>"}</p>
              <div class="nv-acoes"><button class="btn-chip" data-acao="nv" data-id="${id}" data-d="-1" aria-label="Descer um nível de ${esc(d.nome)}">− nível</button>
                <button class="btn-chip" data-acao="nv" data-id="${id}" data-d="1" aria-label="Subir um nível de ${esc(d.nome)}">+ nível</button></div>
              <details><summary>Escada completa</summary><ol class="escada">${d.niveis.map((n, k) => `<li class="${k + 1 === info.nivelSalvo ? "atual" : ""}">${esc(n.nome)} <small>${faixaTxt(n.faixa || d.faixa, n.medida || d.medida)}${n.porLado ? " · por lado" : ""}</small></li>`).join("")}</ol></details>
            </div></article>`;
        }).join("")}</section>`;
      }).join("");
    $$("[data-fig]", main).forEach((el) => FIG.montar(el, FIG.chave(el.dataset.fig, +el.dataset.n)));
    acoes(main, {
      nv: (b) => { S = L.ajustarNivel(S, b.dataset.id, +b.dataset.d); salvar(); const y = scrollY; render(); scrollTo(0, y); }
    });
  }

  /* =====================================================================
     PAINEL
     ===================================================================== */
  function grafico(serie, ref, un) {
    const W = 320, H = 120, px = 30, py = 16;
    const vs = serie.map((s) => s.v);
    let min = Math.min(...vs, ref != null ? ref : Infinity), max = Math.max(...vs, ref != null ? ref : -Infinity);
    if (min === max) { min -= 1; max += 1; }
    const x = (i) => px + (serie.length === 1 ? (W - 2 * px) / 2 : (i * (W - 2 * px)) / (serie.length - 1));
    const y = (v) => H - py - ((v - min) * (H - 2 * py)) / (max - min);
    const pts = serie.map((s, i) => `${x(i).toFixed(1)},${y(s.v).toFixed(1)}`).join(" ");
    return `<svg viewBox="0 0 ${W} ${H}" class="graf" role="img" aria-label="Evolução: ${serie.map((s) => fmtN(s.v) + un).join("; ")}">
      ${ref != null ? `<line x1="${px}" x2="${W - px}" y1="${y(ref)}" y2="${y(ref)}" class="ref"/><text x="${W - px}" y="${y(ref) - 4}" text-anchor="end" class="ref-t">meta ${ref}${un}</text>` : ""}
      <polyline points="${pts}" class="linha"/>
      ${serie.map((s, i) => `<circle cx="${x(i)}" cy="${y(s.v)}" r="3.5" class="ponto"><title>${dataBR(s.data)}: ${fmtN(s.v)}${un}</title></circle>`).join("")}
      <text x="${x(serie.length - 1)}" y="${y(serie[serie.length - 1].v) - 8}" text-anchor="middle" class="val">${fmtN(serie[serie.length - 1].v)}</text>
    </svg>`;
  }

  function graficoSemanas() {
    const now = agoraISO(), sem = [];
    for (let k = 11; k >= 0; k--) {
      const n = S.historico.filter((h) => { const d = L.diasEntre(h.data, now); return d >= k * 7 && d < (k + 1) * 7; }).length;
      sem.push(n);
    }
    const W = 320, H = 110, bw = (W - 20) / 12;
    return `<svg viewBox="0 0 ${W} ${H}" class="graf" role="img" aria-label="Sessões por semana nas últimas 12 semanas: ${sem.join(", ")}">
      ${sem.map((n, i) => { const h = (Math.min(n, 7) / 7) * (H - 30); return `<rect x="${10 + i * bw + 3}" y="${H - 18 - h}" width="${bw - 6}" height="${Math.max(h, 1.5)}" rx="3" class="barra-s ${i === 11 ? "atual" : ""}"><title>${n} sessões</title></rect>${n ? `<text x="${10 + i * bw + bw / 2}" y="${H - 22 - h}" text-anchor="middle" class="val">${n}</text>` : ""}`; }).join("")}
      <text x="10" y="${H - 4}" class="eixo">12 semanas atrás</text><text x="${W - 10}" y="${H - 4}" text-anchor="end" class="eixo">esta semana</text></svg>`;
  }

  function telaPainel(main) {
    const t = S.testes, ult = t[t.length - 1];
    const series = (id) => t.filter((x) => x[id] != null && x[id] !== "").map((x) => ({ data: x.data, v: Number(x[id]) }));
    const wh = ult ? L.cinturaAltura(ult.cintura, ult.altura) : null;
    const vo2 = ult ? L.vo2Cooper(ult.cooper) : null;
    main.innerHTML = `<section class="cab"><h1>Painel de longevidade</h1><p class="sub">Teste a cada 4 semanas. Estes números se associam fortemente a viver mais e melhor.</p></section>
      <section class="card"><h2>Treinos por semana</h2>${graficoSemanas()}</section>
      ${ult ? `<section class="kpis">
          ${wh != null ? `<div class="${wh < 0.5 ? "bom" : "atencao"}"><b>${fmtN(wh)}</b><span>cintura ÷ altura (meta &lt; 0,5)</span></div>` : ""}
          ${vo2 != null ? `<div><b>${fmtN(vo2)}</b><span>VO2máx estimado (Cooper)</span></div>` : ""}
          <div><b>${dataBR(ult.data)}</b><span>último teste</span></div></section>` : ""}
      <section class="graficos">${P.testes.filter((x) => !["altura", "cintura"].includes(x.id)).map((x) => {
        const s = series(x.id);
        return s.length ? `<article class="card"><h3>${esc(x.nome)}</h3>${grafico(s, x.referencia, x.unidade === "s" ? " s" : "")}${x.nota ? `<p class="mini-txt">${esc(x.nota)}</p>` : ""}</article>` : "";
      }).join("")}</section>
      <form class="card teste" id="fTeste"><h2>Registrar teste de hoje</h2>
        ${P.testes.map((x) => `<label><span>${esc(x.nome)} <small>(${esc(x.unidade)})</small></span>
          <input name="${x.id}" type="number" inputmode="decimal" step="any" min="0">${x.nota ? `<small class="nota-campo">${esc(x.nota)}</small>` : ""}</label>`).join("")}
        <button class="btn pri grande" type="submit">Salvar teste</button></form>
      ${t.length ? `<section class="card"><h2>Histórico de testes</h2><div class="tabela-wrap"><table><thead><tr><th>Data</th>${P.testes.map((x) => `<th>${esc(x.id)}</th>`).join("")}</tr></thead>
        <tbody>${t.slice().reverse().map((r) => `<tr><td>${dataBR(r.data)}</td>${P.testes.map((x) => `<td>${r[x.id] != null ? fmtN(r[x.id]) : "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
        <button class="btn-link" data-acao="apagarTeste">Apagar o último teste</button></section>` : ""}`;
    $("#fTeste").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target), reg = { data: hojeYMD() };
      let algum = false;
      P.testes.forEach((x) => { const v = fd.get(x.id); reg[x.id] = v === "" || v == null ? null : Number(v); if (reg[x.id] != null) algum = true; });
      if (!algum) { toast("Preencha pelo menos um teste."); return; }
      S.testes.push(reg); salvar(); toast("Teste salvo."); render();
    };
    acoes(main, {
      apagarTeste: async () => {
        const r = await dialogo({ titulo: "Apagar o último teste?", texto: "Isso não pode ser desfeito.", botoes: [{ rotulo: "Apagar", valor: 1, classe: "perigo" }, { rotulo: "Cancelar", valor: null, classe: "sec" }] });
        if (r) { S.testes.pop(); salvar(); render(); }
      }
    });
  }

  /* =====================================================================
     GUIA
     ===================================================================== */
  const REFS = [
    ["Kikuchi & Nakazato 2017, J Exerc Sci Fit", "Flexão ≈ supino a 40% de 1RM para hipertrofia."],
    ["Schoenfeld et al. 2017, J Strength Cond Res", "Cargas leves e pesadas: hipertrofia semelhante perto da falha."],
    ["Robinson et al. 2024, Sports Med", "Quanto mais perto da falha, mais hipertrofia (efeito modesto)."],
    ["Refalo et al. 2024, J Sports Sci", "Falha vs. reps sobrando: hipertrofia semelhante."],
    ["Pelland et al. 2024/2025", "Volume semanal com retornos decrescentes; frequência quase neutra para hipertrofia."],
    ["Singer et al. 2024, Front Sports Act Living", "Descanso >60 s: pequena vantagem; >90 s não acrescenta."],
    ["Schoenfeld, Ogborn & Krieger 2015, Sports Med", "Duração da repetição de 0,5 a 8 s: hipertrofia semelhante."],
    ["Pedrosa 2022; Maeo 2021/2023; Kassiano 2023; Wolf 2023/2025", "Treinar o músculo alongado: igual ou mais hipertrofia."],
    ["Oranchuk et al. 2019, Scand J Med Sci Sports", "Isometria em comprimento longo: mais hipertrofia."],
    ["Dorgo et al. 2009, J Strength Cond Res", "Resistência manual gera ganhos semelhantes a pesos."],
    ["Ogasawara et al. 2013, Eur J Appl Physiol", "Pausas de 3 semanas: hipertrofia igual ao treino contínuo."],
    ["Momma et al. 2022, Br J Sports Med", "Força 30–60 min/semana: 10–20% menos mortalidade."],
    ["Mandsager et al. 2018, JAMA Netw Open", "Aptidão cardiorrespiratória: sem teto de benefício."],
    ["Stamatakis et al. 2022, Nat Med", "3–4 rajadas de ~1 min vigoroso/dia: ~40% menos mortalidade."],
    ["Paluch et al. 2022, Lancet Public Health", "Passos: platô em 6–8 mil (60+) e 8–10 mil (<60)."],
    ["Vollaard et al. 2017, Med Sci Sports Exerc", "Poucos sprints já melhoram o VO2máx."],
    ["Tjønna et al. 2013, PLoS One; Helgerud et al. 2007", "Intervalos de 4 min melhoram o VO2máx."],
    ["Araujo et al. 2022, Br J Sports Med", "Não ficar 10 s numa perna: ~1,84× risco de morte."],
    ["Brito et al. 2012, Eur J Prev Cardiol", "Teste sentar-levantar prediz mortalidade."],
    ["Yang et al. 2019, JAMA Netw Open", "Mais de 40 flexões: risco cardiovascular muito menor."],
    ["Leong et al. 2015, Lancet", "Força de preensão prediz mortalidade."],
    ["Sherrington et al. 2019, Cochrane", "Equilíbrio e funcionais: −24% de quedas."],
    ["Reid & Fielding 2012; Watson et al. 2018 (LIFTMOR)", "Potência cai com a idade; impacto estimula o osso."],
    ["Bull et al. 2020 (OMS)", "150–300 min/sem de aeróbio + força 2+ dias."],
    ["Morton et al. 2018, Br J Sports Med", "Proteína ~1,6 g/kg/dia (até 2,2)."],
    ["Schoenfeld & Aragon 2018, JISSN", "~0,4 g/kg por refeição, 3–5 refeições."],
    ["Helms et al. 2014, JISSN", "Secar 0,5–1% do peso por semana preserva músculo."],
    ["Kreider et al. 2017, JISSN; Forbes & Candow 2024", "Creatina 3–5 g/dia: segura e eficaz."],
    ["Ashwell et al. 2012, Obes Rev", "Cintura menor que metade da altura."],
    ["Watson et al. 2015, Sleep", "Adultos: 7 h ou mais de sono."]
  ];

  function telaGuia(main) {
    const g = (t) => (P.guia.find((x) => x.titulo === t) || {}).texto || "";
    const sec = (id, titulo, corpo, aberto) => `<details class="guia-sec" id="g-${id}" ${aberto ? "open" : ""}><summary><h2>${titulo}</h2></summary><div class="guia-corpo">${corpo}</div></details>`;
    const regras = g("As 10 regras").split(/\s(?=\d+\)\s)/).map((r) => `<li>${esc(r.replace(/^\d+\)\s*/, ""))}</li>`).join("");
    const biblioteca = ORDEM_SLOTS.map((slot) => `<h3 class="slot-t">${esc(slot)}</h3>` + Object.keys(P.exercicios).filter((id) => P.exercicios[id].slot === slot && !P.exercicios[id].compartilhaNivelCom).map((id) => {
      const d = L.exDados(id), info = L.infoNivel(S, id);
      return `<article class="lib" id="ex-${id}"><div class="fig" data-fig="${id}" data-n="${info.nivelSalvo}"></div><div>
        <h4><span class="id">${id}${compart[id] ? "/" + compart[id] : ""}</span> ${esc(d.nome)}</h4><p class="mini-txt">${esc(d.musculos || "")}</p>
        <p>${esc(d.como)}</p><p><b>Erros comuns:</b> ${esc(d.erros)}</p>${d.cuidado ? `<p class="cuidado">${esc(d.cuidado)}</p>` : ""}
        <ol class="escada">${d.niveis.map((n, k) => `<li class="${k + 1 === info.nivelSalvo ? "atual" : ""}">${esc(n.nome)} <small>${faixaTxt(n.faixa || d.faixa, n.medida || d.medida)}${n.porLado ? " · por lado" : ""}</small></li>`).join("")}</ol></div></article>`;
    }).join("")).join("");
    main.innerHTML = `<section class="cab"><h1>Guia do Protocolo LASER</h1><p class="sub">Treino diário de peso corporal — só chão e parede. Fisiculturismo natural, estética e longevidade, com base em evidência.</p>
      <nav class="indice" aria-label="Índice do guia">${[["comece", "Comece aqui"], ["regras", "10 regras"], ["cadencia", "Cadência"], ["rir", "RIR"], ["escada", "Escadas"], ["sessoes", "Sessões"], ["faltas", "Faltas"], ["faisca", "Faísca e Selo"], ["fora", "Fora do treino"], ["testes", "Testes"], ["exercicios", "Exercícios"], ["seguranca", "Segurança"], ["ciencia", "Ciência"], ["instalar", "Instalar"]].map(([i, t]) => `<a href="#g-${i}" data-acao="ancora" data-alvo="g-${i}">${t}</a>`).join("")}</nav>
      <button class="btn sec" data-acao="imprimir">Imprimir / salvar PDF</button></section>
      ${sec("comece", "Comece aqui", `<ol class="passos-guia">
        <li><b>Toque na versão do dia</b> em Hoje: Completa (~30–35 min), Expressa (~13 min) ou Mínima (~5 min). A fila A → B → C escolhe a sessão sozinha.</li>
        <li><b>Em cada série</b>, o boneco mostra o movimento no ritmo certo. Faça as repetições parando com as que o app indica sobrando (2–3 na Fase 1, 1–2 na Fase 2), registre o número e toque em <i>Série feita</i>. O descanso começa sozinho e a voz avisa o próximo exercício.</li>
        <li><b>No fim, toque em Concluir.</b> O app sobe seus níveis quando você bate o topo da faixa em todas as séries.</li>
        <li><b>Faltou?</b> Abra e treine a próxima da fila. Nada se perde.</li>
        <li><b>A cada 4 semanas</b>, registre os testes no Painel.</li></ol>`, true)}
      ${sec("regras", "As 10 regras", `<ol class="regras">${regras}</ol>`)}
      ${sec("cadencia", "Cadência — o ritmo de cada repetição", `<div class="demo"><div class="fig" id="figDemo"></div><p class="fase-demo" id="faseDemo">&nbsp;</p></div>
        <p>${esc(P.cadencia)}</p><p>Nos exercícios de puxar e de ponte o ritmo inverte: sobe firme, segura 1 s, desce em 3 s. O boneco de cada exercício já mostra o ritmo certo, e o <b>metrônomo</b> (na tela da série) bipa em cada fase: grave = descida, médio = pausa, agudo = subida.</p>
        <p>Por quê: a parte funda do movimento (músculo alongado) é a que mais estimula crescimento, e descer controlado aumenta a dificuldade sem precisar de peso.</p>`)}
      ${sec("rir", "RIR — quantas repetições sobrando", `<p><b>RIR</b> = repetições na reserva. "RIR 1–2" = pare quando ainda daria para fazer mais 1 ou 2 com técnica perfeita.</p>
        <p>Chegar perto da falha é o que faz o peso corporal construir músculo; parar 1–2 antes rende quase o mesmo e cansa bem menos — ideal para treinar todo dia.</p>
        <p><b>Falha técnica</b> = o ponto em que a próxima repetição sairia com técnica ruim. Na Fase 2, a última série de cada exercício pode ir até ela.</p>`)}
      ${sec("escada", "Escadas de nível e progressão", `<p>${esc(P.regras.nivelInicial)}</p><p>${esc(P.regras.subir)}</p><p>${esc(P.regras.serieMecanica)}</p><p>${esc(P.regras.dor)}</p>
        <p><b>No último nível</b>, os intensificadores entram em ordem:</p><ol>${P.intensificadores.slice(1).map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`)}
      ${sec("sessoes", "Sessões, fases e versões", `${P.ordemSessoes.map((id) => `<div class="sessao-g"><h3>Sessão ${id} — ${esc(P.sessoes[id].nome)}</h3><ol>${P.sessoes[id].blocos.map((b, i) => `<li><b>Bloco ${i + 1}:</b> ${b.map((e) => `<a href="#ex-${L.refId(e)}" data-acao="ancora" data-alvo="ex-${L.refId(e)}">${esc(curto(e))}</a>`).join(" ⇄ ")}</li>`).join("")}</ol><p class="mini-txt">Faísca: ${esc(P.faisca[P.sessoes[id].faisca].nome)}</p></div>`).join("")}
        <p><b>${esc(P.fases.adaptacao.nome)}</b> (primeiras ${P.fases.adaptacao.ateSessao} sessões): 2 séries em tudo, RIR ${esc(P.fases.adaptacao.rir)}.</p>
        <p><b>${esc(P.fases.escultura.nome)}</b>: 3 séries nos blocos 1 e 2, 2 nos blocos 3 e 4; RIR ${esc(P.fases.escultura.rir)}.</p>
        <p>${esc(g("Pares e descanso"))}</p>
        <ul><li><b>Completa</b> (~30–35 min): tudo.</li><li><b>Expressa</b> (~13 min): aquecimento curto + blocos 1 e 2 com 2 séries + equilíbrio. Faísca opcional.</li><li><b>Mínima</b> (~5 min): 1 série de cada exercício dos blocos 1 e 2, até a falha técnica.</li></ul><p>Todas contam e avançam a fila.</p>`)}
      ${sec("faltas", "Faltou? Regras de volta", `<p>${esc(g("Faltas"))}</p><p>Isso se apoia em estudos: quem parou 3 semanas a cada 6 terminou 6 meses com a mesma hipertrofia de quem treinou direto. O app detecta sozinho quantos dias você ficou fora e aplica a regra.</p><p>${esc(g("Sinais de excesso"))}</p>`)}
      ${sec("faisca", "Faísca e Selo", `${["A", "B", "C"].map((k) => `<div class="faisca-g"><div class="fig mini" data-fig="faisca${k}"></div><div><h3>${esc(P.faisca[k].nome)} (Sessão ${k})</h3><p class="mini-txt">${esc(P.faisca[k].esforco)}</p><ol>${P.faisca[k].passos.map((x) => `<li>${esc(x.t)}${x.seg ? ` — ${x.seg} s` : ""}</li>`).join("")}</ol>${P.faisca[k].alternativa ? `<p class="mini-txt">${esc(P.faisca[k].alternativa)}</p>` : ""}</div></div>`).join("")}
        <h3>Selo (2 min)</h3><ol>${P.selo.map((x) => `<li>${esc(x.t)}${x.seg ? ` — ${x.seg} s${x.porLado ? " por lado" : ""}` : ""}</li>`).join("")}</ol>
        <h3>Aquecimento (2 min)</h3><ol>${P.aquecimento.map((x) => `<li>${esc(x.t)}${x.seg ? ` — ${x.seg} s` : ""}</li>`).join("")}</ol>`)}
      ${sec("fora", "Fora do treino (a outra metade)", `<p>${esc(g("Fora do treino"))}</p>`)}
      ${sec("testes", "Testes de longevidade", `<ul>${P.testes.map((x) => `<li><b>${esc(x.nome)}</b>${x.nota ? ` — ${esc(x.nota)}` : ""}</li>`).join("")}</ul><p>Cintura ÷ altura: meta menor que 0,5. VO2máx de Cooper = (metros − 504,9) ÷ 44,73.</p><a class="btn sec" href="#/painel">Abrir o Painel</a>`)}
      ${sec("exercicios", "Biblioteca de exercícios", `<p class="mini-txt">Seu nível atual aparece destacado em cada escada.</p>${biblioteca}`)}
      ${sec("seguranca", "Segurança", `<p>${esc(g("Segurança"))}</p><p>${esc(g("Honestidade"))}</p>`)}
      ${sec("ciencia", "A ciência por trás", `<p>${esc(g("Por que funciona"))}</p><ul class="refs">${REFS.map(([a, b]) => `<li><b>${esc(a)}</b> — ${esc(b)}</li>`).join("")}</ul>`)}
      ${sec("instalar", "Instalar no celular e usar sem internet", `<ul><li><b>Android (Chrome):</b> menu ⋮ → <i>Instalar app</i> (ou o botão Instalar no topo).</li><li><b>iPhone (Safari):</b> Compartilhar → <i>Adicionar à Tela de Início</i>.</li><li><b>Computador:</b> ícone de instalar na barra de endereço.</li></ul>
        <p>Depois da primeira abertura, funciona sem internet. Seus dados ficam só neste aparelho — use <a href="#/ajustes">Ajustes → Exportar backup</a> para guardar uma cópia.</p>`)}`;
    const rot = $("#faseDemo");
    FIG.montar($("#figDemo"), "agachamento", { onFase: (i, r) => { rot.textContent = r; } });
    $$("[data-fig]", main).forEach((el) => { const k = el.dataset.fig; FIG.montar(el, FIG.chave(k, +el.dataset.n || 1)); });
    acoes(main, {
      imprimir: () => { $$("details", main).forEach((d) => (d.open = true)); setTimeout(() => print(), 50); },
      ancora: (b) => { const alvo = document.getElementById(b.dataset.alvo); if (!alvo) return; let d = alvo.closest("details"); while (d) { d.open = true; d = d.parentElement && d.parentElement.closest("details"); } if (alvo.tagName === "DETAILS") alvo.open = true; alvo.scrollIntoView({ behavior: reduzMov() ? "auto" : "smooth", block: "start" }); }
    });
  }

  /* =====================================================================
     AJUSTES
     ===================================================================== */
  function telaAjustes(main) {
    const a = S.ajustes;
    const tg = (k, rot, desc) => `<label class="toggle"><span><b>${rot}</b><small>${desc}</small></span><input type="checkbox" data-aj="${k}" ${a[k] ? "checked" : ""}></label>`;
    main.innerHTML = `<section class="cab"><h1>Ajustes</h1></section>
      <section class="card form">
        <label class="campo"><span><b>Tema</b></span><select data-aj="tema"><option value="escuro">Escuro</option><option value="claro">Claro</option><option value="sistema">Seguir o sistema</option></select></label>
        ${tg("voz", "Voz", "Anuncia exercícios, níveis e o fim do descanso.")}
        ${tg("som", "Bipes", "Contagem regressiva e fim de descanso.")}
        ${tg("vibrar", "Vibração", "No fim do descanso e ao registrar séries.")}
        ${tg("cadencia", "Metrônomo ligado por padrão", "Bipe em cada fase da repetição (descida, pausa, subida).")}
        ${tg("animar", "Bonecos animados", "Mostram o movimento no ritmo certo. Desligado: só a posição mais difícil, parada.")}
        <div class="acoes-linha"><button class="btn sec" data-acao="testarVoz">Testar voz e som</button></div>
        <label class="campo"><span><b>Descanso padrão</b> <small>(s)</small></span><input type="number" min="10" max="300" data-aj="descansoSeg" value="${a.descansoSeg}"></label>
        <label class="campo"><span><b>Descanso em pernas pesadas</b> <small>(s)</small></span><input type="number" min="10" max="300" data-aj="descansoPesadoSeg" value="${a.descansoPesadoSeg}"></label>
        <label class="campo"><span><b>Fase</b></span><select id="selFase"><option value="">Automática (recomendado)</option><option value="adaptacao">Fixar: Fase 1 — Adaptação</option><option value="escultura">Fixar: Fase 2 — Escultura</option></select></label>
      </section>
      <section class="card form"><h2>Seus dados</h2>
        <p class="mini-txt">Tudo fica só neste aparelho (nada vai para a internet). Faça backup de vez em quando.</p>
        <div class="acoes-linha"><button class="btn pri" data-acao="exportar">Exportar backup</button><button class="btn sec" data-acao="copiar">Copiar backup</button>
        <label class="btn sec arquivo">Importar backup<input type="file" accept="application/json,.json" id="fImport" hidden></label></div>
        <button class="btn perigo" data-acao="apagar">Apagar tudo</button>
      </section>
      <section class="card"><h2>Sobre</h2><p>Protocolo LASER · app v${VERSAO_APP} · ${S.sessoesConcluidas} sessões registradas.</p>
        <div class="acoes-linha">${instalarEvt ? `<button class="btn pri" data-acao="instalar">Instalar app</button>` : ""}<button class="btn sec" data-acao="refazerInicio">Rever boas-vindas</button><button class="btn sec" data-acao="atualizar">Procurar atualização</button></div></section>`;
    $('[data-aj="tema"]', main).value = a.tema;
    $("#selFase", main).value = S.faseManual || "";
    main.onchange = (e) => {
      const el = e.target;
      if (el.id === "selFase") { S.faseManual = el.value || null; salvar(); toast("Fase atualizada."); return; }
      if (el.id === "fImport") return importar(el.files[0]);
      const k = el.dataset.aj;
      if (!k) return;
      S.ajustes[k] = el.type === "checkbox" ? el.checked : el.type === "number" ? Math.max(10, Math.min(300, Number(el.value) || 40)) : el.value;
      salvar();
      if (k === "tema") aplicarTema();
      if (k === "animar") FIG.estatico(!S.ajustes.animar);
    };
    acoes(main, {
      testarVoz: () => { FX.desbloquear(); FX.fimDescanso(); FX.falar(FX.temVoz() ? "Voz funcionando. Bom treino." : ""); if (!FX.temVoz()) toast("Este navegador não tem voz sintetizada."); },
      exportar: exportar,
      copiar: async () => { try { await navigator.clipboard.writeText(JSON.stringify(S)); toast("Backup copiado. Cole num e-mail ou nota para guardar."); } catch (e) { toast("Não consegui copiar. Use Exportar."); } },
      apagar: async () => {
        const r1 = await dialogo({ titulo: "Apagar tudo?", texto: "Histórico, níveis e testes serão apagados deste aparelho.", botoes: [{ rotulo: "Continuar", valor: 1, classe: "perigo" }, { rotulo: "Cancelar", valor: null, classe: "sec" }] });
        if (!r1) return;
        const r2 = await dialogo({ titulo: "Tem certeza mesmo?", texto: "Não há como desfazer. Exporte um backup antes se quiser guardar.", botoes: [{ rotulo: "Apagar definitivamente", valor: 1, classe: "perigo" }, { rotulo: "Cancelar", valor: null, classe: "sec" }] });
        if (!r2) return;
        S = L.estadoInicial(); salvar(); aplicarTema(); FIG.estatico(false); ir("inicio");
      },
      instalar: async () => { if (!instalarEvt) return; instalarEvt.prompt(); await instalarEvt.userChoice; instalarEvt = null; render(); },
      refazerInicio: () => ir("inicio"),
      atualizar: async () => {
        if (!navigator.serviceWorker) return toast("Atualização automática indisponível aqui.");
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) { await reg.update(); toast(reg.waiting ? "Nova versão pronta." : "Você está na versão mais recente."); } else toast("Abra pelo endereço do site para ativar o modo offline.");
      }
    });
  }

  function exportar() {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: "application/json" });
    const nome = `laser-backup-${hojeYMD()}.json`;
    const file = typeof File !== "undefined" ? new File([blob], nome, { type: "application/json" }) : null;
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
      navigator.share({ files: [file], title: "Backup LASER" }).catch(() => baixar(blob, nome));
    } else baixar(blob, nome);
  }
  function baixar(blob, nome) {
    const u = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 2000);
    toast("Backup exportado: " + nome);
  }
  function importar(file) {
    if (!file) return;
    const fr = new FileReader();
    fr.onload = async () => {
      try {
        const obj = JSON.parse(fr.result);
        if (!L.validarBackup(obj)) throw new Error("inválido");
        const r = await dialogo({ titulo: "Restaurar este backup?", texto: `${(obj.historico || []).length} sessões. Os dados atuais deste aparelho serão substituídos.`, botoes: [{ rotulo: "Restaurar", valor: 1 }, { rotulo: "Cancelar", valor: null, classe: "sec" }] });
        if (!r) return;
        S = L.migrar(obj); salvar(); aplicarTema(); FIG.estatico(!S.ajustes.animar); toast("Backup restaurado."); ir("hoje");
      } catch (e) { toast("Arquivo inválido: não é um backup do LASER."); }
    };
    fr.readAsText(file);
  }

  /* =====================================================================
     BOAS-VINDAS
     ===================================================================== */
  function telaInicio(main) {
    const etapa = Number(sessionStorage.getItem("laser.etapa") || 1);
    const set = (n) => { sessionStorage.setItem("laser.etapa", n); transicao(render); };
    if (etapa === 1) {
      main.innerHTML = `<section class="inicio"><div class="fig" id="figIni"></div><p class="eyebrow">Protocolo LASER</p>
        <h1>Seu treino para a vida inteira.</h1>
        <p>Corpo inteiro, todo dia, só com chão e parede. Três sessões em fila: <b>A → B → C</b>. Você sempre faz a próxima.</p>
        <p class="destaque-txt">Faltou um dia ou três semanas? Continue da próxima. <b>Faltas não quebram nada.</b></p>
        <div class="pontos"><span class="on"></span><span></span><span></span></div>
        <button class="btn pri grande" data-acao="e2">Continuar</button><a class="btn-link" href="#/guia">Ler o guia completo primeiro</a></section>`;
      FIG.montar($("#figIni"), "agachamento");
      acoes(main, { e2: () => set(2) });
    } else if (etapa === 2) {
      const ids = L.idsComNivel();
      main.innerHTML = `<section class="inicio"><p class="eyebrow">Passo 2 de 3</p><h1>Nível inicial</h1>
        <p>${esc(P.regras.nivelInicial)} Na dúvida, comece no N1: o app sobe sozinho conforme você bate o topo da faixa.</p>
        <button class="btn pri" data-acao="todosN1">Começar tudo no N1 (recomendado)</button>
        <details class="card"><summary>Escolher nível de cada exercício</summary>
        ${ORDEM_SLOTS.map((slot) => `<h3 class="slot-t">${slot}</h3>` + ids.filter((id) => P.exercicios[id].slot === slot).map((id) => { const d = L.exDados(id), n = L.infoNivel(S, id).nivelSalvo; return `<label class="campo"><span>${esc(d.nome)}</span><select data-nv="${id}">${d.niveis.map((x, k) => `<option value="${k + 1}" ${k + 1 === n ? "selected" : ""}>N${k + 1} — ${esc(x.nome)}</option>`).join("")}</select></label>`; }).join("")).join("")}
        <button class="btn pri" data-acao="e3">Salvar e continuar</button></details>
        <div class="pontos"><span></span><span class="on"></span><span></span></div></section>`;
      main.onchange = (e) => { const id = e.target.dataset.nv; if (id) { S.niveis[id] = { nivel: Number(e.target.value), intens: 0 }; salvar(); } };
      acoes(main, { todosN1: () => { L.idsComNivel().forEach((id) => { S.niveis[id] = { nivel: 1, intens: 0 }; }); salvar(); set(3); }, e3: () => set(3) });
    } else {
      main.innerHTML = `<section class="inicio"><p class="eyebrow">Passo 3 de 3</p><h1>Segurança</h1>
        <p>${esc((P.guia.find((x) => x.titulo === "Segurança") || {}).texto)}</p>
        <label class="toggle"><span><b>Li e entendi</b></span><input type="checkbox" id="ok"></label>
        <button class="btn pri grande" data-acao="fim" disabled id="btnFim">Começar</button>
        <div class="pontos"><span></span><span></span><span class="on"></span></div></section>`;
      $("#ok").onchange = (e) => { $("#btnFim").disabled = !e.target.checked; };
      acoes(main, { fim: () => { S.onboarding = true; salvar(); sessionStorage.removeItem("laser.etapa"); FX.desbloquear(); ir("hoje"); } });
    }
  }

  /* =====================================================================
     Inicialização, tema, PWA
     ===================================================================== */
  function aplicarTema() {
    document.documentElement.dataset.tema = S.ajustes.tema || "escuro";
    const escuro = S.ajustes.tema === "escuro" || (S.ajustes.tema === "sistema" && matchMedia("(prefers-color-scheme: dark)").matches);
    const m = $('meta[name="theme-color"]');
    if (m) m.content = escuro ? "#0a0c10" : "#f4f5f7";
  }

  window.addEventListener("hashchange", () => transicao(render));
  window.addEventListener("storage", (e) => { if (e.key === CHAVE) { S = carregar(); render(); } });
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); instalarEvt = e; const b = $("#btnInstalar"); if (b) b.hidden = false; });
  window.addEventListener("appinstalled", () => { instalarEvt = null; const b = $("#btnInstalar"); if (b) b.hidden = true; toast("App instalado."); });
  $("#btnInstalar").onclick = async () => { if (!instalarEvt) return; instalarEvt.prompt(); await instalarEvt.userChoice; instalarEvt = null; $("#btnInstalar").hidden = true; };

  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").then((reg) => {
      const avisar = (w) => toast("Nova versão do LASER disponível.", { rotulo: "Atualizar", fn: () => w.postMessage("skipWaiting") });
      if (reg.waiting && navigator.serviceWorker.controller) avisar(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const w = reg.installing;
        if (w) w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) avisar(w); });
      });
    }).catch(() => { /* offline indisponível */ });
    let recarregou = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (!recarregou) { recarregou = true; location.reload(); } });
  }

  aplicarTema();
  render();
})();
