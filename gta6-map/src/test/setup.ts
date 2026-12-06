// Simula o IndexedDB do navegador nos testes (o Node não tem IndexedDB).
import 'fake-indexeddb/auto'
// Adiciona verificações como toBeInTheDocument() aos testes.
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => cleanup())
