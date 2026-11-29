import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CommunityItem, SubjectSlug } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const adminPasscode =
  (import.meta.env.VITE_ADMIN_PASSCODE as string | undefined) || 'man19-asas-admin';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseUrl.trim() && supabaseKey && supabaseKey.trim()
);

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl!.trim(), supabaseKey!.trim());
  }
  return cachedClient;
}

export function verifyAdminPasscode(input: string): boolean {
  return input.trim() === adminPasscode;
}

function formatSupabaseError(message: string): string {
  if (/permission denied/i.test(message)) {
    return `${message} - Jalankan query GRANT (lihat supabase_schema.sql) di Supabase SQL Editor untuk role anon & authenticated.`;
  }
  return message;
}

export function subscribeCommunityChanges(onChange: () => void): () => void {
  const client = getSupabaseClient();
  if (!client) return () => {};

  const channel = client
    .channel('community_items_live')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'community_items' },
      () => {
        onChange();
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

export async function fetchCommunityItems(
  subjectSlug?: SubjectSlug
): Promise<{ items: CommunityItem[]; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { items: [] };
  }
  let query = client
    .from('community_items')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  if (subjectSlug) {
    query = query.eq('subject_slug', subjectSlug);
  }

  const { data, error } = await query;
  if (error) {
    return { items: [], error: formatSupabaseError(error.message) };
  }
  return { items: (data as CommunityItem[]) || [] };
}

export async function publishCommunityItem(payload: {
  subject_slug: SubjectSlug;
  type: 'quiz' | 'chapter' | 'kisi';
  title: string;
  author_name: string;
  payload_json: CommunityItem['payload_json'];
}): Promise<{ item?: CommunityItem; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { error: 'Supabase belum dikonfigurasi pada environment.' };
  }
  const { data, error } = await client
    .from('community_items')
    .insert([payload])
    .select()
    .single();

  if (error) {
    return { error: formatSupabaseError(error.message) };
  }
  return { item: data as CommunityItem };
}

export async function deleteCommunityItem(
  id: string,
  passcode: string
): Promise<{ ok: boolean; error?: string }> {
  if (!verifyAdminPasscode(passcode)) {
    return { ok: false, error: 'Admin Passcode tidak valid.' };
  }
  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, error: 'Supabase belum dikonfigurasi.' };
  }
  const { error } = await client.from('community_items').delete().eq('id', id);
  if (error) {
    return { ok: false, error: formatSupabaseError(error.message) };
  }
  return { ok: true };
}

export async function deleteOwnedCommunityItem(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, error: 'Supabase belum dikonfigurasi.' };
  }
  const { error } = await client.from('community_items').delete().eq('id', id);
  if (error) {
    return { ok: false, error: formatSupabaseError(error.message) };
  }
  return { ok: true };
}
