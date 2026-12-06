export function LoadingState({ text = 'Carregando…' }: { text?: string }) {
  return (
    <p role="status" className="py-10 text-center text-sm text-muted">
      {text}
    </p>
  )
}
