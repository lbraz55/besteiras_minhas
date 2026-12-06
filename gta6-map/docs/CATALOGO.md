# Como editar o catálogo

> **Jeito mais fácil:** use o **Editor do catálogo** dentro do app (Configurações → Editor do catálogo). Corrija o que
> precisar, marque posições no mapa, clique em **Exportar catalog.json** e substitua o arquivo
> `src/data/catalog/catalog.json` por ele (o editor já muda a versão). Depois rode `npm test` e faça o commit.
> O passo a passo abaixo é para editar o arquivo à mão.

O catálogo fica em **`src/data/catalog/catalog.json`**. Nesta fase ele faz o papel de painel administrativo:
qualquer mudança passa por um commit no GitHub, que é onde está a proteção, porque só quem tem acesso ao
repositório consegue alterar. Um painel com login exige um servidor e fica para uma fase futura.

## Passo a passo

1. Abra o arquivo `src/data/catalog/catalog.json` no Codespaces.
2. Faça a alteração (exemplos abaixo).
3. **Mude o `catalogVersion`** (ex.: `"2026.12.05-1"` → `"2026.12.06-1"`). Sem isso, quem já abriu o app
   continua com a versão antiga.
4. No terminal, dentro de `gta6-map`, rode `npm test`. O teste "o catálogo real do app é válido" aponta qualquer erro.
5. Rode `npm run dev` e confira na tela.

## Regras

- **Nunca mude o `id`** de uma atividade que já existe: o progresso das pessoas está ligado ao ID.
  Para corrigir um nome, mude só o `name`.
- IDs: só letras minúsculas, números e hífens (ex.: `ch1-gone-fishing`).
- `verification`:
  - `confirmada`: você conferiu no jogo ou há fonte oficial;
  - `em_verificacao`: vem de fontes, mas falta conferir;
  - `nao_confirmada`: fonte fraca ou única;
  - `demo`: exemplo que não existe no jogo.
- Toda fonte citada em `sourceIds` precisa existir na lista `sources`.
- `stealthTip`, `reward` e `missable` só devem ser preenchidos com informação verificada.
- Não copie textos de outros sites: escreva com suas palavras e cite a fonte.

## Exemplo: confirmar uma missão depois de jogar

```json
{
  "id": "ch1-gone-fishing",
  "name": "Gone Fishing",
  "verification": "confirmada",
  "orderInChapter": 2,
  "stealthTip": "Escreva aqui a abordagem furtiva que funcionou para você.",
  "updatedAt": "2026-12-06"
}
```

(Mostro só os campos alterados. No arquivo, mantenha os outros campos do registro.)

## Campos novos

- `completion`: meta para os 100%, por exemplo `{ "required": 50, "total": 91, "unit": "itens" }` ou
  `{ "required": 100000, "unit": "dolares" }`. Com ele, a ficha mostra um contador e o status é calculado pelo número.
- `regionId`: um dos 5 condados (`condado-lummox`, `condado-kelly`, `condado-leonard`, `condado-vice-dale`, `condado-mariana`).
- `position`: `{ "x": 0..1, "y": 0..1, "accuracy": "exata" | "aproximada" | "desconhecida" }`, relativo à imagem do pôster.
