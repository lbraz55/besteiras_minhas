# Tema Terminal ASCII — guia de download e instalação

Tema nativo para Xiaomi **HyperOS / MIUI** (estilo terminal, AMOLED):
ícones quadrados monocromáticos, barra de status de alto contraste e tela de
bloqueio com matriz ASCII colorida e animada.

Arquivo do tema: **`tema-terminal-ascii/release/tema_terminal_ascii.mtz`**

> **Resumo rápido (só com o celular):**
> 1. Baixe o `.mtz` (seção 1).
> 2. Confira se ele está em `Download` e termina em `.mtz` (seção 2).
> 3. Abra o app **Temas → Perfil → Importar** (seção 3).
> 4. Toque em **Aplicar** (seção 4).

Índice:
1. [Baixar o arquivo](#1-baixar-o-arquivo)
2. [Conferir e colocar no lugar certo](#2-conferir-e-colocar-no-lugar-certo)
3. [Importar o tema](#3-importar-o-tema)
4. [Aplicar o tema (inteiro ou por partes)](#4-aplicar-o-tema-inteiro-ou-por-partes)
5. [Tela de bloqueio animada](#5-tela-de-bloqueio-animada)
6. [Voltar ao tema padrão / remover](#6-voltar-ao-tema-padrão--remover)
7. [Atualizar para uma versão nova](#7-atualizar-para-uma-versão-nova)
8. [Gerar o tema você mesmo](#8-gerar-o-tema-você-mesmo)
9. [Problemas comuns](#9-problemas-comuns)

---

## 1. Baixar o arquivo

Escolha a forma que você tem disponível.

### 1.1 Pelo navegador do celular (GitHub)

O repositório é **privado**, então você precisa estar logado no GitHub com a
conta que tem acesso a ele.

1. Abra o **Chrome** (ou outro navegador) e entre em `https://github.com` com sua conta.
2. Abra o arquivo:
   `https://github.com/lbraz55/besteiras_minhas/blob/main/tema-terminal-ascii/release/tema_terminal_ascii.mtz`
   - Se der **404**, o pull request ainda não foi incorporado à `main`. Use a branch do PR:
     `https://github.com/lbraz55/besteiras_minhas/blob/ccr-48fc0e21-6xestr/tema-terminal-ascii/release/tema_terminal_ascii.mtz`
3. Toque em **Download** (ou no ícone de download / "View raw"). O arquivo vai para a pasta `Download`.
4. Se o navegador perguntar se quer manter o arquivo ("pode ser perigoso"), toque em **Baixar mesmo assim**:
   é só porque ele não reconhece a extensão `.mtz`.

> No **app do GitHub** nem sempre dá para baixar arquivos binários.
> Se não aparecer opção de download, use o navegador.

### 1.2 Pelo app Claude

Se o arquivo foi enviado na conversa com o Claude, toque no card do arquivo e
escolha **Salvar / Baixar**. Confira depois em que pasta ele foi salvo (seção 2).

### 1.3 Recebendo de outra pessoa ou de outro aparelho

Qualquer meio que entregue o arquivo **sem alterar** funciona:

| Meio | Observação |
|---|---|
| Quick Share / Nearby Share / Bluetooth | Vai para `Download` ou `Bluetooth`. |
| Google Drive / OneDrive / Dropbox | No app, toque nos 3 pontos → **Baixar / Fazer download**. |
| Telegram | Envie como **arquivo** (não como mídia). Toque no arquivo → 3 pontos → **Salvar em Downloads**. |
| WhatsApp | Envie como **Documento**. Às vezes ele renomeia: confira a extensão (seção 2). |
| E-mail | Anexo → **Baixar**. Alguns provedores bloqueiam extensões desconhecidas; se for o caso, compacte em `.zip` antes de enviar e descompacte no celular. |

### 1.4 Do computador para o celular

- **Cabo USB (sem programas):** conecte o cabo, no celular escolha
  **Transferência de arquivos**, e copie o `.mtz` para a pasta `Download`.
- **ADB** (depuração USB ativa):
  ```bash
  adb push tema_terminal_ascii.mtz /sdcard/Download/
  ```

---

## 2. Conferir e colocar no lugar certo

1. Abra o app **Gerenciador de arquivos** da Xiaomi.
2. Vá em **Armazenamento interno → Download** e procure `tema_terminal_ascii.mtz`.
3. O nome **precisa terminar em `.mtz`**. Se ele chegou como
   `tema_terminal_ascii.zip`, `.bin`, `.mtz.zip` ou `tema_terminal_ascii (1).mtz`:
   segure o dedo no arquivo → **Renomear** → `tema_terminal_ascii.mtz`.
   - Se o gerenciador esconder a extensão, ative em **Configurações do app (⋮) → Mostrar extensões / arquivos ocultos**.
4. **Não descompacte** o arquivo. O `.mtz` é usado inteiro.
5. Tamanho esperado: cerca de **1,1 MB**. Se estiver com poucos KB, o download falhou: baixe de novo.

**Em MIUI mais antigo (12/13)**, além de `Download`, copie também para a pasta
`MIUI/theme/` (crie a pasta se não existir). Alguns aparelhos só listam temas
locais a partir dela.

---

## 3. Importar o tema

Tente nesta ordem. Cada versão do HyperOS/MIUI e cada região mostra um caminho
diferente — basta **um** funcionar.

### 3.1 Pelo app Temas (caminho principal)

1. Abra o app **Temas** (Themes).
2. Toque em **Perfil** (ou **Eu / Mine**), no canto inferior direito.
3. Toque em **Temas** (ou **Meus temas / Personalizado**).
4. Procure o botão **Importar** (às vezes fica no topo, às vezes no menu ⋮).
5. Escolha `Download/tema_terminal_ascii.mtz`.

### 3.2 Abrindo o arquivo direto

1. No **Gerenciador de arquivos**, toque no `tema_terminal_ascii.mtz`.
2. Se perguntar com qual app abrir, escolha **Temas**.
3. A tela do tema abre com o botão **Aplicar**.

### 3.3 Usando um app aplicador de temas

Se as opções 3.1 e 3.2 **não existirem** no seu aparelho, a sua versão bloqueia
temas que não vêm da loja da Xiaomi (comum em ROMs globais do HyperOS).

- Há apps gratuitos na Play Store para isso, como o **"MTZ Tester"** /
  **"Theme Tester for MIUI"**. Eles chamam o próprio app Temas para aplicar
  o arquivo.
- São apps de terceiros: confira avaliações e permissões antes de instalar.
- Uso geral: abra o app → escolha o `.mtz` → **Aplicar**.

### 3.4 Pelo computador (ADB)

Com depuração USB ativa, isto chama o app Temas direto (atividade interna;
pode não funcionar em todas as versões):

```bash
adb push tema_terminal_ascii.mtz /sdcard/Download/
adb shell am start -n com.android.thememanager/.ApplyThemeForScreenshot \
  --es theme_file_path /sdcard/Download/tema_terminal_ascii.mtz \
  --es api_called_from com.android.thememanager
```

### 3.5 Modo designer (opcional)

Quem tem conta de **designer de temas da Xiaomi** (cadastro gratuito no portal
de designers) costuma ter a importação local liberada no app Temas. Só vale a
pena se nenhuma das opções acima funcionar.

---

## 4. Aplicar o tema (inteiro ou por partes)

### Tema completo
Na tela do tema, toque em **Aplicar**. Ícones, barra de status, papel de parede
e tela de bloqueio mudam juntos.

### Só algumas partes
1. **Temas → Perfil → Personalizar** (pode se chamar **Combinar**, **Mix** ou
   **Personalização do tema**).
2. Escolha o componente: **Ícones**, **Tela de bloqueio**, **Sistema**
   (barra de status/notificações), **Papel de parede**.
3. Selecione **Terminal ASCII** em cada um que quiser e toque em **Aplicar**.

### Só o papel de parede
O papel de parede também está dentro do `.mtz`. Se preferir só ele, aplique via
**Personalizar → Papel de parede**.

---

## 5. Tela de bloqueio animada

No HyperOS, a tela de bloqueio do sistema (com os estilos de relógio novos)
pode ter prioridade sobre a do tema. Se a animação ASCII **não** aparecer:

1. Bloqueie a tela, **segure o dedo** sobre ela e veja se aparece a opção de
   estilo do tema; ou
2. Vá em **Configurações → Tela de bloqueio** (ou **Papel de parede e
   personalização → Tela de bloqueio**) e escolha o estilo **do tema** em vez
   do estilo do sistema; ou
3. Reaplique só o componente **Tela de bloqueio** (seção 4).

Para desbloquear: **deslize para cima**.

---

## 6. Voltar ao tema padrão / remover

- **Voltar ao padrão:** **Temas → Perfil → Temas → Padrão** (Default) → **Aplicar**.
- **Remover o tema:** em **Perfil → Temas**, segure o dedo no Terminal ASCII
  → **Excluir**. Depois pode apagar o `.mtz` da pasta `Download`.
- Se algo ficar estranho após aplicar (raro), reiniciar o aparelho e aplicar o
  tema **Padrão** resolve.

---

## 7. Atualizar para uma versão nova

1. Aplique o tema **Padrão** (seção 6).
2. Exclua a versão antiga em **Perfil → Temas**.
3. Baixe o `.mtz` novo (seção 1), **substituindo** o antigo em `Download`.
4. Importe e aplique de novo (seções 3 e 4).

---

## 8. Gerar o tema você mesmo

Normalmente não é necessário: o arquivo pronto já está em
`tema-terminal-ascii/release/`.

### 8.1 Em um computador Linux
```bash
git clone https://github.com/lbraz55/besteiras_minhas.git
cd besteiras_minhas/tema-terminal-ascii
sudo apt install python3 python3-pil zip librsvg2-bin
./build_mtz.sh
# resultado: dist/tema_terminal_ascii.mtz
```
Detalhes do build e das opções (`--extra-icons`, `--with-mono-font`) em
[`tema-terminal-ascii/README.md`](tema-terminal-ascii/README.md).

### 8.2 No próprio celular, com Termux (sem computador)
Instale o **Termux** pelo F-Droid (a versão da Play Store é antiga). Depois:
```bash
pkg update
pkg install git python python-pillow zip librsvg
termux-setup-storage            # permite acessar a pasta Download
git clone https://github.com/lbraz55/besteiras_minhas.git
cd besteiras_minhas/tema-terminal-ascii
./build_mtz.sh
cp dist/tema_terminal_ascii.mtz ~/storage/downloads/
```
Como o repositório é privado, o `git clone` pede usuário e um **token de
acesso pessoal** do GitHub no lugar da senha. Este caminho ainda não foi
testado em um aparelho; se algum pacote não instalar, use o arquivo pronto.

---

## 9. Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| Não existe "Importar" no app Temas | Versão/região bloqueia temas locais | Seção 3.2, 3.3 ou 3.5 |
| "Arquivo inválido" / "Falha ao importar" | Nome sem `.mtz`, download incompleto ou arquivo descompactado | Seção 2 (renomear, conferir ~1,1 MB, baixar de novo) |
| O arquivo não aparece na lista ao importar | Está em outra pasta | Mova para `Download` (ou `MIUI/theme/` no MIUI antigo) |
| Ícones de alguns apps continuam coloridos | O sistema não deixa ícones de terceiros 100% cinza | Eles ficam escurecidos e emoldurados; para cinza puro, veja `--extra-icons` em `tema-terminal-ascii/README.md` |
| Barra de status não mudou de cor | Algumas cores não existem na sua versão do sistema | Normal em parte do HyperOS; reaplique o componente **Sistema** |
| Tela de bloqueio não mostra a animação | Estilo de bloqueio do sistema tem prioridade | Seção 5 |
| Tema voltou ao padrão sozinho (após reiniciar ou um tempo) | Algumas ROMs revertem temas não oficiais | Reaplique; se repetir, use o aplicador da seção 3.3 |
| Navegador não baixa / abre página em branco | Repositório privado sem login | Entre no GitHub no navegador antes (seção 1.1) |

Se algo não funcionar, anote o que aconteceu (ou tire um print) e informe a
**versão do sistema**: **Configurações → Sobre o telefone → Versão do HyperOS**.
Isso ajuda a ajustar o tema para o seu aparelho.
