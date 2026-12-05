/**
 * Botão "Instalar app".
 * Chrome/Edge/Android disparam o evento "beforeinstallprompt" quando o app pode
 * ser instalado. Guardamos o evento para mostrar o botão só quando funciona.
 * No iPhone/iPad (Safari) não existe esse evento: lá a instalação é pelo menu
 * Compartilhar → "Adicionar à Tela de Início".
 */
import { useSyncExternalStore } from 'react'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: InstallPromptEvent | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferred = event as InstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    notify()
  })
}

export function isStandalone(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)').matches
}

export function useInstallPrompt() {
  const canInstall = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => deferred !== null,
    () => false,
  )
  const install = async () => {
    if (!deferred) return 'indisponivel' as const
    await deferred.prompt()
    const { outcome } = await deferred.userChoice
    deferred = null
    notify()
    return outcome
  }
  return { canInstall, install }
}
