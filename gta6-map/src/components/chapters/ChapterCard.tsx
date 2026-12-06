import { Link } from 'react-router'
import type { AppData } from '../../hooks/useAppData'
import { db } from '../../services/database/db'
import { setChapterCompleted, setCurrentChapter } from '../../services/progress/campaignService'
import { activitiesOfChapter, summarize } from '../../services/progress/progressCalc'
import type { Chapter } from '../../types/catalog'
import { Tag, VerificationBadge } from '../ui/Badges'
import { ProgressBar } from '../ui/ProgressBar'

const btn = 'min-h-10 rounded-lg border px-3 text-sm font-medium transition-colors disabled:cursor-default disabled:opacity-60'

export function ChapterCard({ chapter, data }: { chapter: Chapter; data: AppData }) {
  const isCurrent = data.campaign.currentChapterId === chapter.id
  const isCompleted = data.campaign.completedChapterIds.includes(chapter.id)
  const chapterActivities = activitiesOfChapter(data.activities, chapter.id)
  const mainMissions = chapterActivities.filter((a) => a.subcategoryId === 'principal').length
  const summary = summarize(chapterActivities, data.progress)

  return (
    <li
      className={[
        'rounded-2xl border bg-panel p-4 sm:p-5',
        isCurrent ? 'border-pink/70 shadow-[var(--shadow-neon-pink)]' : 'border-line',
      ].join(' ')}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-xs text-gold">CAPÍTULO {chapter.order}</p>
          <h2 className="text-2xl font-semibold uppercase">{chapter.title}</h2>
          <p className="text-sm text-muted">{chapter.titlePt} <span className="text-xs">(tradução livre)</span></p>
        </div>
        <div className="flex flex-wrap gap-1">
          {isCurrent && <Tag tone="pink">▶ Atual</Tag>}
          {isCompleted && <Tag tone="gold">✓ Concluído</Tag>}
          <VerificationBadge value={chapter.verification} />
        </div>
      </div>

      <div className="mt-4">
        <ProgressBar summary={summary} label="Atividades do capítulo" />
        <p className="mt-2 text-xs text-muted">
          {mainMissions} missões principais cadastradas
          {chapter.expectedMainMissions !== undefined && <> · fontes indicam {chapter.expectedMainMissions}</>}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link to={`/capitulos/${chapter.id}`} className={`${btn} inline-flex items-center border-cyan/60 text-cyan hover:bg-panel-hover`}>
          Ver capítulo
        </Link>
        <button
          type="button"
          disabled={isCurrent}
          onClick={() => void setCurrentChapter(db, chapter.id)}
          className={`${btn} border-line hover:bg-panel-hover`}
        >
          {isCurrent ? 'Capítulo atual' : 'Definir como atual'}
        </button>
        <button
          type="button"
          aria-pressed={isCompleted}
          onClick={() => void setChapterCompleted(db, chapter.id, !isCompleted)}
          className={`${btn} border-line hover:bg-panel-hover`}
        >
          {isCompleted ? 'Reabrir capítulo' : 'Marcar como concluído'}
        </button>
      </div>
    </li>
  )
}
