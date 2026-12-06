# GTA VI Interactive Map

Guia **independente e não oficial** de exploração e acompanhamento de progresso de Grand Theft Auto VI.
É um PWA, um site que pode ser instalado como app no celular, no tablet ou no computador.

> Sem vínculo com a Rockstar Games ou a Take-Two Interactive.

## Estado atual: Fases 1 a 8 concluídas (MVP)

| Fase | Conteúdo | Situação |
|---|---|---|
| 1 | React + TypeScript + Vite, identidade visual, navegação | ✅ pronta |
| 2 | Capítulos e campanha (banco local) | ✅ pronta |
| 3 | Catálogo e fichas de atividades | ✅ pronta |
| 4 | Base cartográfica e mapa interativo | ✅ pronta |
| 5 | Marcadores, filtros e pesquisa | ✅ pronta |
| 6 | Progresso, Dashboard e estatísticas | ✅ pronta |
| 7 | IndexedDB, backup e PWA | ✅ pronta |
| 8 | Offline, acessibilidade, testes e publicação | ✅ pronta (publicar depende de você: veja abaixo) |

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
| `npm run test:e2e` | Testes de ponta a ponta num navegador real (build + acessibilidade + offline) |
| `npm run icons` | Gera de novo os ícones PNG a partir de `public/icons/favicon.svg` |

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

## O que já funciona (Fases 4, 5 e 6)

- **Mapa oficial de Leonida** (pôster publicado pela Rockstar em 19/11/2026), com zoom e arraste, cortado em
  970 tiles (≈ 7,5 MB). Origem, direitos e sistema de coordenadas: [`public/maps/metadata/SOURCE.md`](public/maps/metadata/SOURCE.md).
- **Duas camadas sobre as mesmas coordenadas:** "Oficial" (o pôster como é) e "Exploração" (o mesmo mapa
  escurecido, para os marcadores se destacarem).
- **Marcadores**: a forma e o símbolo indicam a categoria (círculo M = missão, losango ? = easter egg,
  quadrado $ = roubo, triângulo P = exploração, hexágono C = colecionável, pentágono D = desafio). A cor só reforça.
  Selos indicam concluída/em andamento, contorno dourado indica favorita e borda tracejada indica posição aproximada.
- **Posicionar atividades**: o catálogo ainda não tem coordenadas confirmadas. Na ficha de uma atividade, toque em
  "Marcar posição no mapa" e depois no local do mapa. A posição fica salva no aparelho como "aproximada".
- **Pontos personalizados**: botão "+ Ponto", com nome e anotação; dá para editar e apagar.
- **Filtros combinados** (capítulo, categoria, região, status, favoritas, ocultar concluídas) e **busca** no mapa.
- **Quadrante da grade do pôster** (ex.: G7) em cada marcador e na ficha.
- **Contagem honesta** no mapa: quantas atividades estão no mapa, quantas não têm posição e quantas estão
  ocultas por spoiler.
- **Dashboard**: capítulo atual, totais, sugestões de próximas atividades (só a partir dos dados: próxima missão
  na ordem, avisos, opcionais e favoritas), últimas concluídas e progresso por categoria.
- **Estatísticas**: relatório de pendências com recomendações, tabelas por capítulo, categoria e região, e
  histórico das 30 alterações mais recentes.

## O que já funciona (Fases 7 e 8)

- **Backup**: em Configurações → Backup, "Exportar" baixa um arquivo `.json` com todo o seu progresso, anotações,
  favoritos, capítulos, pontos e posições. "Importar" confere o arquivo, mostra um resumo e **só substitui os dados
  depois da sua confirmação**. Se algo falhar no meio, nada muda.
- **Instalável (PWA)**: tem manifest e ícones próprios. No Chrome/Edge/Android aparece o botão "Instalar"; no
  iPhone, use Compartilhar → "Adicionar à Tela de Início".
- **Offline**: depois da primeira visita, todas as telas, o catálogo e seus dados funcionam sem internet. O mapa
  guarda sozinho as áreas que você vê, e o botão **"Offline"** no Mapa salva a área visível (o mapa inteiro nunca é
  baixado automaticamente). Configurações mostra o que está disponível offline e o espaço usado.
- **Atualizações seguras**: uma versão nova só é aplicada quando você clica em "Atualizar". Catálogo novo nunca
  apaga seus dados.
- **Mais leve**: o mapa e o validador de dados só são baixados quando você precisa deles.
- **Acessibilidade**: verificada automaticamente com o axe em 9 páginas, no computador e no celular. Contraste
  mínimo de 4,5:1, foco visível, navegação por teclado, legendas que não dependem só da cor.

## Catálogo ampliado e novidades (versão 0.9)

- **343 registros** (antes 81), 155 com posição no mapa:
  - **Missões**: capítulos 1 (22) e 4 (25) completos, com ordem; avisos de ponto sem volta e itens perdíveis
    (Tourist Trap, Checking Out, Sunset, Safe Word, The Missing Link…); 14 cadeias de Strangers & Freaks.
  - **Requisitos dos 100%**: os 35 itens que as fontes listam (roubos, receptação, colecionáveis, corridas,
    esportes, descobertas), cada um com **contador** (ex.: 37 de 50 assaltos, US$ 60.000 de US$ 100.000).
  - **Roubos** com abordagem furtiva tirada de guias (Focus para portas com alarme, snap gun, câmeras…).
  - **Corridas, golfe, minigolfe e tiro**, posicionados no local que aparece no mapa oficial.
  - **Tesouros de Kenton** (7 naufrágios), **esconderijos** (5), **easter eggs e mistérios** (15) e **troféus** (16).
  - **131 locais do mapa oficial** (cidades, bairros, ilhas, baías, parques e pontos de interesse), com nome e posição
    lidos no pôster da Rockstar e o condado estimado.
- **Regiões = os 5 condados do mapa oficial** (Lummox, Kelly, Leonard, Vice-Dale e Mariana).
- **Rota de 100%** (botão "Rota 100%" no Mapa): escolha um condado e, se quiser, uma categoria; o app ordena as
  atividades pendentes com posição, da mais perto para a mais longe a partir do centro da tela, mostra a sequência no
  mapa e deixa marcar cada uma. As que podem ser perdidas ou têm aviso vêm primeiro; atividades de capítulos ainda não
  liberados (ou ocultas por spoiler) ficam de fora. Não mostra distâncias nem tempos, porque o pôster não tem escala de jogo confiável.
- **Editor do catálogo** (Configurações → Editor do catálogo): corrija dicas de furtividade, verificação, condado e
  outros campos com o que você confere no jogo. As correções valem na hora, vão no backup e podem ser exportadas como um
  `catalog.json` completo e validado (inclui as posições que você marcou no mapa) para fazer commit no repositório.
- **Sincronização entre aparelhos**: continua de fora, porque precisa de servidor e contas (veja `docs/SINCRONIZACAO.md`).

## Testes

- `npm test`: 139 testes unitários e de tela (cálculos, filtros, capítulos, catálogo, coordenadas, banco,
  migração, backup, offline, páginas).
- `npm run test:e2e`: 36 testes num navegador de verdade (18 no computador e 18 no celular): todas as páginas,
  acessibilidade, salvamento depois de recarregar, backup de ida e volta, posição no mapa, Rota de 100%, contador e uso sem internet.
- No GitHub, o workflow **"gta6-map · verificação"** roda tudo isso em cada pull request.

## Publicar no GitHub Pages

Veja [`docs/PUBLICACAO.md`](docs/PUBLICACAO.md). Resumo: ative o Pages em Settings → Pages → "GitHub Actions" e
rode o workflow **"gta6-map · publicar"** na aba Actions. Nada é publicado sem essa ação sua.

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

## Decisões técnicas das Fases 4 a 6

- **Leaflet + react-leaflet**: o Leaflet desenha o mapa e o react-leaflet liga ele ao React. O Leaflet **não**
  fornece o mapa do jogo: os tiles vêm do pôster oficial, gerados por `scripts/generate_tiles.py` (Python + Pillow).
- **`CRS.Simple`**: o mapa é tratado como uma imagem plana, sem latitude/longitude reais. As coordenadas são
  normalizadas (0 a 1), e a conversão está em `src/services/map/coordinates.ts`, com testes e três pontos de controle.
- **Banco versão 2**: foram criadas as tabelas `customMarkers` e `userPositions`. A migração foi testada: um banco
  da versão 1 abre na versão 2 sem perder o progresso.
- **Cores dos marcadores**: validadas com o script do guia de visualização. Nenhuma paleta de 6 cores é segura para
  daltônicos num mapa, por isso a identidade vem da forma e do símbolo.
- **Gráficos das estatísticas**: tabelas com barras de uma cor só e os números escritos ao lado, então a leitura
  não depende da cor.
- **Tamanho**: o JavaScript foi para 766 kB (228 kB compactado) com o Leaflet. A divisão em partes menores
  (carregar o mapa só quando a página Mapa abre) fica para a Fase 8, junto com o cache offline dos tiles.

## Decisões técnicas das Fases 7 e 8

- **vite-plugin-pwa (Workbox)**: gera o Service Worker e o manifest. O app inteiro é guardado na instalação
  (≈ 1,3 MB); os tiles do mapa **não**, eles entram aos poucos (cache "CacheFirst", até 1500 tiles).
- **Backup só dos dados pessoais**: o catálogo vem com o app. O formato tem versão (`formatVersion`), é validado
  com zod e a importação é uma transação única.
- **Playwright + axe** (só para testes): `@playwright/test` fixado na mesma versão do navegador do ambiente, e
  `@axe-core/playwright` forçado a usar essa versão (`overrides` no package.json).
- **Alerta do npm audit**: 4 alertas "moderados" no `minimatch`, usado pelo `workbox-build` só na hora do build;
  não vai para o app. A correção automática rebaixaria o plugin para uma versão antiga, então foi mantido.
- **Sincronização entre aparelhos**: ainda não existe. O plano está em [`docs/SINCRONIZACAO.md`](docs/SINCRONIZACAO.md).
  Por enquanto, use o backup para levar os dados de um aparelho a outro.
