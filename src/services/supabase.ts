// services/supabase.ts
import { createClient } from '@supabase/supabase-js';

// Ganti URL dan KEY dengan environment variable nanti untuk keamanan,
// tapi untuk sekarang kita pakai yang ada agar jalan dulu.
export const supabase = createClient(
  'https://gdvshrvrceqdmtgmhita.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdkdnNocnZyY2VxZG10Z21oaXRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA0NjE4NjcsImV4cCI6MjA4NjAzNzg2N30.9fj3QbO31S433lQgGPN5Vk4GAdZxX7pyogbvwr6f0OE'
);

export const insertCareRecord = async (record: any) => {
  const { data, error } = await supabase
    .from('care_records')
    .insert([
      {
        user_id: record.user_id,
        title: record.title,
        description: record.description,
        category: record.category,
        date: record.date,
        due_date: record.due_date, // Field Baru
        status: record.status,     // Field Baru
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const fetchCareRecords = async (userId: string) => {
  const { data, error } = await supabase
    .from('care_records')
    .select('*')
    .eq('user_id', userId);

  if (error) throw error;
  return data || [];
};