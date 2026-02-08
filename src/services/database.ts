import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('homecare.db');

/* ================= INIT ================= */
export const initDatabase = async () => {
  // Buat tabel jika belum ada
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS care_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT,
      date TEXT,      -- Tanggal dibuat
      due_date TEXT,  -- Target selesai
      status TEXT DEFAULT 'Menunggu',
      supabase_id TEXT,
      is_synced INTEGER DEFAULT 0,
      is_deleted INTEGER DEFAULT 0
    );
  `);

  // MIGRATION SCRIPT (Untuk update aman di HP yang sudah install versi lama)
  try { await db.execAsync("ALTER TABLE care_records ADD COLUMN status TEXT DEFAULT 'Menunggu';"); } catch (e) {}
  try { await db.execAsync("ALTER TABLE care_records ADD COLUMN due_date TEXT;"); } catch (e) {}
  try { await db.execAsync("ALTER TABLE care_records ADD COLUMN category TEXT;"); } catch (e) {}
};

/* ================= INSERT ================= */
export const insertRecord = async (
  userId: string,
  title: string,
  description: string,
  category: string,
  dueDate: string,
  status: string
) => {
  await db.runAsync(
    `INSERT INTO care_records
     (user_id, title, description, category, date, due_date, status, is_synced, is_deleted)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0)`,
    [userId, title, description, category, new Date().toISOString(), dueDate, status]
  );
};

/* ================= READ ================= */
export const getRecords = async (
  userId: string,
  callback: (rows: any[]) => void
) => {
  const rows = await db.getAllAsync(
    `SELECT * FROM care_records
     WHERE user_id = ? AND is_deleted = 0
     ORDER BY id DESC`,
    [userId]
  );
  callback(rows);
};

/* ================= STATS (Untuk Profile) ================= */
export const getStats = async (
  userId: string,
  callback: (stats: { total: number; pending: number; synced: number }) => void
) => {
  try {
    const allRows = await db.getAllAsync(
      `SELECT is_synced FROM care_records WHERE user_id = ? AND is_deleted = 0`,
      [userId]
    );

    const total = allRows.length;
    // @ts-ignore
    const synced = allRows.filter((row: any) => row.is_synced === 1).length;
    const pending = total - synced;

    callback({ total, pending, synced });
  } catch (error) {
    console.log('Error getting stats:', error);
    callback({ total: 0, pending: 0, synced: 0 });
  }
};

/* ================= SYNC HELPERS ================= */
export const getUnsyncedRecords = async (
  userId: string,
  callback: (rows: any[]) => void
) => {
  const rows = await db.getAllAsync(
    `SELECT * FROM care_records
     WHERE user_id = ? AND is_synced = 0 AND is_deleted = 0`,
    [userId]
  );
  callback(rows);
};

export const markAsSynced = async (localId: number, supabaseId: string) => {
  await db.runAsync(
    `UPDATE care_records SET is_synced = 1, supabase_id = ? WHERE id = ?`,
    [supabaseId, localId]
  );
};

export const checkRecordBySupabaseId = async (supabaseId: string): Promise<boolean> => {
  const result = await db.getFirstAsync(
    `SELECT id FROM care_records WHERE supabase_id = ?`,
    [supabaseId]
  );
  return !!result;
};

export const insertFromSupabase = async (record: any) => {
  await db.runAsync(
    `INSERT INTO care_records
     (user_id, title, description, category, date, due_date, status, supabase_id, is_synced, is_deleted)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 0)`,
    [
      record.user_id,
      record.title,
      record.description,
      record.category,
      record.date,
      record.due_date,
      record.status,
      record.id,
    ]
  );
};

/* ================= UPDATE ================= */
export const updateRecord = async (
  id: number,
  title: string,
  description: string,
  category: string,
  dueDate: string,
  status?: string
) => {
  try {
    if (!db) {
      throw new Error('Database not initialized');
    }
    await db.runAsync(
      `UPDATE care_records SET title = ?, description = ?, category = ?, due_date = ?, status = ?, is_synced = 0 WHERE id = ?`,
      [title, description, category, dueDate, status || 'Menunggu', id]
    );
    console.log('Record updated - ID:', id);
    return true;
  } catch (error) {
    console.error('Error updating record:', error);
    return false;
  }
};

/* ================= UPDATE STATUS ================= */
export const updateStatus = async (id: number, status: string) => {
  try {
    if (!db) {
      throw new Error('Database not initialized');
    }
    await db.runAsync(
      `UPDATE care_records SET status = ?, is_synced = 0 WHERE id = ?`,
      [status, id]
    );
    console.log('Status updated - ID:', id, 'Status:', status);
    return true;
  } catch (error) {
    console.error('Error updating status:', error);
    return false;
  }
};

/* ================= SOFT DELETE ================= */
export const softDeleteRecord = async (id: number) => {
  try {
    if (!db) {
      throw new Error('Database not initialized');
    }
    await db.runAsync(
      `UPDATE care_records SET is_deleted = 1, is_synced = 0 WHERE id = ?`,
      [id]
    );
    console.log('Record soft deleted - ID:', id);
    return true;
  } catch (error) {
    console.error('Error deleting record:', error);
    return false;
  }
};