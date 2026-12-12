/* Protocolo LASER — dados (fonte única da verdade). Gerado a partir de prompt-treino-laser.txt */
(function (root) {
  "use strict";
  var PROTOCOLO = {
    "nome": "Protocolo LASER",
    "versao": "1.0",
    "ordemSessoes": [
      "A",
      "B",
      "C"
    ],
    "sessoes": {
      "A": {
        "nome": "Base",
        "faisca": "A",
        "blocos": [
          [
            "1A",
            "2A"
          ],
          [
            "3A",
            "4A"
          ],
          [
            "5A",
            "6A"
          ],
          [
            "7A",
            "8A"
          ]
        ]
      },
      "B": {
        "nome": "Força",
        "faisca": "B",
        "blocos": [
          [
            "1B",
            "2B"
          ],
          [
            "3B",
            "4B"
          ],
          [
            "5B",
            "6B1",
            "6B2"
          ],
          [
            "7B",
            "8B1",
            "8B2"
          ]
        ]
      },
      "C": {
        "nome": "Alongado",
        "faisca": "C",
        "blocos": [
          [
            "1C",
            "2C"
          ],
          [
            "3C",
            "4C"
          ],
          [
            "5C",
            "6C"
          ],
          [
            "7C",
            "8C",
            "8C2"
          ]
        ]
      }
    },
    "fases": {
      "adaptacao": {
        "nome": "Fase 1 — Adaptação",
        "ateSessao": 12,
        "series": [
          2,
          2,
          2,
          2
        ],
        "rir": "2–3"
      },
      "escultura": {
        "nome": "Fase 2 — Escultura",
        "series": [
          3,
          3,
          2,
          2
        ],
        "rir": "1–2; última série até a falha técnica"
      }
    },
    "versoes": {
      "completa": {
        "nome": "Completa",
        "minutos": "30–35",
        "blocos": [
          1,
          2,
          3,
          4
        ],
        "series": "fase",
        "aquecimento": "todos",
        "faisca": "sim",
        "selo": "todos"
      },
      "expressa": {
        "nome": "Expressa",
        "minutos": "~13",
        "blocos": [
          1,
          2
        ],
        "series": 2,
        "aquecimento": [
          0,
          2
        ],
        "faisca": "opcional",
        "selo": [
          2
        ]
      },
      "minima": {
        "nome": "Mínima",
        "minutos": "~5",
        "blocos": [
          1,
          2
        ],
        "series": 1,
        "aquecimento": [],
        "faisca": "nao",
        "selo": [],
        "alvo": "até a falha técnica"
      }
    },
    "descanso": {
      "padraoSeg": 40,
      "pesadoSeg": 75,
      "texto": "No par: exercício 1 → 30–45 s → exercício 2 → 30–45 s → repete."
    },
    "cadencia": "Desce em 2–3 s, pausa de 1 s embaixo (músculo alongado, sem relaxar), sobe firme.",
    "regras": {
      "rir": "Pare quando sobrarem 1–2 repetições boas. A última série de cada exercício pode ir até a falha técnica.",
      "subir": "Atingiu o topo da faixa em TODAS as séries com técnica limpa → na próxima vez sobe 1 nível. Nunca suba 2 de uma vez.",
      "serieMecanica": "Série mecânica: faça o máximo no nível atual e, sem descansar, complete no nível anterior até sobrar 1 rep.",
      "dor": "Dor articular acima de 3 de 10 → desça 1 nível nesse exercício.",
      "tecnica": "Rep com técnica quebrada não conta.",
      "nivelInicial": "Escolha o nível em que você faz 12–15 repetições com técnica perfeita."
    },
    "intensificadores": [
      "Nenhum",
      "Pausa de 3 s no ponto alongado (embaixo)",
      "Descida de 5 s",
      "1,5 rep: desce tudo, sobe até a metade, desce de novo, sobe tudo = 1 rep",
      "Faixa estendida até 25–30 reps"
    ],
    "aquecimento": [
      {
        "t": "Polichinelo ou marcha rápida no lugar",
        "seg": 30
      },
      {
        "t": "10 círculos de braço (5 para frente, 5 para trás)"
      },
      {
        "t": "8 agachamentos livres lentos, descendo fundo"
      },
      {
        "t": "5 gato-camelo (de quatro apoios)"
      },
      {
        "t": "Antes da 1ª série dos blocos 1 e 2: 5 reps fáceis do nível anterior"
      }
    ],
    "faisca": {
      "fase1": "Fase 1: faça a Faísca a 6–7 de 10 de esforço.",
      "A": {
        "nome": "Sprint",
        "esforco": "9–10 de 10",
        "passos": [
          {
            "t": "Sprint MÁXIMO: joelho alto, burpee rápido ou subir escada",
            "seg": 20
          },
          {
            "t": "Marcha leve",
            "seg": 105
          },
          {
            "t": "Sprint MÁXIMO",
            "seg": 20
          }
        ]
      },
      "B": {
        "nome": "Saltos",
        "esforco": "Máximo; aterrisse macio, joelhos alinhados com os pés",
        "alternativa": "Osteoporose avançada ou dor no joelho: agachamentos rápidos sem salto.",
        "passos": [
          {
            "t": "Rodada 1: 5 saltos verticais máximos + 5 saltos laterais"
          },
          {
            "t": "Descanso",
            "seg": 40
          },
          {
            "t": "Rodada 2: 5 saltos verticais máximos + 5 saltos laterais"
          },
          {
            "t": "Descanso",
            "seg": 40
          },
          {
            "t": "Rodada 3: 5 saltos verticais máximos + 5 saltos laterais"
          }
        ]
      },
      "C": {
        "nome": "4 minutos",
        "esforco": "85–90%: você só consegue falar 2–3 palavras",
        "passos": [
          {
            "t": "Corrida no lugar",
            "seg": 60
          },
          {
            "t": "Joelho alto",
            "seg": 60
          },
          {
            "t": "Polichinelo",
            "seg": 60
          },
          {
            "t": "Boxe de sombra",
            "seg": 60
          }
        ]
      }
    },
    "selo": [
      {
        "t": "Agachamento profundo segurado (calcanhares no chão; pode segurar na parede)",
        "seg": 30
      },
      {
        "t": "Alongamento do flexor do quadril na parede (peito do pé de trás na parede, glúteo apertado)",
        "seg": 30,
        "porLado": true
      },
      {
        "t": "Equilíbrio numa perna (progressão: olhos fechados)",
        "seg": 30,
        "porLado": true
      },
      {
        "t": "Sentar no chão de pernas cruzadas e levantar sem nenhum apoio (1 vez)"
      }
    ],
    "faltas": [
      {
        "ateDias": 13,
        "acao": "nada",
        "texto": "Segue a fila, mesmos níveis."
      },
      {
        "ateDias": 30,
        "acao": "reentrada",
        "texto": "1ª sessão de volta com 2 séries em tudo e RIR 3."
      },
      {
        "ateDias": null,
        "acao": "descer",
        "texto": "Desça 1 nível em tudo por 4 sessões e depois volte ao seu nível."
      }
    ],
    "exercicios": {
      "1A": {
        "nome": "Agachamento — escada pistol",
        "slot": "Joelho",
        "musculos": "quadríceps, glúteos, adutores",
        "medida": "reps",
        "faixa": [
          8,
          20
        ],
        "pesado": true,
        "como": "Pés na largura dos ombros, pontas levemente para fora. Desça sentando entre os calcanhares, joelhos na direção dos pés, calcanhares no chão. Pausa de 1 s embaixo sem relaxar. Suba empurrando o chão.",
        "erros": "Joelhos caindo para dentro; calcanhar saindo do chão; descer rápido demais.",
        "niveis": [
          {
            "nome": "Agachamento segurando a parede"
          },
          {
            "nome": "Agachamento livre profundo (coxa abaixo da linha do joelho)"
          },
          {
            "nome": "Agachamento livre com pausa de 3 s embaixo"
          },
          {
            "nome": "Agachamento cossaco (peso numa perna, a outra estica ao lado)",
            "porLado": true
          },
          {
            "nome": "Agachamento patinador (joelho de trás toca o chão de leve)",
            "porLado": true
          },
          {
            "nome": "Pistol com uma mão na parede",
            "porLado": true
          },
          {
            "nome": "Pistol livre",
            "porLado": true
          }
        ]
      },
      "1B": {
        "nome": "Afundo — escada búlgaro",
        "slot": "Joelho",
        "musculos": "quadríceps, glúteo máximo, adutores",
        "medida": "reps",
        "faixa": [
          8,
          20
        ],
        "pesado": true,
        "como": "Passo largo, tronco levemente inclinado à frente. Desça até o joelho de trás quase tocar o chão. O joelho da frente pode passar da ponta do pé. Empurre com o pé da frente.",
        "erros": "Joelho da frente caindo para dentro; passo curto demais; quicar embaixo.",
        "niveis": [
          {
            "nome": "Afundo parado com uma mão na parede",
            "porLado": true
          },
          {
            "nome": "Afundo parado livre",
            "porLado": true
          },
          {
            "nome": "Afundo reverso (passo para trás e volta)",
            "porLado": true
          },
          {
            "nome": "Afundo parado com pausa de 3 s embaixo",
            "porLado": true
          },
          {
            "nome": "Búlgaro na parede (peito do pé de trás apoiado na parede, altura do joelho)",
            "porLado": true
          },
          {
            "nome": "Búlgaro na parede com pausa de 3 s + 1,5 rep",
            "porLado": true
          }
        ]
      },
      "1C": {
        "nome": "Sissy / nórdico reverso — quadríceps alongado",
        "slot": "Joelho",
        "musculos": "quadríceps (reto femoral)",
        "medida": "reps",
        "faixa": [
          8,
          20
        ],
        "como": "Superfície macia sob os joelhos. Corpo reto dos joelhos à cabeça; o movimento acontece só no joelho. Desça devagar até onde controla.",
        "erros": "Dobrar o quadril; descer além do controle; insistir com dor no joelho (fique em N1–N2).",
        "niveis": [
          {
            "nome": "Nórdico reverso parcial (ajoelhado, inclina para trás 20–30°)"
          },
          {
            "nome": "Sissy squat com mão na parede (na ponta dos pés, joelhos à frente, quadril estendido)"
          },
          {
            "nome": "Nórdico reverso profundo (até ~60°)"
          },
          {
            "nome": "Sissy squat completo com pausa de 2 s embaixo"
          },
          {
            "nome": "Nórdico reverso completo com braços acima da cabeça"
          }
        ]
      },
      "2A": {
        "nome": "Viúva-negra fechada",
        "slot": "Puxar",
        "musculos": "dorsal, redondo maior, deltoide posterior, romboides",
        "medida": "reps",
        "faixa": [
          8,
          20
        ],
        "como": "Deitado de costas, joelhos dobrados, cotovelos a 90° junto ao corpo, antebraços para o teto. Empurre os COTOVELOS contra o chão: o tronco superior sobe e as escápulas se juntam e descem. 1 s no topo, desça em 3 s.",
        "erros": "Empurrar com as mãos em vez dos cotovelos; arquear a lombar; subir com impulso.",
        "niveis": [
          {
            "nome": "Joelhos dobrados"
          },
          {
            "nome": "Pernas estendidas"
          },
          {
            "nome": "Pernas estendidas + pausa de 3 s no topo"
          },
          {
            "nome": "Unilateral assistida (um cotovelo faz ~80% da força)",
            "porLado": true
          },
          {
            "nome": "Unilateral (outro braço cruzado no peito)",
            "porLado": true
          }
        ]
      },
      "2B": {
        "nome": "Remada contra a perna (autorresistida)",
        "slot": "Puxar",
        "musculos": "dorsal, costas médias, bíceps",
        "medida": "reps",
        "faixa": [
          8,
          12
        ],
        "como": "Sentado no chão, tronco ereto, um joelho dobrado. Segure atrás da coxa, perto do joelho, com a mão do mesmo lado. A perna tenta se afastar do peito; o braço rema o cotovelo para trás em ~3 s. Na volta a perna vence devagar em ~3 s com o braço resistindo.",
        "erros": "Fazer sem intenção real de força; girar o tronco; encolher o ombro.",
        "niveis": [
          {
            "nome": "Esforço 6 de 10",
            "porLado": true
          },
          {
            "nome": "Esforço 7 de 10",
            "porLado": true
          },
          {
            "nome": "Esforço 8 de 10",
            "porLado": true
          },
          {
            "nome": "Esforço 8 de 10 + 3 s de contração com o cotovelo atrás",
            "porLado": true
          },
          {
            "nome": "Esforço 9 de 10 + volta em 5 s",
            "porLado": true
          }
        ]
      },
      "2C": {
        "nome": "Costas altas — Y-T-W → viúva aberta",
        "slot": "Puxar",
        "musculos": "trapézio médio e inferior, romboides, deltoide posterior",
        "medida": "reps",
        "faixa": [
          8,
          20
        ],
        "como": "Na viúva aberta, igual à 2A, mas com os cotovelos afastados do corpo a ~60–80° (T baixo). Escápulas juntas no topo.",
        "erros": "Encolher os ombros em direção às orelhas; usar impulso.",
        "niveis": [
          {
            "nome": "Y-T-W de bruços (cada letra = 1 rep, 2 s no alto)"
          },
          {
            "nome": "Viúva-negra aberta, joelhos dobrados"
          },
          {
            "nome": "Viúva aberta, pernas estendidas"
          },
          {
            "nome": "Viúva aberta + pausa de 3 s no topo"
          },
          {
            "nome": "Viúva aberta unilateral assistida",
            "porLado": true
          }
        ]
      },
      "3A": {
        "nome": "Flexão — escada peito",
        "slot": "Empurrar",
        "musculos": "peitoral, tríceps, deltoide anterior, serrátil",
        "medida": "reps",
        "faixa": [
          8,
          20
        ],
        "como": "Mãos um pouco mais largas que os ombros, cotovelos a ~45° do tronco, corpo em prancha. Desça até o peito ficar a 2–3 cm do chão, pausa de 1 s, suba empurrando o chão para longe.",
        "erros": "Quadril caindo; cotovelos abertos em T; meia descida.",
        "niveis": [
          {
            "nome": "Flexão na parede"
          },
          {
            "nome": "Flexão com joelhos no chão"
          },
          {
            "nome": "Flexão padrão"
          },
          {
            "nome": "Flexão com pausa de 2 s embaixo"
          },
          {
            "nome": "Flexão arqueiro",
            "porLado": true
          },
          {
            "nome": "Flexão pseudo-planche (mãos na altura da cintura, ombros à frente das mãos)"
          },
          {
            "nome": "Flexão de um braço (pernas bem abertas)",
            "porLado": true
          }
        ]
      },
      "3B": {
        "nome": "Pike → parada de mão — escada ombro",
        "slot": "Empurrar",
        "musculos": "deltoides anterior e lateral, tríceps, trapézio superior",
        "medida": "reps",
        "faixa": [
          8,
          20
        ],
        "como": "Mãos na largura dos ombros, quadril alto. Desça o topo da cabeça até um ponto ~15 cm à frente das mãos (triângulo), cotovelos a ~45°. Empurre de volta.",
        "erros": "Cabeça descendo entre as mãos; cotovelos abertos; perder o quadril alto.",
        "cuidado": "Pressão alta, glaucoma, problemas de retina, labirintite ou cervical: fale com seu médico antes do N3 em diante. Na dúvida, fique no N2.",
        "niveis": [
          {
            "nome": "Pike com pés longe das mãos"
          },
          {
            "nome": "Pike com pés perto das mãos"
          },
          {
            "nome": "Pike com pés na parede (corpo em L)"
          },
          {
            "nome": "Parada de mão na parede, só a descida em 3–5 s",
            "faixa": [
              3,
              10
            ]
          },
          {
            "nome": "Flexão em parada de mão na parede, meia amplitude",
            "faixa": [
              3,
              10
            ]
          },
          {
            "nome": "Flexão em parada de mão na parede completa",
            "faixa": [
              3,
              10
            ]
          }
        ]
      },
      "3C": {
        "nome": "Flexão fechada / tríceps",
        "slot": "Empurrar",
        "musculos": "tríceps, peitoral, deltoide anterior",
        "medida": "reps",
        "faixa": [
          8,
          20
        ],
        "como": "Cotovelos junto ao corpo. Nas versões esfinge, parta da prancha sobre os antebraços e estenda os cotovelos até apoiar só nas mãos; volte devagar.",
        "erros": "Cotovelos abrindo; quadril subindo; descer sem controle.",
        "niveis": [
          {
            "nome": "Extensão de tríceps na parede (antebraços na parede → braços esticados)"
          },
          {
            "nome": "Flexão diamante de joelhos"
          },
          {
            "nome": "Flexão fechada (mãos na largura dos ombros, cotovelos colados)"
          },
          {
            "nome": "Flexão diamante"
          },
          {
            "nome": "Esfinge de joelhos (antebraços → mãos)"
          },
          {
            "nome": "Esfinge completa (pés no chão)"
          }
        ]
      },
      "4A": {
        "nome": "Ponte de glúteo — escada unilateral",
        "slot": "Quadril",
        "musculos": "glúteo máximo, posterior de coxa",
        "medida": "reps",
        "faixa": [
          8,
          20
        ],
        "como": "Deitado, joelhos dobrados, pés perto do quadril. Encaixe a pelve e suba o quadril apertando o glúteo até ficar reto dos ombros aos joelhos. 2 s no topo, desça em 2 s.",
        "erros": "Arquear a lombar no topo; empurrar com a ponta dos pés.",
        "niveis": [
          {
            "nome": "Ponte bilateral"
          },
          {
            "nome": "Ponte bilateral com pés juntos + pausa de 3 s no topo"
          },
          {
            "nome": "Ponte unilateral",
            "porLado": true
          },
          {
            "nome": "Ponte unilateral com pausa de 3 s no topo",
            "porLado": true
          },
          {
            "nome": "Ponte unilateral com 1,5 rep",
            "porLado": true
          }
        ]
      },
      "4B": {
        "nome": "Stiff unilateral — posterior alongado",
        "slot": "Quadril",
        "musculos": "posterior de coxa, glúteo máximo, eretores",
        "medida": "reps",
        "faixa": [
          8,
          20
        ],
        "como": "Em pé numa perna, joelho levemente dobrado e fixo. Leve o quadril para trás com as costas retas; tronco desce e a perna livre sobe atrás. Desça em 3 s até alongar forte o posterior. Suba apertando o glúteo.",
        "erros": "Arredondar as costas; dobrar o joelho de apoio durante a descida; girar o quadril.",
        "niveis": [
          {
            "nome": "Bom-dia com as duas pernas, descida de 3 s"
          },
          {
            "nome": "Stiff unilateral com a ponta dos dedos na parede",
            "porLado": true
          },
          {
            "nome": "Stiff unilateral livre, descida de 3 s",
            "porLado": true
          },
          {
            "nome": "Stiff unilateral com braços à frente + pausa de 2 s embaixo",
            "porLado": true
          },
          {
            "nome": "Stiff unilateral com braços à frente + 1,5 rep",
            "porLado": true
          }
        ]
      },
      "4C": {
        "nome": "Ponte de isquiotibiais — perna estendida",
        "slot": "Quadril",
        "musculos": "posterior de coxa, glúteos",
        "medida": "reps",
        "faixa": [
          8,
          20
        ],
        "como": "Deitado, apoio só nos calcanhares. Quanto mais estendidas as pernas, mais difícil. Suba o quadril sem arquear a lombar.",
        "erros": "Arquear a lombar; insistir com cãibra (volte 1 nível).",
        "niveis": [
          {
            "nome": "Ponte com calcanhares longe do quadril"
          },
          {
            "nome": "Caminhada de calcanhar (3–4 passinhos para longe e volta = 1 rep)"
          },
          {
            "nome": "Ponte de perna estendida bilateral"
          },
          {
            "nome": "Ponte de perna estendida unilateral",
            "porLado": true
          },
          {
            "nome": "Ponte de perna estendida unilateral + pausa de 3 s",
            "porLado": true
          }
        ]
      },
      "5A": {
        "nome": "Elevação lateral na parede",
        "slot": "Ombros",
        "musculos": "deltoide lateral",
        "medida": "reps",
        "faixa": [
          8,
          20
        ],
        "como": "De lado para a parede, braço junto ao corpo, cotovelo a 90°, parte de fora do cotovelo na parede, pés afastados. Deixe o corpo reto inclinar até a parede (braço prensado). Empurre a parede com a lateral do cotovelo até voltar à vertical. Desça em 3 s. 1 pé = o comprimento do seu pé.",
        "erros": "Dobrar o quadril; empurrar com a mão em vez do cotovelo; encolher o ombro.",
        "niveis": [
          {
            "nome": "Pés a 1 pé da parede",
            "porLado": true
          },
          {
            "nome": "Pés a 2 pés da parede",
            "porLado": true
          },
          {
            "nome": "Pés a 3 pés da parede",
            "porLado": true
          },
          {
            "nome": "Pés a 3 pés + pausa de 2 s com o braço prensado",
            "porLado": true
          },
          {
            "nome": "Pés a 4 pés + 1,5 rep",
            "porLado": true
          }
        ]
      },
      "5B": {
        "nome": "Deltoide posterior na parede (viúva em pé)",
        "slot": "Ombros",
        "musculos": "deltoide posterior, trapézio médio, romboides",
        "medida": "reps",
        "faixa": [
          8,
          20
        ],
        "como": "De costas para a parede, pés afastados, braços em T com cotovelos a 90° na altura dos ombros. Incline para trás, reto, até os cotovelos tocarem a parede. Empurre com os cotovelos até voltar à vertical. Desça em 3 s.",
        "erros": "Dobrar o quadril; encolher os ombros; cotovelos caindo.",
        "niveis": [
          {
            "nome": "Pés a 1 pé da parede"
          },
          {
            "nome": "Pés a 2 pés da parede"
          },
          {
            "nome": "Pés a 3 pés da parede"
          },
          {
            "nome": "Pés a 3 pés + pausa de 3 s com os cotovelos na parede"
          },
          {
            "nome": "Unilateral, pés a 2 pés",
            "porLado": true
          }
        ]
      },
      "5C": {
        "nome": "Elevação lateral na parede",
        "slot": "Ombros",
        "compartilhaNivelCom": "5A"
      },
      "6A": {
        "nome": "Rosca com a perna",
        "slot": "Braços",
        "musculos": "bíceps",
        "medida": "reps",
        "faixa": [
          8,
          12
        ],
        "como": "Em pé numa perna, costas na parede. Mãos entrelaçadas sob a coxa da outra perna, perto do joelho, palmas para cima. Traga o joelho ao peito só com a força dos braços em 3 s; desça em 3 s. Troque a perna de apoio a cada série.",
        "erros": "Ajudar com a perna; balançar o tronco; encurtar a descida.",
        "niveis": [
          {
            "nome": "Perna relaxada (só o peso dela)"
          },
          {
            "nome": "A perna empurra para baixo com força 5 de 10"
          },
          {
            "nome": "A perna empurra com força 7 de 10"
          },
          {
            "nome": "Força 8 de 10 + pausa de 2 s com o cotovelo a 90°"
          },
          {
            "nome": "Unilateral: uma mão só, perna empurrando 5 de 10",
            "porLado": true
          }
        ]
      },
      "6B1": {
        "nome": "Prancha nas pontas dos dedos",
        "slot": "Braços",
        "musculos": "flexores dos dedos, antebraço (preensão)",
        "medida": "seg",
        "faixa": [
          20,
          45
        ],
        "como": "Apoio na ponta dos 5 dedos, dedos levemente dobrados e firmes. Se doer a articulação dos dedos, use os punhos fechados.",
        "erros": "Dedos colapsando; prender a respiração.",
        "niveis": [
          {
            "nome": "Prancha alta de joelhos nas pontas dos dedos"
          },
          {
            "nome": "Prancha alta completa nas pontas dos dedos"
          },
          {
            "nome": "Flexão de joelhos nas pontas dos dedos",
            "medida": "reps",
            "faixa": [
              8,
              20
            ]
          },
          {
            "nome": "Flexão nas pontas dos dedos",
            "medida": "reps",
            "faixa": [
              8,
              20
            ]
          }
        ]
      },
      "6B2": {
        "nome": "Pescoço isométrico (4 direções x 10 s)",
        "slot": "Braços",
        "musculos": "músculos do pescoço",
        "medida": "feito",
        "subirManual": true,
        "como": "A mão é a resistência: frente (mão na testa), trás (mãos atrás da cabeça), lado direito, lado esquerdo — 10 s cada. A cabeça não se move. Respire normalmente.",
        "erros": "Mover a cabeça; força acima do nível.",
        "cuidado": "Dor no pescoço ou hérnia cervical: pule este exercício.",
        "niveis": [
          {
            "nome": "Força 5 de 10"
          },
          {
            "nome": "Força 6 de 10"
          },
          {
            "nome": "Força 7 de 10"
          }
        ]
      },
      "6C": {
        "nome": "Rosca martelo com a perna",
        "slot": "Braços",
        "musculos": "braquial, braquiorradial, bíceps",
        "medida": "reps",
        "faixa": [
          8,
          12
        ],
        "niveisDe": "6A",
        "como": "Igual à rosca com a perna, mas com as mãos uma de cada lado da coxa, dedos por baixo, polegares para cima (pegada neutra).",
        "erros": "Ajudar com a perna; balançar o tronco."
      },
      "7A": {
        "nome": "Anti-extensão (dead bug → canoa)",
        "slot": "Core",
        "musculos": "reto abdominal, transverso",
        "medida": "reps",
        "faixa": [
          8,
          15
        ],
        "como": "Lombar COLADA no chão o tempo todo. Se ela descolar, a rep ou o tempo param ali.",
        "erros": "Lombar arqueando; prender a respiração.",
        "niveis": [
          {
            "nome": "Dead bug (braço e perna opostos estendem em 3 s)",
            "porLado": true
          },
          {
            "nome": "Dead bug com perna estendida até 5 cm do chão",
            "porLado": true
          },
          {
            "nome": "Canoa grupada (joelhos dobrados)",
            "medida": "seg",
            "faixa": [
              20,
              45
            ]
          },
          {
            "nome": "Canoa completa (braços acima da cabeça, pernas a ~15 cm do chão)",
            "medida": "seg",
            "faixa": [
              20,
              45
            ]
          },
          {
            "nome": "Canoa com balanço (hollow rocks)",
            "faixa": [
              10,
              25
            ]
          }
        ]
      },
      "7B": {
        "nome": "Prancha lateral",
        "slot": "Core",
        "musculos": "oblíquos, quadrado lombar, glúteo médio",
        "medida": "seg",
        "faixa": [
          20,
          45
        ],
        "como": "Corpo reto da cabeça aos pés, cotovelo sob o ombro, quadril alto.",
        "erros": "Quadril caindo ou indo para trás.",
        "niveis": [
          {
            "nome": "Prancha lateral de joelhos",
            "porLado": true
          },
          {
            "nome": "Prancha lateral completa",
            "porLado": true
          },
          {
            "nome": "Prancha lateral com elevação de quadril",
            "medida": "reps",
            "faixa": [
              8,
              20
            ],
            "porLado": true
          },
          {
            "nome": "Prancha lateral estrela (perna de cima elevada)",
            "porLado": true
          },
          {
            "nome": "Estrela + elevação de quadril",
            "medida": "reps",
            "faixa": [
              8,
              20
            ],
            "porLado": true
          }
        ]
      },
      "7C": {
        "nome": "Tanquinho (abdominal)",
        "slot": "Core",
        "musculos": "reto abdominal, flexores do quadril",
        "medida": "reps",
        "faixa": [
          8,
          20
        ],
        "como": "Enrole a coluna (não só levante as pernas ou a cabeça). Desça em 3 s.",
        "erros": "Puxar o pescoço; usar impulso; lombar arqueando.",
        "niveis": [
          {
            "nome": "Abdominal curto com 2 s de contração"
          },
          {
            "nome": "Abdominal reverso (quadril sai do chão)"
          },
          {
            "nome": "Elevação de pernas estendidas deitado, lombar colada"
          },
          {
            "nome": "Canivete (V-up)"
          },
          {
            "nome": "L-sit grupado no chão (mãos ou punhos no chão, quadril e pés no ar)",
            "medida": "seg",
            "faixa": [
              10,
              30
            ]
          }
        ]
      },
      "8A": {
        "nome": "Panturrilha inclinada na parede",
        "slot": "Panturrilha",
        "musculos": "gastrocnêmio",
        "medida": "reps",
        "faixa": [
          10,
          25
        ],
        "como": "Mãos na parede, corpo reto inclinado à frente, joelhos estendidos. Suba na ponta do pé o máximo, 1 s no topo, desça em 2 s, segure 2 s embaixo com o calcanhar no chão (alongado).",
        "erros": "Dobrar os joelhos; quicar embaixo; subir pela metade.",
        "niveis": [
          {
            "nome": "Bilateral"
          },
          {
            "nome": "Unilateral",
            "porLado": true
          },
          {
            "nome": "Unilateral + pausa de 3 s embaixo",
            "porLado": true
          },
          {
            "nome": "Unilateral + 1,5 rep",
            "porLado": true
          }
        ]
      },
      "8B1": {
        "nome": "Panturrilha de joelho dobrado (sóleo)",
        "slot": "Panturrilha",
        "musculos": "sóleo",
        "medida": "reps",
        "faixa": [
          10,
          25
        ],
        "como": "Mão na parede, joelho dobrado ~30–45° e mantido. Suba e desça na ponta do pé com pausa de 2 s embaixo.",
        "erros": "Esticar o joelho durante a subida.",
        "niveis": [
          {
            "nome": "Bilateral"
          },
          {
            "nome": "Unilateral",
            "porLado": true
          },
          {
            "nome": "Unilateral + pausa de 3 s embaixo",
            "porLado": true
          }
        ]
      },
      "8B2": {
        "nome": "Tibial na parede",
        "slot": "Panturrilha",
        "musculos": "tibial anterior",
        "medida": "reps",
        "faixa": [
          15,
          30
        ],
        "como": "Costas na parede, pernas retas, calcanhares afastados dela. Levante as pontas dos pés o máximo e desça devagar.",
        "erros": "Dobrar o quadril; movimento curto.",
        "niveis": [
          {
            "nome": "Calcanhares a 1 pé da parede"
          },
          {
            "nome": "Calcanhares a 2 pés da parede"
          },
          {
            "nome": "Calcanhares a 3 pés da parede"
          }
        ]
      },
      "8C": {
        "nome": "Panturrilha inclinada na parede",
        "slot": "Panturrilha",
        "compartilhaNivelCom": "8A"
      },
      "8C2": {
        "nome": "Tibial na parede",
        "slot": "Panturrilha",
        "compartilhaNivelCom": "8B2"
      }
    },
    "testes": [
      {
        "id": "flexoes",
        "nome": "Flexões máximas seguidas (técnica perfeita)",
        "unidade": "reps",
        "referencia": 40,
        "nota": "Mais de 40 associou-se a risco cardiovascular muito menor em homens ativos (Yang 2019)."
      },
      {
        "id": "sentarLevantar",
        "nome": "Sentar-levantar do chão",
        "unidade": "pontos (0–10)",
        "referencia": 10,
        "nota": "Sente de pernas cruzadas e levante. 5 pontos para sentar + 5 para levantar; −1 por apoio (mão, joelho, antebraço, lateral da perna), −0,5 por desequilíbrio (Brito 2012)."
      },
      {
        "id": "equilibrioAberto",
        "nome": "Equilíbrio numa perna, olhos abertos",
        "unidade": "s",
        "referencia": 10,
        "nota": "Mínimo de 10 s (Araujo 2022)."
      },
      {
        "id": "equilibrioFechado",
        "nome": "Equilíbrio numa perna, olhos fechados",
        "unidade": "s",
        "referencia": 30,
        "nota": "Meta própria do protocolo."
      },
      {
        "id": "cintura",
        "nome": "Cintura (na altura do umbigo)",
        "unidade": "cm"
      },
      {
        "id": "altura",
        "nome": "Altura",
        "unidade": "cm"
      },
      {
        "id": "fcRepouso",
        "nome": "Frequência cardíaca de repouso ao acordar",
        "unidade": "bpm",
        "nota": "Tendência de queda = condicionamento melhorando."
      },
      {
        "id": "cooper",
        "nome": "Teste de Cooper (12 min, opcional, a cada 3 meses)",
        "unidade": "m",
        "opcional": true,
        "nota": "VO2máx estimado = (metros − 504,9) ÷ 44,73."
      }
    ],
    "calculos": {
      "cinturaAltura": "cintura ÷ altura; meta menor que 0,5 (Ashwell 2012)",
      "vo2Cooper": "(cooper − 504.9) / 44.73"
    },
    "guia": [
      {
        "titulo": "As 10 regras",
        "texto": "1) Faça sempre a próxima sessão da fila A → B → C. 2) Faltou? Continue da próxima; nada se perde. 3) Toda sessão treina o corpo inteiro. 4) Completa ~30–35 min, Expressa ~13 min, Mínima ~5 min; todas contam. 5) Cada exercício tem uma escada de níveis. 6) Atingiu o topo da faixa em todas as séries → sobe 1 nível. 7) Pare com 1–2 reps sobrando; a última série pode ir até a falha técnica. 8) Desce em 2–3 s, pausa de 1 s embaixo, sobe firme. 9) Dor articular acima de 3/10 → desça 1 nível. 10) Fora do treino: 7–10 mil passos, proteína ~1,6 g/kg/dia, sono de 7 h ou mais."
      },
      {
        "titulo": "Por que funciona",
        "texto": "Peso corporal gera hipertrofia semelhante à de cargas externas quando a série chega perto da falha (Kikuchi 2017; Schoenfeld 2017). Mais volume semanal gera mais músculo com retornos decrescentes, e a frequência quase não muda a hipertrofia com o mesmo volume (Pelland 2024). Treinar o músculo alongado tende a gerar igual ou mais hipertrofia (Pedrosa 2022; Maeo 2021/2023; Wolf 2023). Pausas de 3 semanas não reduziram o resultado de 6 meses (Ogasawara 2013)."
      },
      {
        "titulo": "Pares e descanso",
        "texto": "Exercício 1 → 30–45 s → exercício 2 → 30–45 s → repete. Cada músculo descansa ~90 s, a faixa que a pesquisa indica (Singer 2024). Pernas pesadas: até 60–90 s."
      },
      {
        "titulo": "Faltas",
        "texto": "1–13 dias: segue a fila. 14–30 dias: 1ª sessão com 2 séries e RIR 3. Mais de 30 dias: desça 1 nível por 4 sessões e volte. Nunca faça 2 sessões no mesmo dia para compensar."
      },
      {
        "titulo": "Sinais de excesso",
        "texto": "Dois ou mais por 3+ dias: sono pior, força caindo, dores articulares, irritação, frequência cardíaca de repouso 5+ bpm acima do normal. Faça 3–5 sessões na versão Expressa com RIR 3."
      },
      {
        "titulo": "Fora do treino",
        "texto": "Passos: benefício até ~6–8 mil/dia (60+ anos) e ~8–10 mil/dia (menos de 60) (Paluch 2022). 3–4 rajadas de ~1 min de esforço vigoroso por dia (Stamatakis 2022). Proteína ~1,6 g/kg/dia (até 2,2) em 3–5 refeições (Morton 2018; Schoenfeld & Aragon 2018). Para secar sem perder músculo: perder 0,5–1% do peso por semana (Helms 2014). Cintura menor que metade da altura. Creatina 3–5 g/dia é opcional (Kreider 2017). Sono de 7 h ou mais."
      },
      {
        "titulo": "Segurança",
        "texto": "Doença cardíaca, pressão alta não controlada, diabetes com complicações, dor no peito, desmaios, cirurgia recente ou gravidez: libere com seu médico antes, principalmente a Faísca e a parada de mão. Dor muscular tardia nos primeiros dias é normal; dor articular aguda não é. Solte o ar no esforço e não prenda a respiração nas isometrias."
      },
      {
        "titulo": "Honestidade",
        "texto": "Nenhum treino torna alguém imortal. A combinação de força, condicionamento, equilíbrio, movimento diário, sono e dieta é a maior redução de risco conhecida fora da medicina. Os dados de longevidade são majoritariamente observacionais. Sem barra, a puxada é o ponto mais limitado; a autorresistência funciona, mas exige intenção real de força."
      }
    ]
  };
  root.PROTOCOLO = PROTOCOLO;
  if (typeof module !== "undefined" && module.exports) module.exports = PROTOCOLO;
})(typeof globalThis !== "undefined" ? globalThis : this);
