const { test } = require("node:test");
const assert = require("node:assert/strict");
require("../js/data.js");
const L = require("../js/logic.js");

const P = L.P;
const AGORA = "2026-12-12T10:00:00";
const DEPOIS = "2026-12-12T10:05:00";

function reg(ex, valor, serie = 1, extra = {}) {
  return Object.assign({ ex, serie, valor, medida: "reps", dor: false }, extra);
}

function sessaoDe(state, sessaoId, versao, registros) {
  return {
    plano: L.planoSessao(state, sessaoId, versao),
    registros,
    inicio: Date.parse(AGORA),
  };
}

function comSessoes(n) {
  const e = L.estadoInicial();
  e.sessoesConcluidas = n;
  return e;
}

test("1. estadoInicial: proxima A e 24 níveis (exercícios compartilhados ficam de fora)", () => {
  const e = L.estadoInicial();
  assert.equal(e.proxima, "A");
  assert.equal(Object.keys(e.niveis).length, 24);
});

test("2. proximaDe: A->B, B->C, C->A", () => {
  assert.equal(L.proximaDe("A"), "B");
  assert.equal(L.proximaDe("B"), "C");
  assert.equal(L.proximaDe("C"), "A");
});

test("3. fase: adaptacao com 0 sessões, escultura com 12, faseManual tem precedência", () => {
  assert.equal(L.fase(comSessoes(0)), "adaptacao");
  assert.equal(L.fase(comSessoes(12)), "escultura");
  const e = comSessoes(0);
  e.faseManual = "escultura";
  assert.equal(L.fase(e), "escultura");
});

test("4. planoSessao completa: séries da fase de adaptação e da escultura, faísca sim", () => {
  const adapt = L.planoSessao(comSessoes(0), "A", "completa");
  assert.deepEqual(adapt.blocos.map((b) => b.series), [2, 2, 2, 2]);
  assert.equal(adapt.faisca, "sim");

  const esc = L.planoSessao(comSessoes(12), "A", "completa");
  assert.deepEqual(esc.blocos.map((b) => b.series), [3, 3, 2, 2]);
  assert.equal(esc.faisca, "sim");
});

test("5a. planoSessao expressa: blocos 1 e 2, 2 séries, aquecimento parcial, selo [2], faísca opcional", () => {
  const p = L.planoSessao(comSessoes(0), "A", "expressa");
  assert.deepEqual(p.blocos.map((b) => b.n), [1, 2]);
  assert.deepEqual(p.blocos.map((b) => b.series), [2, 2]);
  assert.deepEqual(p.aquecimento, [0, 2]);
  assert.deepEqual(p.selo, [2]);
  assert.equal(p.faisca, "opcional");
});

test("5b. planoSessao minima: 1 série, sem aquecimento nem selo, RIR até a falha técnica", () => {
  const p = L.planoSessao(comSessoes(0), "A", "minima");
  assert.deepEqual(p.blocos.map((b) => b.series), [1, 1]);
  assert.deepEqual(p.aquecimento, []);
  assert.deepEqual(p.selo, []);
  assert.equal(p.rir, "até a falha técnica");
});

test("6. reentrada: séries limitadas a 2 na completa e RIR 3", () => {
  const e = comSessoes(12);
  e.flags.reentrada = true;
  const p = L.planoSessao(e, "A", "completa");
  for (const b of p.blocos) assert.ok(b.series <= 2, `bloco ${b.n} com ${b.series} séries`);
  assert.equal(p.rir, "3");
});

test("7a. passos sessão A completa na escultura: 20 séries, 24 passos, ordem 1A/2A", () => {
  const p = L.planoSessao(comSessoes(12), "A", "completa");
  const ps = L.passos(p);
  const series = ps.filter((x) => x.tipo === "serie");
  assert.equal(series.length, 20);
  assert.equal(ps.length, 24);
  assert.deepEqual(
    series.slice(0, 4).map((x) => `${x.ex} s${x.serie}`),
    ["1A s1", "2A s1", "1A s2", "2A s2"]
  );
});

test("7b. passos sessão B completa com 12 sessões: 24 séries (blocos 3 e 4 com 3 itens)", () => {
  const p = L.planoSessao(comSessoes(12), "B", "completa");
  const series = L.passos(p).filter((x) => x.tipo === "serie");
  assert.equal(series.length, 24);
});

test("8a. infoNivel: nível 4 de 3B usa faixa [3,10]", () => {
  const e = L.estadoInicial();
  e.niveis["3B"].nivel = 4;
  assert.deepEqual(L.infoNivel(e, "3B").faixa, [3, 10]);
});

test("8b. infoNivel: nível 3 de 7A tem medida seg e faixa [20,45]", () => {
  const e = L.estadoInicial();
  e.niveis["7A"].nivel = 3;
  const info = L.infoNivel(e, "7A");
  assert.equal(info.medida, "seg");
  assert.deepEqual(info.faixa, [20, 45]);
});

test("8c. infoNivel: 5C referencia 5A; 6C referencia a si mesmo e usa níveis de 6A", () => {
  const e = L.estadoInicial();
  assert.equal(L.infoNivel(e, "5C").ref, "5A");
  const i6 = L.infoNivel(e, "6C");
  assert.equal(i6.ref, "6C");
  assert.deepEqual(i6.dados.niveis, P.exercicios["6A"].niveis);
});

test("8d. infoNivel: descidaTemporaria reduz o nível usado, mantendo o salvo", () => {
  const e = L.estadoInicial();
  e.flags.descidaTemporaria = 4;
  e.niveis["1A"].nivel = 3;
  const info = L.infoNivel(e, "1A");
  assert.equal(info.nivel, 2);
  assert.equal(info.nivelSalvo, 3);
});

test("8e. infoNivel: nível 1 com descida temporária continua 1", () => {
  const e = L.estadoInicial();
  e.flags.descidaTemporaria = 4;
  e.niveis["1A"].nivel = 1;
  assert.equal(L.infoNivel(e, "1A").nivel, 1);
});

test("9a. concluir: 4 exercícios batendo o topo sobem de nível; avança para B e registra histórico", () => {
  const e = L.estadoInicial();
  const plano = L.planoSessao(e, "A", "minima");
  const registros = ["1A", "2A", "3A", "4A"].map((id) => reg(id, 20));
  const { estado, mudancas } = L.concluir(e, { plano, registros, inicio: Date.parse(AGORA) }, DEPOIS);
  for (const id of ["1A", "2A", "3A", "4A"]) assert.equal(estado.niveis[id].nivel, 2, id);
  assert.equal(mudancas.length, 4);
  assert.ok(mudancas.every((m) => m.tipo === "subiu"));
  assert.equal(estado.proxima, "B");
  assert.equal(estado.sessoesConcluidas, 1);
  assert.equal(estado.historico.length, 1);
  assert.equal(estado.flags.sessaoEmAndamento, null);
});

test("9b. concluir: valor abaixo do topo (19) não muda o nível", () => {
  const e = L.estadoInicial();
  const plano = L.planoSessao(e, "A", "minima");
  const registros = ["1A", "2A", "3A", "4A"].map((id) => reg(id, id === "1A" ? 19 : 20));
  const { estado } = L.concluir(e, { plano, registros, inicio: Date.parse(AGORA) }, DEPOIS);
  assert.equal(estado.niveis["1A"].nivel, 1);
  assert.equal(estado.niveis["2A"].nivel, 2);
});

test("9c. concluir: dor desce 1 nível (mínimo 1)", () => {
  const e = L.estadoInicial();
  e.niveis["1A"].nivel = 3;
  const plano = L.planoSessao(e, "A", "minima");
  const registros = [reg("1A", 20, 1, { dor: true })];
  const { estado } = L.concluir(e, { plano, registros, inicio: Date.parse(AGORA) }, DEPOIS);
  assert.equal(estado.niveis["1A"].nivel, 2);

  const e1 = L.estadoInicial();
  const plano1 = L.planoSessao(e1, "A", "minima");
  const r1 = [reg("1A", 20, 1, { dor: true })];
  const out1 = L.concluir(e1, { plano: plano1, registros: r1, inicio: Date.parse(AGORA) }, DEPOIS);
  assert.equal(out1.estado.niveis["1A"].nivel, 1);
});

test("9d. concluir: 5C compartilha nível com 5A e não cria entrada 5C", () => {
  const e = L.estadoInicial();
  const plano = L.planoSessao(e, "C", "completa");
  const registros = [reg("5C", 20, 1), reg("5C", 20, 2)];
  const { estado } = L.concluir(e, { plano, registros, inicio: Date.parse(AGORA) }, DEPOIS);
  assert.equal(estado.niveis["5A"].nivel, 2);
  assert.equal("5C" in estado.niveis, false);
});

test("9e. concluir: no último nível, topo incrementa intensificador até 4 e para aí", () => {
  let e = L.estadoInicial();
  e.niveis["1A"].nivel = 7;
  const plano = L.planoSessao(e, "A", "minima");
  const run = (st) => L.concluir(st, { plano, registros: [reg("1A", 20)], inicio: Date.parse(AGORA) }, DEPOIS);

  let out = run(e);
  assert.equal(out.estado.niveis["1A"].intens, 1);
  assert.equal(out.mudancas[0].tipo, "intens");
  e = out.estado;
  for (let i = 0; i < 6; i++) e = run(e).estado;
  assert.equal(e.niveis["1A"].intens, 4);
  assert.equal(e.niveis["1A"].nivel, 7);
});

test("9f. concluir: exercício subirManual (6B2) não sobe mesmo batendo o topo", () => {
  const e = L.estadoInicial();
  const plano = L.planoSessao(e, "B", "completa");
  const registros = [reg("6B2", 1, 1), reg("6B2", 1, 2)];
  const { estado } = L.concluir(e, { plano, registros, inicio: Date.parse(AGORA) }, DEPOIS);
  assert.equal(estado.niveis["6B2"].nivel, 1);
});

test("9g. concluir: descidaTemporaria, reentrada e moido decrementam/resetam; descida impede subida", () => {
  const e = L.estadoInicial();
  e.flags.descidaTemporaria = 2;
  e.flags.reentrada = true;
  e.flags.moido = 3;
  const plano = L.planoSessao(e, "A", "minima");
  const registros = ["1A", "2A", "3A", "4A"].map((id) => reg(id, 20));
  const { estado } = L.concluir(e, { plano, registros, inicio: Date.parse(AGORA) }, DEPOIS);
  assert.equal(estado.flags.descidaTemporaria, 1);
  assert.equal(estado.flags.reentrada, false);
  assert.equal(estado.flags.moido, 2);
  for (const id of ["1A", "2A", "3A", "4A"]) assert.equal(estado.niveis[id].nivel, 1, id);
});

test("9h. concluir: registros incompletos (1 de 2 séries) não alteram nível", () => {
  const e = L.estadoInicial();
  const plano = L.planoSessao(e, "A", "completa");
  const registros = [reg("1A", 20, 1)];
  const { estado, mudancas } = L.concluir(e, { plano, registros, inicio: Date.parse(AGORA) }, DEPOIS);
  assert.equal(estado.niveis["1A"].nivel, 1);
  assert.equal(mudancas.length, 0);
});

test("10. avaliarFaltas: dias sem treinar e ação conforme a regra", () => {
  const com = (data) => ({ historico: [{ id: "x", data }] });

  assert.deepEqual(
    { dias: L.avaliarFaltas(com("2026-12-11T09:00:00"), AGORA).dias, acao: L.avaliarFaltas(com("2026-12-11T09:00:00"), AGORA).acao },
    { dias: 0, acao: "nada" }
  );

  const r15 = L.avaliarFaltas(com("2026-11-27T09:00:00"), AGORA);
  assert.deepEqual({ dias: r15.dias, acao: r15.acao }, { dias: 14, acao: "reentrada" });

  const r31 = L.avaliarFaltas(com("2026-11-11T09:00:00"), AGORA);
  assert.deepEqual({ dias: r31.dias, acao: r31.acao }, { dias: 30, acao: "reentrada" });

  const r32 = L.avaliarFaltas(com("2026-11-10T09:00:00"), AGORA);
  assert.deepEqual({ dias: r32.dias, acao: r32.acao }, { dias: 31, acao: "descer" });

  const vazio = L.avaliarFaltas({ historico: [] }, AGORA);
  assert.equal(vazio.acao, "nada");
  assert.equal(vazio.dias, null);
});

test("11. ultimos28: 28 dias; sessões no mesmo dia ficam com a versão de maior ranking", () => {
  const e = L.estadoInicial();
  assert.equal(L.ultimos28(e, AGORA).length, 28);

  e.historico = [
    { id: "1", data: "2026-12-12T08:00:00", versao: "minima" },
    { id: "2", data: "2026-12-12T18:00:00", versao: "completa" },
  ];
  const dias = L.ultimos28(e, AGORA);
  assert.equal(dias[dias.length - 1].versao, "completa");
});

test("12. vo2Cooper e cinturaAltura", () => {
  assert.equal(L.vo2Cooper(2400), 42.4);
  assert.equal(L.vo2Cooper(null), null);
  assert.equal(L.cinturaAltura(82, 178), 0.46);
});

test("13. migrar e validarBackup", () => {
  assert.deepEqual(L.migrar(null), L.estadoInicial());

  const m = L.migrar({ proxima: "Z", niveis: { "1A": { nivel: 5, intens: 0 } } });
  assert.equal(m.proxima, "A");
  assert.equal(m.niveis["1A"].nivel, 5);
  assert.equal(Object.keys(m.niveis).length, 24);

  assert.equal(L.validarBackup({}), false);
  assert.equal(L.validarBackup(L.estadoInicial()), true);
});

test("14. blocosConcluidos: plano A mínima com 1A e 2A feitos conta 1 bloco", () => {
  const e = L.estadoInicial();
  const plano = L.planoSessao(e, "A", "minima");
  const registros = [reg("1A", 10), reg("2A", 10)];
  assert.equal(L.blocosConcluidos(plano, registros), 1);
});
