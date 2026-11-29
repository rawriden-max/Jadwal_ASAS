import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { BadgeTone, ClassId, CommunityItem, DiscussionMessage, DiscussionUserRole, SubjectSlug } from '../types';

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

function formatDiscussionError(message: string): string {
  if (/does not exist|could not find the table/i.test(message)) {
    return 'Tabel discussion_messages belum dibuat di Supabase. Jalankan SQL terbaru di supabase_schema.sql pada Supabase SQL Editor.';
  }
  return formatSupabaseError(message);
}

export function subscribeDiscussionChanges(roomId: string, onChange: () => void): () => void {
  const client = getSupabaseClient();
  if (!client) return () => {};

  const channel = client
    .channel(`discussion_${roomId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'discussion_messages',
        filter: `room_id=eq.${roomId}`
      },
      () => {
        onChange();
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

export async function fetchDiscussionMessages(
  roomId: string
): Promise<{ messages: DiscussionMessage[]; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { messages: [] };
  }
  const { data, error } = await client
    .from('discussion_messages')
    .select('*')
    .eq('room_id', roomId)
    .order('created_at', { ascending: false })
    .limit(150);

  if (error) {
    return { messages: [], error: formatDiscussionError(error.message) };
  }
  const rows = ((data as DiscussionMessage[]) || []).slice().reverse();
  return { messages: rows };
}

export async function sendDiscussionMessage(payload: {
  room_id: string;
  author_name: string;
  class_id: ClassId;
  content: string;
  reply_to_id?: string | null;
  reply_to_author?: string | null;
  reply_to_excerpt?: string | null;
}): Promise<{ message?: DiscussionMessage; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { error: 'Supabase belum dikonfigurasi pada environment.' };
  }
  const { data, error } = await client
    .from('discussion_messages')
    .insert([payload])
    .select()
    .single();

  if (error) {
    return { error: formatDiscussionError(error.message) };
  }
  return { message: data as DiscussionMessage };
}

export async function deleteOwnedDiscussionMessage(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, error: 'Supabase belum dikonfigurasi.' };
  }
  const { error } = await client.from('discussion_messages').delete().eq('id', id);
  if (error) {
    return { ok: false, error: formatDiscussionError(error.message) };
  }
  return { ok: true };
}

export async function deleteDiscussionMessageAdmin(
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
  const { error } = await client.from('discussion_messages').delete().eq('id', id);
  if (error) {
    return { ok: false, error: formatDiscussionError(error.message) };
  }
  return { ok: true };
}

export function normalizeAuthorKey(rawName: string): string {
  return (rawName || '')
    .replace(/\(\s*Creator\s*\)$/i, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function subscribeDiscussionRoles(onChange: () => void): () => void {
  const client = getSupabaseClient();
  if (!client) return () => {};

  const channel = client
    .channel('discussion_user_roles_live')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'discussion_user_roles' },
      () => {
        onChange();
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

export async function fetchDiscussionRoles(): Promise<{
  roles: DiscussionUserRole[];
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return { roles: [] };
  }
  const { data, error } = await client.from('discussion_user_roles').select('*');
  if (error) {
    if (/does not exist|could not find the table/i.test(error.message)) {
      return { roles: [] };
    }
    return { roles: [], error: formatSupabaseError(error.message) };
  }
  return { roles: (data as DiscussionUserRole[]) || [] };
}

export async function upsertDiscussionRole(payload: {
  display_name: string;
  badge_label?: string | null;
  badge_tone?: BadgeTone;
  muted_until?: string | null;
}): Promise<{ role?: DiscussionUserRole; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { error: 'Supabase belum dikonfigurasi pada environment.' };
  }
  const normalized_name = normalizeAuthorKey(payload.display_name);
  const row = {
    normalized_name,
    display_name: payload.display_name.trim(),
    badge_label: payload.badge_label ?? null,
    badge_tone: payload.badge_tone || 'cream',
    muted_until: payload.muted_until ?? null,
    updated_at: new Date().toISOString()
  };

  const { data, error } = await client
    .from('discussion_user_roles')
    .upsert(row, { onConflict: 'normalized_name' })
    .select()
    .single();

  if (error) {
    if (/does not exist|could not find the table/i.test(error.message)) {
      return {
        error:
          'Tabel discussion_user_roles belum dibuat di Supabase. Jalankan SQL terbaru di supabase_schema.sql.'
      };
    }
    return { error: formatSupabaseError(error.message) };
  }
  return { role: data as DiscussionUserRole };
}
