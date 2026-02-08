import * as SQLite from 'expo-sqlite'
import { Record } from '../types/record'

// Simple UUID v4 generator for React Native
const generateUUID = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

const db = SQLite.openDatabaseSync('app.db')

export const insertRecord = async (
  title: string,
  description: string
): Promise<void> => {
  const id = generateUUID()
  const now = new Date().toISOString()

  try {
    await db.runAsync(
      `
      INSERT INTO records 
      (id, title, description, created_at, updated_at, is_synced)
      VALUES (?, ?, ?, ?, ?, 0)
      `,
      [id, title, description, now, now]
    )
  } catch (err) {
    console.error('Error inserting record:', err)
    throw err
  }
}
