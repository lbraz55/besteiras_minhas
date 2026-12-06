import { CATEGORY_STYLES, CUSTOM_MARKER_STYLE, markerSvg, styleForCategory } from '../../services/map/categoryStyle'
import type { Category } from '../../types/catalog'

function Swatch({ html }: { html: string }) {
  // markerSvg só usa valores internos (sem texto do usuário), por isso é seguro.
  return <span className="inline-block size-7 shrink-0" dangerouslySetInnerHTML={{ __html: html }} />
}

export function MapLegend({ categories }: { categories: Category[] }) {
  const base = CATEGORY_STYLES.missoes
  return (
    <div className="space-y-3 text-sm">
      <p className="text-xs text-muted">A forma e o símbolo identificam a categoria; a cor só reforça.</p>
      <ul className="space-y-1.5">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center gap-2">
            <Swatch html={markerSvg(styleForCategory(c.id, c.name))} />
            {c.name}
          </li>
        ))}
        <li className="flex items-center gap-2">
          <Swatch html={markerSvg(CUSTOM_MARKER_STYLE)} />
          Ponto personalizado (seu)
        </li>
      </ul>
      <ul className="space-y-1.5 border-t border-line pt-3">
        <li className="flex items-center gap-2"><Swatch html={markerSvg(base, { done: true })} /> Concluída (selo verde ✓)</li>
        <li className="flex items-center gap-2"><Swatch html={markerSvg(base, { inProgress: true })} /> Em andamento (selo dourado)</li>
        <li className="flex items-center gap-2"><Swatch html={markerSvg(base, { favorite: true })} /> Favorita (contorno dourado)</li>
        <li className="flex items-center gap-2"><Swatch html={markerSvg(base, { approximate: true })} /> Posição aproximada (borda tracejada)</li>
      </ul>
    </div>
  )
}
