import { getUnsyncedRecords, markAsSynced } from './database';
import { insertCareRecord } from './supabase';

type CareRecord = {
  id: number;
  user_id: string;
  title: string;
  description?: string;
  category?: string;
  date: string;
};

export const syncToSupabase = (userId: string) => {
  getUnsyncedRecords(userId, async (records: CareRecord[]) => {
    for (const record of records) {
      try {
        const supabaseData = await insertCareRecord(record);
        await markAsSynced(record.id, supabaseData.id);
      } catch (error) {
        console.log('Sync failed:', error);
      }
    }
  });
};
