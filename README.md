# Protocolo LASER

Treino diário de corpo inteiro só com peso corporal, para fisiculturismo natural, estética e longevidade, com base em evidência científica.

**Abrir o app: https://messiastech.github.io/protocolo-laser/**

## O que é

O Protocolo LASER é um app web (PWA) que organiza um treino de corpo inteiro feito apenas com o peso do corpo, no chão e na parede, sem barra, porta ou toalha. O app cuida da sequência das sessões, da progressão dos exercícios e do registro da evolução, incluindo testes de longevidade a cada 4 semanas.

Destaques:

- Fila de sessões A → B → C, independente do calendário.
- Três versões do dia: Completa, Expressa e Mínima.
- Progressão automática por escada de níveis, com intensificadores no último nível.
- Faltas não quebram a sequência.
- Bonecos animados em SVG no ritmo certo de cada exercício.
- Voz em português, bipes e metrônomo sintetizados.
- Funciona offline após a primeira abertura.
- Dados ficam só no aparelho.

## Como usar em 1 minuto

1. Abra o app no celular ou no computador.
2. Instale-o (menu do navegador → Instalar app) para usar offline.
3. Na aba Hoje, escolha a versão do dia (a sugerida fica destacada).
4. Siga a tela Treino: aquecimento, séries com contador e descanso automático.
5. Ao final, confira o Resumo (o que sobe ou desce na próxima vez) e salve.

Manual completo: [INSTRUCOES.md](INSTRUCOES.md)

## O treino

| Sessão | Bloco 1 | Bloco 2 | Bloco 3 | Bloco 4 | Faísca |
|---|---|---|---|---|---|
| A — Base | Agachamento (escada até pistol) ⇄ Viúva-negra fechada | Flexão ⇄ Ponte de glúteo | Elevação lateral na parede ⇄ Rosca com a perna | Anti-extensão (dead bug → canoa) ⇄ Panturrilha inclinada na parede | Sprint |
| B — Força | Afundo (até búlgaro) ⇄ Remada contra a perna (autorresistida) | Pike → parada de mão ⇄ Stiff unilateral | Deltoide posterior na parede ⇄ Prancha nas pontas dos dedos ⇄ Pescoço isométrico (4 direções × 10 s) | Prancha lateral ⇄ Panturrilha de joelho dobrado (sóleo) ⇄ Tibial na parede | Saltos |
| C — Alongado | Sissy / nórdico reverso ⇄ Costas altas (Y-T-W → viúva aberta) | Flexão fechada / tríceps ⇄ Ponte de isquiotibiais | Elevação lateral na parede ⇄ Rosca martelo com a perna | Tanquinho ⇄ Panturrilha inclinada na parede ⇄ Tibial na parede | 4 minutos |

Cada sessão tem aquecimento (~2 min), quatro blocos de pares ou trios alternados, Faísca (condicionamento curto) e Selo (mobilidade e equilíbrio, ~2 min).

**Versões do dia.** Completa (~30–35 min, tudo), Expressa (~13 min, blocos 1 e 2 com 2 séries e equilíbrio; Faísca opcional) e Mínima (~5 min, 1 série de cada exercício dos blocos 1 e 2, até a falha técnica). Todas contam e avançam a fila.

**Fases.** Fase 1 — Adaptação (primeiras 12 sessões): 2 séries em tudo, parando com 2–3 repetições sobrando (RIR 2–3). Fase 2 — Escultura: 3 séries nos blocos 1 e 2, 2 nos blocos 3 e 4, RIR 1–2, e a última série de cada exercício pode ir até a falha técnica.

## Tecnologia

Zero dependências e zero etapa de build: HTML, CSS e JavaScript puros.

- **PWA instalável:** Web App Manifest com atalhos e ícone mascarável, para instalar no celular ou no computador.
- **Service Worker cache-first versionado:** guarda o app no aparelho; após a 1ª abertura funciona 100% offline.
- **View Transitions API:** transições suaves entre as telas.
- **Web Speech API:** voz em pt-BR para o roteiro da Faísca, do Selo e das séries.
- **Web Audio API:** bipes e metrônomo sintetizados, sem arquivos de áudio.
- **Vibration API:** vibração em marcos do treino (quando o aparelho suporta).
- **Screen Wake Lock API:** a tela não apaga durante o treino.
- **IntersectionObserver:** anima só os bonecos visíveis na tela, poupando bateria.
- **Elemento `<dialog>` nativo:** janelas de confirmação e avisos, com acessibilidade embutida.
- **Web Share API:** compartilha o arquivo de backup no celular.
- **Bonecos em SVG com cinemática inversa de 2 ossos:** 29 animações, com joelhos e cotovelos calculados a cada quadro.
- **CSS moderno:** oklch, color-mix, conic-gradient, unidades dvh, safe-area para iPhone com notch, tema claro e escuro e estilo de impressão.
- **Acessibilidade:** rótulos ARIA, foco visível, alvos de toque de no mínimo 48 px e efeitos decorativos que respeitam a preferência de reduzir movimento.
- **Testes automatizados:** a lógica de progressão fica em funções puras, com 27 testes no `node:test`.

## Nota sobre o GPT-6.3 Astra

Foi pesquisado o GPT-6.3 Astra, modelo da OpenAI lançado em 11/12/2026, com o recurso "Sites". Não há documentação pública de quais tecnologias de front-end ele usa, então não havia nada concreto a copiar. O site foi construído com as APIs padrão e documentadas da plataforma web (MDN/W3C) listadas acima.

## Estrutura do projeto

```
protocolo-laser/
├── index.html              página única do app
├── manifest.webmanifest    instalação (PWA)
├── sw.js                   service worker (offline); aumente VERSAO ao publicar
├── css/
│   └── app.css             estilo
├── js/
│   ├── data.js             dados do protocolo (exercícios, escadas, sessões, textos)
│   ├── logic.js            regras (fila, fases, progressão, faltas) em funções puras
│   ├── figures.js          bonecos animados em SVG
│   ├── fx.js               som, voz, vibração, tela acesa
│   └── app.js              interface e rotas
├── icons/                  ícones (gerados por tools/make-icons.mjs)
├── tests/
│   └── logic.test.js       27 testes da lógica
├── tools/
│   ├── make-icons.mjs      gera os ícones PNG sem dependências
│   └── figuras.html        confere todas as animações (use ?grande para ampliar)
└── docs/
    ├── treino-laser.txt            protocolo completo em texto
    └── prompt-treino-laser.txt     prompts para outra IA
```

## Rodar localmente

Na pasta do projeto, no PowerShell:

```powershell
python -m http.server 8765
```

Depois abra http://localhost:8765 no navegador.

Alternativa com npm:

```powershell
npm start
```

Abrir o `index.html` com duplo clique também funciona, mas sem modo offline e sem instalação.

## Testes

```powershell
node --test tests/logic.test.js
```

Ou:

```powershell
npm test
```

Para regenerar os ícones:

```powershell
node tools/make-icons.mjs
```

## Publicar / atualizar no GitHub Pages

1. Coloque os arquivos na raiz da branch `main` do repositório.
2. Vá em Settings → Pages → Deploy from a branch → `main` / `(root)`.
3. O arquivo `.nojekyll` já está incluído.
4. Ao atualizar o app, aumente a constante `VERSAO` em `sw.js`, para os aparelhos receberem a nova versão.

## Privacidade

Os dados ficam somente no aparelho, no localStorage do navegador (chave `laser.v1`). Nada é enviado para a internet e não há conta nem login. Limpar os dados do navegador apaga tudo, por isso exporte um backup de vez em quando pela tela de Ajustes.

## Aviso de saúde

Antes de começar, procure um médico se tiver doença cardíaca, pressão alta não controlada, diabetes com complicações, dor no peito, desmaios, cirurgia recente ou gravidez. Libere com o médico principalmente a Faísca e a parada de mão. Dor muscular tardia nos primeiros dias é normal; dor articular aguda não é. O app não substitui orientação profissional.

## Licença

MIT.
