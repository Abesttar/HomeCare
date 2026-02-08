import { fetchCareRecords } from './supabase';
import {
  checkRecordBySupabaseId,
  insertFromSupabase,
} from './database';

export const pullFromSupabase = async (userId: string) => {
  try {
    const records = await fetchCareRecords(userId);

    // Kita looping setiap data dari cloud
    for (const record of records) {
      
      // FIX: Gunakan await, bukan callback. 
      // checkRecordBySupabaseId sekarang mengembalikan Promise<boolean> langsung.
      const exists = await checkRecordBySupabaseId(record.id);

      if (!exists) {
        // Jika data belum ada di HP, simpan ke lokal
        await insertFromSupabase(record);
      }
    }
  } catch (error) {
    console.log('Pull sync failed:', error);
  }
};