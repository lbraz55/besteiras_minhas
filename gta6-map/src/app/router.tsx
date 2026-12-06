import { createBrowserRouter, type RouteObject } from 'react-router'
import { ActivitiesPage } from '../pages/ActivitiesPage'
import { ActivityDetailPage } from '../pages/ActivityDetailPage'
import { ChapterDetailPage } from '../pages/ChapterDetailPage'
import { ChaptersPage } from '../pages/ChaptersPage'
import { CollectiblesPage } from '../pages/CollectiblesPage'
import { DashboardPage } from '../pages/DashboardPage'
import { EditorPage } from '../pages/EditorPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { SettingsPage } from '../pages/SettingsPage'
import { StatsPage } from '../pages/StatsPage'
import { AppLayout } from './AppLayout'
import { LazyMapPage } from './LazyMapPage'

/**
 * Tabela de rotas: cada endereço (URL) aponta para uma página.
 * Exportada separada para os testes poderem usar um roteador em memória.
 */
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'mapa', element: <LazyMapPage /> },
      { path: 'capitulos', element: <ChaptersPage /> },
      { path: 'capitulos/:chapterId', element: <ChapterDetailPage /> },
      { path: 'atividades', element: <ActivitiesPage /> },
      { path: 'atividades/:activityId', element: <ActivityDetailPage /> },
      { path: 'colecionaveis', element: <CollectiblesPage /> },
      { path: 'estatisticas', element: <StatsPage /> },
      { path: 'configuracoes', element: <SettingsPage /> },
      { path: 'editor', element: <EditorPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const router = createBrowserRouter(routes, {
  // Permite publicar o app numa subpasta (ex.: GitHub Pages) na Fase 8.
  basename: import.meta.env.BASE_URL,
})
