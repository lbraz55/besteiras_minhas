import { DEFAULT_SETTINGS, type UserSettings } from '../../types/progress'
import type { GtaMapDatabase } from '../database/db'

export async function getSettings(db: GtaMapDatabase): Promise<UserSettings> {
  return { ...DEFAULT_SETTINGS, ...(await db.settings.get('settings')) }
}

export async function updateSettings(
  db: GtaMapDatabase,
  changes: Partial<Omit<UserSettings, 'id'>>,
): Promise<void> {
  await db.transaction('rw', db.settings, async () => {
    const current = await getSettings(db)
    await db.settings.put({ ...current, ...changes, id: 'settings' })
  })
}
