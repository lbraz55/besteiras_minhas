# GTA VI Interactive Map

Guia **independente e não oficial** de exploração e acompanhamento de progresso de Grand Theft Auto VI.
É um PWA, um site que pode ser instalado como app no celular, no tablet ou no computador.

> Sem vínculo com a Rockstar Games ou a Take-Two Interactive.

## Estado atual: Fases 1, 2 e 3 concluídas

| Fase | Conteúdo | Situação |
|---|---|---|
| 1 | React + TypeScript + Vite, identidade visual, navegação | ✅ pronta |
| 2 | Capítulos e campanha (banco local) | ✅ pronta |
| 3 | Catálogo e fichas de atividades | ✅ pronta |
| 4 | Base cartográfica e mapa interativo | ⏳ próxima |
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

## O que já funciona (Fases 2 e 3)

- **Capítulos**: os 5 capítulos do modo história, com título original e tradução livre. Você escolhe o capítulo
  atual, marca os concluídos e pode reabrir. Escolher o capítulo atual **não** conclui os anteriores.
- **Catálogo**: 75 missões reais (em verificação, com fontes) e 6 registros de demonstração (escondidos por padrão).
- **Atividades**: busca (ignora acentos) e filtros combinados por categoria, capítulo, região, status e favoritas.
  Os filtros ficam no endereço da página, então o botão "voltar" mantém a busca.
- **Ficha da atividade**: status (pendente / em andamento / concluída), favorito, anotação com salvamento
  automático, avisos para os 100%, campo de abordagem furtiva, fontes e estado de verificação.
- **Spoilers**: com a proteção ligada, missões de capítulos depois do seu capítulo atual aparecem como
  "Missão oculta" e não aparecem na busca. Dá para revelar uma de cada vez ou desligar em Configurações.
- **Salvamento**: tudo fica no IndexedDB do aparelho e continua lá depois de fechar e abrir o app.
- **Atualização do catálogo**: uma versão nova do catálogo substitui só os dados do jogo. Seu progresso
  nunca é apagado.

Como editar o catálogo (o "painel administrativo" desta fase): veja [`docs/CATALOGO.md`](docs/CATALOGO.md).

## Estrutura

```
gta6-map/
├─ public/icons/            ícones do app (favicon próprio)
├─ docs/PESQUISA.md         o que foi pesquisado sobre o jogo, com fontes e estado de verificação
├─ src/
│  ├─ app/                  rotas, layout, lista de módulos e carga inicial do catálogo
│  ├─ components/layout/    menu lateral (desktop) e barra inferior (celular)
│  ├─ components/ui/        peças reutilizáveis: ícones, etiquetas, barra de progresso…
│  ├─ components/activities lista, filtros, status e favorito de atividades
│  ├─ components/chapters/  cartão de capítulo
│  ├─ data/catalog/         catalog.json: os dados do jogo (capítulos, missões, fontes…)
│  ├─ hooks/useAppData.ts   entrega os dados do banco já prontos para as telas
│  ├─ pages/                uma página por módulo + páginas de detalhe
│  ├─ services/database/    banco local (Dexie/IndexedDB) e migrações
│  ├─ services/catalog/     validação e instalação do catálogo, filtros
│  ├─ services/progress/    campanha, status/favoritos/notas, cálculo de progresso, spoilers
│  ├─ services/settings/    preferências
│  ├─ types/                tipos: catalog.ts (dados do jogo) e progress.ts (seu progresso)
│  ├─ styles/index.css      tokens de design "Vice City Neon" (cores, fontes, brilho)
│  └─ test/setup.ts         preparação dos testes
└─ vite.config.ts           configuração do Vite e do Vitest
```

Regra da arquitetura: as telas (`pages/`, `components/`) **não** têm regra de negócio. Elas chamam funções de
`services/`, que são testadas separadamente.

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

## Decisões técnicas das Fases 2 e 3

- **Dexie** (biblioteca para o IndexedDB): deixa o banco do navegador simples de usar, e o `useLiveQuery`
  atualiza todas as telas quando um dado muda.
- **zod** (validação): confere o catálogo inteiro antes de gravar. Se algo estiver errado (campo faltando, capítulo
  que não existe, ID repetido), nada é gravado e a tela mostra o erro. O mesmo validador vai servir para a
  importação de backup na Fase 7.
- **fake-indexeddb** (só nos testes): simula o IndexedDB, porque o Node não tem um.
- **Progresso separado do catálogo**: tabelas diferentes no banco. O progresso guarda apenas o `activityId`.
  Se uma atividade sair do catálogo, o progresso dela é mantido e reportado como "órfão".
- **Sem dupla contagem**: uma atividade ligada a dois capítulos conta para cada capítulo, mas só uma vez no total.
- **Percentual arredondado para baixo**: 99,9% aparece como 99%, nunca como 100% antes da hora.
- **Tamanho**: o JavaScript passou de 327 kB para 579 kB (173 kB compactado) por causa do zod e do Dexie.
  O Vite avisa sobre arquivos acima de 500 kB; a divisão em partes menores fica para a Fase 8.
