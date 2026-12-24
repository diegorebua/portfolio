# Portfolio

Portfólio estático de Diego Rebuá, feito com React, TypeScript e Vite. O site tem quatro páginas (início, projetos, sobre e contato) e uma página por projeto, em português e em inglês (`/en`). O build grava o HTML de cada endereço, e o deploy principal usa Cloudflare Workers com assets estáticos.

## Requisitos

- Node.js 22 e npm 10+
- Docker, apenas para testar ou publicar a versão servida por Nginx

## Desenvolvimento

```bash
npm ci --prefix frontend
npm run dev
```

O Vite abre em `http://localhost:3000`. Não são necessários banco de dados nem variáveis de ambiente para executar o site.

## Validação

```bash
npm run lint
npm run test
npm run typecheck
npm run build
```

Os testes verificam as rotas e os arquivos de mídia referenciados pelo portfólio. O CI executa essas verificações, audita secrets e compila a imagem Docker em cada pull request e push para `main`.

## Onde fica cada coisa

| O que | Onde |
| --- | --- |
| Endereços, idiomas e redirecionamentos dos endereços antigos | [`frontend/src/routes.ts`](frontend/src/routes.ts) |
| Textos em português e em inglês | [`frontend/src/i18n/`](frontend/src/i18n/) |
| Projetos e o conteúdo de suas páginas | [`frontend/src/content/projects.ts`](frontend/src/content/projects.ts) |
| Título, descrição, imagem de compartilhamento e dados estruturados de cada página | [`frontend/src/seo.ts`](frontend/src/seo.ts) |
| HTML de cada endereço, páginas 404, `sitemap.xml` e `_redirects` (parte de `npm run build`) | [`frontend/scripts/prerender.ts`](frontend/scripts/prerender.ts) |
| Cabeçalhos de segurança e de cache | [`frontend/public/_headers`](frontend/public/_headers) na Cloudflare e [`frontend/nginx.conf`](frontend/nginx.conf) no Docker |
| Abertura do site e transição entre páginas | [`frontend/src/components/LayerCurtain.tsx`](frontend/src/components/LayerCurtain.tsx) e [`frontend/src/hooks/usePageTransition.ts`](frontend/src/hooks/usePageTransition.ts) |

## Imagens e vídeos gerados

Os dois comandos abaixo rodam dentro de `frontend/`, exigem o Google Chrome e gravam arquivos em `frontend/public/`, que são versionados.

```bash
npm run og:render                 # imagens de compartilhamento (1200 x 630) em public/og/
npm run previews:record           # regrava os vídeos dos projetos a partir dos sites no ar
npm run previews:record -- --small  # refaz só os vídeos pequenos, a partir do MP4 publicado
```

`previews:record` também exige o ffmpeg com `libvpx-vp9` e `libx264`. Rode `og:render` de novo quando mudar um título, um projeto ou a imagem de um projeto.

## Regressão visual

Com o Docker iniciado, execute na raiz:

```bash
npm run visual:review  # capturas para revisão; não cria baselines
npm run test:visual    # compara com referências aprovadas e verifica o layout
npm run visual:report # abre o relatório de comparação
```

A suíte cobre todas as páginas em quatro resoluções. Baselines só são promovidos
após revisão visual explicitamente autorizada, pelo comando `visual:approve` com
o hash do manifesto revisado. O histórico da validação fica em
[VALIDATION.md](frontend/tests/visual/VALIDATION.md); o fluxo obrigatório para
agentes está em [AGENTS.md](AGENTS.md). Não há aprovação automática do layout atual.
Veja [o guia de testes visuais](frontend/tests/visual/README.md) para aprovação,
atualização, investigação de diferenças e manutenção.

## Deploy

Para publicar na Cloudflare com a configuração em `frontend/wrangler.jsonc`:

```bash
npm run deploy
```

Para construir e servir a versão Nginx a partir da raiz:

```bash
docker build -t portfolio-web .
docker run --rm -p 8080:80 portfolio-web
```

O site ficará em `http://localhost:8080`. Também é possível usar `docker compose --profile prod up --build` para o Dockerfile em `frontend/`.
