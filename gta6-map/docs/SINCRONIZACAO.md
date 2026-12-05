# Sincronização entre aparelhos (planejamento — não implementado)

Hoje os dados ficam só no aparelho (IndexedDB). Para levar o progresso a outro aparelho, use **Configurações →
Backup** (exportar em um, importar no outro).

## Por que o app já está preparado

- Todo dado pessoal aponta para **IDs estáveis** (`activityId`, `chapterId`), nunca para nomes.
- Cada registro pessoal tem **`updatedAt`**, o que permite resolver conflitos ("vale o mais recente").
- O **histórico** registra cada mudança, o que permite sincronizar por eventos no futuro.
- O formato de backup é versionado (`formatVersion`) e validado: ele pode virar o formato de envio ao servidor.

## Caminho sugerido (quando for a hora)

1. Escolher um serviço com login (ex.: Supabase ou Firebase) e criar uma tabela por tipo de dado pessoal.
2. Enviar e receber só o que mudou desde a última sincronização (`updatedAt > última sincronização`).
3. Em conflito, manter o registro com `updatedAt` mais recente; nunca apagar sem confirmação.
4. Manter o app 100% funcional sem conta e sem internet: a sincronização é opcional.

Isso exige servidor, contas de usuário e cuidado com dados pessoais, então ficou fora do MVP.
