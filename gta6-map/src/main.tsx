import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { CatalogBootstrap } from './app/CatalogBootstrap'
import { router } from './app/router'
import './styles/index.css'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento #root não encontrado no index.html')

createRoot(root).render(
  <StrictMode>
    <CatalogBootstrap>
      <RouterProvider router={router} />
    </CatalogBootstrap>
  </StrictMode>,
)
