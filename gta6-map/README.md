# GTA VI Interactive Map

Guia **independente e não oficial** de exploração e acompanhamento de progresso de Grand Theft Auto VI.
É um PWA, um site que pode ser instalado como app no celular, no tablet ou no computador.

> Sem vínculo com a Rockstar Games ou a Take-Two Interactive.

## Estado atual: Fase 1 concluída

| Fase | Conteúdo | Situação |
|---|---|---|
| 1 | React + TypeScript + Vite, identidade visual, navegação | ✅ pronta |
| 2 | Capítulos e campanha (banco local) | ⏳ próxima |
| 3 | Catálogo e fichas de atividades | — |
| 4 | Base cartográfica e mapa interativo | — |
| 5 | Marcadores, filtros e pesquisa | — |
| 6 | Progresso, Dashboard e estatísticas | — |
| 7 | IndexedDB, backup e PWA | — |
| 8 | Offline, acessibilidade, testes e publicação | — |

As páginas ainda sem conteúdo mostram um aviso **"Em construção"** com a fase em que o conteúdo chega.
Nada é simulado como se já existisse.

## Como rodar no GitHub Codespaces (sem instalar nada no seu PC)

1. No GitHub, abra o repositório `besteiras_minhas`.
2. Troque para o branch onde está o projeto (botão com o nome do branch, no topo da lista de arquivos).
3. Clique em **Code → aba Codespaces → Create codespace on …**.
4. Espere carregar. As dependências são instaladas sozinhas (arquivo `.devcontainer/devcontainer.json`).
5. No **Terminal** (painel de baixo; se não aparecer, use o menu ☰ → Terminal → New Terminal), digite:

   ```bash
   cd gta6-map
   npm run dev
   ```

6. Vai aparecer um aviso "Your application running on port 5173 is available". Clique em **Open in Browser**.
   Se o aviso sumir, abra a aba **Ports** e clique no globo ao lado da porta 5173.

Para parar o servidor, clique no terminal e aperte `Ctrl + C`.

## Comandos

Rode todos **dentro da pasta `gta6-map`**:

| Comando | O que faz |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento (atualiza a página sozinho a cada alteração) |
| `npm test` | Roda os testes automatizados uma vez |
| `npm run test:watch` | Roda os testes de novo a cada alteração |
| `npm run typecheck` | Confere os tipos do TypeScript |
| `npm run lint` | Procura problemas comuns no código (oxlint) |
| `npm run build` | Gera a versão final otimizada na pasta `dist/` |
| `npm run preview` | Abre a versão final gerada pelo `build` |

## Estrutura

```
gta6-map/
├─ public/icons/            ícones do app (favicon próprio)
├─ docs/PESQUISA.md         o que foi pesquisado sobre o jogo, com fontes e estado de verificação
├─ src/
│  ├─ app/                  rotas, layout e lista de módulos (navigation.ts)
│  ├─ components/layout/    menu lateral (desktop) e barra inferior (celular)
│  ├─ components/ui/        peças reutilizáveis: ícones, cabeçalho, estado vazio
│  ├─ pages/                uma página por módulo
│  ├─ styles/index.css      tokens de design "Vice City Neon" (cores, fontes, brilho)
│  └─ test/setup.ts         preparação dos testes
└─ vite.config.ts           configuração do Vite e do Vitest
```

Pastas como `services/`, `hooks/`, `types/` e `data/` serão criadas nas fases em que forem usadas,
para não deixar pastas vazias.

## Decisões técnicas da Fase 1

- **Tailwind CSS v4** com tokens próprios em `src/styles/index.css` (`bg-panel`, `text-pink-soft`, `font-display` …).
- **react-router**: cada módulo tem endereço próprio (`/mapa`, `/capitulos` …), então o botão "voltar" e os favoritos funcionam.
- **Fontes auto-hospedadas** (`@fontsource`): Oswald (títulos), Inter (textos) e Roboto Mono (dados). Funcionam offline.
- **Ícones próprios em SVG** (`Icon.tsx`) em vez de uma biblioteca: são poucos e deixam o app mais leve.
- **Celular**: barra inferior com 4 módulos + botão **Mais** (os 7 não cabem com conforto numa tela de 375 px).
  **Tablet/desktop**: menu lateral com os 7.
- **Acessibilidade**: link "Pular para o conteúdo", foco visível em ciano, `aria-current` no item ativo,
  a tecla Esc fecha o painel "Mais", o título da aba muda a cada página e as animações são reduzidas
  para quem ativou "reduzir movimento" no sistema.
- **Contraste**: o texto secundário (#A9AEBC) tem 8,4:1 sobre o fundo. Para textos pequenos em rosa
  usamos `pink-soft` (#EF7AB4, 7,2:1), porque o rosa base (#D94B91) tem só 3,8:1 sobre os painéis.
