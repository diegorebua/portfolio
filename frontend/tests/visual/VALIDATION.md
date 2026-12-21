# Registro de validação visual — 2026-11-11

Responsável pela inspeção: Codex, por autorização expressa do usuário para
validar screenshots, corrigir problemas, repetir os testes e gerar baselines
após a validação. Não foi uma aprovação automática do layout anterior.

## Ambiente e cobertura

Playwright 1.65.0, Chromium da imagem oficial `v1.65.0-noble`, Linux/amd64,
fontes locais fixadas, tema escuro, pt-BR, America/Sao_Paulo, escala 1.
Screenshots com movimento reduzido; animações exercitadas separadamente.

| Projeto | Viewport | Páginas e estados inspecionados |
| --- | --- | --- |
| mobile-390 | 390×844 | 6 páginas, menu aberto, segunda imagem da galeria |
| tablet-768 | 768×1024 | 6 páginas, menu aberto, segunda imagem da galeria |
| desktop-1440 | 1440×900 | 6 páginas, menu aberto, segunda imagem da galeria |
| desktop-1920 | 1920×1080 | 6 páginas, menu aberto, segunda imagem da galeria |

Foram abertas e analisadas as 32 imagens da primeira rodada. Após as correções,
as capturas de Contato e da galeria foram analisadas novamente nas quatro
resoluções. As demais páginas e estados mantêm a composição inspecionada;
a rodada completa de testes foi repetida antes da promoção.

## Análise por página

| Página/estado | Resultado da inspeção |
| --- | --- |
| Início | Hero ocupa a primeira tela; nome legível sobre o fade mobile; rosto visível; projetos e footer dentro do container; duas colunas no desktop e uma no mobile/tablet. |
| Sobre | Foto em 3:4 sem distorção; conteúdo em coluna no mobile/tablet e duas no desktop; princípios e parágrafos legíveis. |
| Stack | Ícones, nomes e funções sem sobreposição; uma coluna no mobile e agrupamento em duas colunas quando há espaço. |
| Projetos | Previews proporcionais, descrições sem cortes, tags e miniaturas quebram linha no mobile. O recorte superior das capturas nos previews é intencional. |
| Trajetória | Períodos e cargos bem separados no mobile; colunas alinhadas no desktop; listas dentro dos limites. |
| Contato | Corrigidos quebra desnecessária do título em 1920px e desalinhamento da linha de redes em tablet/desktop. E-mail e controles cabem no mobile. |
| Menu | Tela inteira, X acessível, links visíveis, indicação de página atual; Tab/Escape, restauração do foco e bloqueio de scroll aprovados. |
| Galeria | Segunda imagem selecionada corretamente; corrigido artefato da captura que colocava o header sticky no meio do screenshot. |

## Correções realizadas antes dos baselines

1. `--heading-width` passou de 58.75rem para 64rem no sistema compartilhado.
   Em 1920px, a tipografia crescia até o máximo enquanto o container de título
   permanecia estreito, fazendo “Vamos conversar.” quebrar apesar de caber em
   uma linha numa tela menor. A largura adicional preserva as margens e a escala.
2. `.contact-bottom` usa alinhamento central na disposição horizontal. O
   alinhamento inferior anterior deslocava o texto em relação aos links de 44px.
3. A captura de página completa volta ao topo e remove hover incidental antes
   de fotografar. O clique de Playwright na galeria rolava a página e o header
   sticky era fotografado nessa posição intermediária. Nenhum header foi
   escondido, mascarado ou removido do produto/teste.
4. As verificações geométricas agora detectam títulos inesperadamente quebrados
   no desktop e desalinhamento da linha de redes. Tolerâncias visuais preservadas.

A identidade visual e as animações foram preservadas. Não houve mudança
arbitrária de conteúdo ou redesenho das páginas.

## Evidência e execução

- Primeira rodada: 36 testes aprovados no modo revisão, com 32 capturas.
- Rodada após correções: 36 testes aprovados no modo revisão, com 32 capturas.
- Lint, typecheck, 7 testes de aplicação e 6 testes do fluxo de aprovação passaram.
- Comparação final após promoção: `npm run test:visual` — 36 testes aprovados
  (32 comparações de screenshots e 4 testes de movimento), sem diferenças
  visuais inesperadas. Nenhum baseline foi alterado pela execução de comparação.

Manifesto revisado e autorizado para promoção:

`19ec6e4ecee68c94bafc43974825166b7e36b5ff8ed5f9b1cb9d7b1b48ce9113`

Os arquivos promovidos e seus hashes estão em `baselines/approvals.json`.
As capturas revisáveis ficam em `frontend/visual-review/index.html`; o relatório
da comparação fica em `frontend/playwright-report/index.html` (artefatos locais).
O procedimento obrigatório está no `AGENTS.md` da raiz e no README desta pasta.

Esta validação cobre Chromium nas viewports emuladas acima; não substitui uma
verificação em aparelhos físicos ou em Safari/Firefox quando isso for exigido.

## Revisão posterior da Hero — baselines preservados

Pedido posterior do usuário em 2026-11-11: corrigir a Hero desktop/mobile,
manter fullscreen e validar com Playwright, **sem alterar baselines nesta etapa**.
Essa restrição prevalece sobre a autorização anterior de promoção.

Causas identificadas: a imagem em fluxo participava do tamanho intrínseco do
grid mobile; a sobreposição dependia de margem negativa. No desktop, o texto
ficava no topo da altura mínima enquanto a foto se alinhava à viewport inteira,
fora das bordas do container, deixando espaços vazios desequilibrados.

Correções: foto decorativa posicionada fora do fluxo, uma única camada de conteúdo
responsável pela altura da Hero, texto centralizado verticalmente no desktop e
ancorado na base com padding no mobile, foto alinhada ao container no desktop.
Tipografia e espaçamentos da Hero consideram também `svh` para telas baixas.
O degradê integra as bordas da foto ao fundo; a proporção da imagem é preservada.

Cobertura adicional: nome e descrição totalmente dentro da primeira viewport,
Hero ocupando a altura disponível, mobile compacto 320×568 e 375×667 e orientação
horizontal 568×320 e 844×390, além das quatro resoluções oficiais.

Inspeção final realizada nas oito viewports: nome e descrição visíveis na
primeira tela; foto com rosto preservado, sem bordas abruptas, e composição
centrada no desktop. `visual:review`: 44 testes aprovados e 12 repetições
compactas ignoradas nos projetos não mobile. A comparação com referências
anteriores terminou com 40 testes aprovados, 12 ignorados e 4 diferenças
esperadas em `home.png` (uma por resolução). Os diffs foram inspecionados e
estão restritos à Hero; as demais páginas, menu e galeria passaram. Os 34 arquivos do diretório de baselines, incluindo
32 PNGs e o manifesto de aprovação, foram verificados por SHA-256 e permanecem
intactos. Diferenças intencionais da Home não serão promovidas nesta etapa.

## Revisão de 2026-12-21: CI, navegação em dock e projetos em card swap

Responsável pela inspeção: Claude (Claude Code), por delegação expressa do
usuário ("corrija tudo"), após o diagnóstico da falha do CI. A delegação cobriu
corrigir os testes desatualizados, analisar as capturas e promover os baselines.

Diagnóstico do CI: os baselines de 2026-11-11 estavam desatualizados em relação
à Hero full-bleed, à navegação em dock no desktop e às otimizações mobile-first.
Os testes de Hero, navegação e movimento ainda refletiam o layout anterior.

### Correções nos testes

1. Hero: o teste agora mede a Hero sob o header (topo em 0 e área útil igual à
   viewport menos o header), em vez de a Hero começar abaixo do header.
2. Navegação: a partir de 64rem, o teste valida o dock "Links de seções"
   (página atual, foco por teclado em Contato e Enter). Abaixo disso, mantém o
   fluxo do menu sobreposto. `menu.png` registra o estado correspondente.
3. Movimento: a verificação de `.reveal-pending` foi trocada pela opacidade
   final dos blocos revelados no scroll.
4. Relógio: `page.clock.setFixedTime` congelava `Date.now()`, e as timelines do
   GSAP nunca avançavam. A fixture usa `setSystemTime`, que fixa a data do
   footer e deixa o tempo correr.
5. Projetos: o teste arrasta o card da frente para a esquerda, espera "Nozzle
   Lab" à frente e confirma que o arraste não abriu o link. A captura mantém o
   nome `projetos-gallery.png` usado pelo fluxo de aprovação.

### Mudança de produto incluída

Projetos passou a exibir os projetos em pilha de cards (card swap): troca
automática a cada 6 s, pausa ao passar o ponteiro ou receber foco, arraste
lateral (mouse e toque; um arraste curto devolve o card), setas do teclado e
respeito a `prefers-reduced-motion`. O card da frente é o link do projeto,
com a mesma seta fina dos títulos do rodapé. O painel mostra número,
título, descrição e tags. A pedido do usuário, saíram as miniaturas, os
botões anterior/próximo e o "Visitar projeto", e a pilha ficou maior.

Correções encontradas na validação do card swap:

- A regra global de movimento reduzido transicionava todas as propriedades
  por um frame, e o card arrastado aparecia fora da viewport logo após o
  swipe. Os cards declaram `transition-property: none`, e o reposicionamento
  roda em `useLayoutEffect`.
- `will-change: transform` fixava a resolução de raster do card de trás;
  ao vir para a frente, o texto ficava suavizado e variava entre execuções.
  A propriedade foi removida, e duas rodadas consecutivas ficaram idênticas
  dentro da tolerância.
- No mobile, o gradiente sob a legenda do card cobre mais altura para manter
  "01 / PROJETO" legível sobre capturas claras.

### Inspeção (32 capturas, 4 resoluções)

| Página/estado | Resultado da inspeção |
| --- | --- |
| Início | Hero na primeira tela em todas as resoluções; projetos em uma coluna no mobile/tablet e duas no desktop; footer íntegro. |
| Sobre | Foto sem distorção, princípios e CTA alinhados; uma coluna até 64rem e duas acima. |
| Stack | Três camadas com listas e tags sem sobreposição; colunas no desktop. |
| Projetos | Pilha maior (cerca de 740 px de card em 1440), legenda e seta legíveis sobre o gradiente, painel de detalhes abaixo (mobile/tablet) ou ao lado (desktop). Sem overflow horizontal. |
| Projetos, após arraste | Nozzle Lab à frente e nítido, Milena Takenaka atrás, painel atualizado para 02 / 02. |
| Trajetória | Períodos, cargos e listas dentro dos cards; colunas alinhadas no desktop. |
| Contato | E-mail, ações e redes sem cortes em todas as resoluções. |
| Menu | Mobile/tablet: overlay com "Início" marcado. Desktop: dock com foco visível em "Contato". |

Observação: nas capturas de página inteira, o canvas WebGL `position: fixed`
aparece só na altura da primeira viewport, o que gera uma faixa mais escura
abaixo dela. É um artefato da captura: na navegação real, o fundo acompanha a
viewport. O mesmo comportamento já existia nos baselines anteriores.

### Evidência e execução

- `npm run visual:review`: 44 testes aprovados e 12 ignorados (repetições
  compactas da Hero fora do mobile), com 32 capturas. Fora de Projetos, as
  capturas diferem da rodada anterior em no máximo 2 níveis de cor por pixel.
- Teste de arraste repetido 40 vezes no modo revisão após as correções: todos
  aprovados.
- Manifesto revisado e autorizado para promoção:
  `6e5698af8d80c8f039a36d3f6b612a24dd486dace9a0ba89883f0229a9444978`
- `npm run visual:approve -- --approved <SHA-256>` promoveu as 32 capturas.
  Hashes em `baselines/approvals.json`.
- Comparação final, `npm run test:visual`: 44 testes aprovados e 12 ignorados,
  sem diferenças visuais. Repetição do arraste e da página de Projetos
  (`--repeat-each 3`, 4 resoluções): 24 aprovados.
- Lint, typecheck e os 7 testes de aplicação passaram.
