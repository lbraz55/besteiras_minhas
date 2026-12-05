# Como publicar o app (GitHub Pages)

> **Antes de publicar, leia:** o site do GitHub Pages fica **público** (qualquer pessoa com o link vê), mesmo com o
> repositório privado. O app usa o mapa oficial da Rockstar sob a política de uso por fãs: **sem fins comerciais**
> (nada de anúncios, cobrança ou patrocínio) e sem spoilers intencionais. A Take-Two pode pedir a remoção a
> qualquer momento.

## Requisito

GitHub Pages em repositório **privado** exige plano pago (GitHub Pro, Team ou Enterprise). No plano gratuito, só
repositórios públicos têm Pages.

## Passo a passo (uma vez)

1. No GitHub, abra o repositório → **Settings** → **Pages**.
2. Em **Build and deployment → Source**, escolha **GitHub Actions**.

## Publicar (sempre que quiser atualizar o site)

1. Aba **Actions** → à esquerda, **"gta6-map · publicar"** → botão **Run workflow** → escolha o branch principal
   → **Run workflow**.
2. Espere os dois passos (build e deploy) ficarem verdes (≈ 2 minutos).
3. O endereço aparece no passo **deploy**, no formato `https://SEU-USUARIO.github.io/besteiras_minhas/`.

## O que o workflow faz

1. Instala as dependências e roda os testes.
2. Gera o app para a subpasta `/besteiras_minhas/` (variável `BASE_PATH`).
3. Copia `index.html` para `404.html`, para que endereços como `/mapa` funcionem ao abrir direto.
4. Publica a pasta `dist/`.

## Testar a versão de subpasta no Codespaces

```bash
cd gta6-map
BASE_PATH=/besteiras_minhas/ npm run build
BASE_PATH=/besteiras_minhas/ npx vite preview
```

Abra o endereço mostrado e acrescente `/besteiras_minhas/` no fim.
