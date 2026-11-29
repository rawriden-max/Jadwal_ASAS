import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  Globe,
  Hash,
  MessageCircle,
  Pencil,
  RefreshCw,
  Reply,
  Search,
  Send,
  Shield,
  Trash2,
  Users,
  VolumeX,
  X
} from 'lucide-react';
import { ALL_SUBJECTS } from '../data/subjects';
import {
  deleteDiscussionMessageAdmin,
  deleteOwnedDiscussionMessage,
  fetchDiscussionMessages,
  fetchDiscussionRoles,
  isSupabaseConfigured,
  normalizeAuthorKey,
  sendDiscussionMessage,
  subscribeDiscussionChanges,
  subscribeDiscussionRoles,
  upsertDiscussionRole,
  verifyAdminPasscode
} from '../lib/supabase';
import { ALL_CLASSES, BadgeTone, ClassId, DiscussionMessage, DiscussionUserRole } from '../types';
import { CreatorBadge, parseAuthorBadge, RoleBadge } from './CreatorBadge';

interface DiscussionViewProps {
  selectedClass: ClassId;
  chatDisplayName: string;
  ownedDiscussionIds: string[];
  onChangeDisplayName: (name: string) => void;
  onRecordOwnedMessageId: (id: string) => void;
  onRemoveOwnedMessageId: (id: string) => void;
  onToast: (msg: string) => void;
}

interface RoomDescriptor {
  id: string;
  label: string;
  subtitle: string;
  category: 'umum' | 'kelas' | 'mapel';
}

const LOCAL_DISCUSSION_STORAGE_KEY = 'asas_hub_local_discussion_v1';
const LOCAL_ROLES_STORAGE_KEY = 'asas_hub_local_discussion_roles_v1';
const CREATOR_UNLOCK_SESSION_KEY = 'asas_hub_creator_admin_unlocked_v1';
const MAX_MESSAGE_LENGTH = 600;
const SEND_COOLDOWN_MS = 2000;

const PRESET_BADGES: { label: string; tone: BadgeTone }[] = [
  { label: 'Guru', tone: 'emerald' },
  { label: 'PJ Mapel', tone: 'gold' },
  { label: 'Pengurus', tone: 'maroon' }
];

const BADGE_TONE_OPTIONS: { tone: BadgeTone; label: string }[] = [
  { tone: 'emerald', label: 'Hijau' },
  { tone: 'gold', label: 'Emas' },
  { tone: 'maroon', label: 'Marun' },
  { tone: 'cream', label: 'Krem' }
];

function readLocalRolesStore(): Record<string, DiscussionUserRole> {
  try {
    const raw = localStorage.getItem(LOCAL_ROLES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, DiscussionUserRole>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalRolesStore(store: Record<string, DiscussionUserRole>): void {
  try {
    localStorage.setItem(LOCAL_ROLES_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Abaikan jika penyimpanan browser penuh
  }
}

function getMuteRemainingMs(role: DiscussionUserRole | undefined, nowMs: number): number {
  if (!role?.muted_until) return 0;
  const untilMs = new Date(role.muted_until).getTime();
  if (!Number.isFinite(untilMs) || untilMs <= nowMs) return 0;
  return untilMs - nowMs;
}

function formatRemainingDuration(ms: number): string {
  const totalSec = Math.max(1, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}j ${remMins}m`;
  }
  return mins > 0 ? `${mins}m ${secs}d` : `${secs} detik`;
}

function readLocalDiscussionStore(): Record<string, DiscussionMessage[]> {
  try {
    const raw = localStorage.getItem(LOCAL_DISCUSSION_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, DiscussionMessage[]>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalDiscussionStore(store: Record<string, DiscussionMessage[]>): void {
  try {
    localStorage.setItem(LOCAL_DISCUSSION_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Abaikan jika penyimpanan browser penuh
  }
}

function formatMessageTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  } catch {
    return '--:--';
  }
}

export const DiscussionView: React.FC<DiscussionViewProps> = ({
  selectedClass,
  chatDisplayName,
  ownedDiscussionIds,
  onChangeDisplayName,
  onRecordOwnedMessageId,
  onRemoveOwnedMessageId,
  onToast
}) => {
  const [activeRoomId, setActiveRoomId] = useState<string>('umum');
  const [mobileRoomsOpen, setMobileRoomsOpen] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState('');

  const [messages, setMessages] = useState<DiscussionMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(chatDisplayName);

  const [messageDraft, setMessageDraft] = useState('');
  const [replyingTo, setReplyingTo] = useState<DiscussionMessage | null>(null);
  const [sending, setSending] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState<number>(0);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const [rolesMap, setRolesMap] = useState<Record<string, DiscussionUserRole>>({});
  const [adminUnlocked, setAdminUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(CREATOR_UNLOCK_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [modTarget, setModTarget] = useState<{
    rawName: string;
    cleanName: string;
    normalizedKey: string;
  } | null>(null);
  const [customBadgeDraft, setCustomBadgeDraft] = useState('');
  const [customBadgeTone, setCustomBadgeTone] = useState<BadgeTone>('cream');
  const [savingModeration, setSavingModeration] = useState(false);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const prevMsgCountRef = useRef<number>(0);

  useEffect(() => {
    setNameDraft(chatDisplayName);
  }, [chatDisplayName]);

  const classRooms: RoomDescriptor[] = useMemo(
    () =>
      ALL_CLASSES.map((cls) => ({
        id: `class:${cls}`,
        label: `Kelas ${cls}`,
        subtitle: cls === selectedClass ? 'Ruang kelasmu' : `Diskusi internal ${cls}`,
        category: 'kelas'
      })),
    [selectedClass]
  );

  const subjectRooms: RoomDescriptor[] = useMemo(
    () =>
      ALL_SUBJECTS.map((subj) => ({
        id: `subject:${subj.slug}`,
        label: subj.shortName || subj.name,
        subtitle: subj.name,
        category: 'mapel'
      })),
    []
  );

  const filteredSubjectRooms = useMemo(() => {
    const q = subjectFilter.trim().toLowerCase();
    if (!q) return subjectRooms;
    return subjectRooms.filter(
      (r) => r.label.toLowerCase().includes(q) || r.subtitle.toLowerCase().includes(q)
    );
  }, [subjectRooms, subjectFilter]);

  const activeRoom: RoomDescriptor = useMemo(() => {
    if (activeRoomId === 'umum') {
      return {
        id: 'umum',
        label: 'Umum Angkatan',
        subtitle: 'Semua Kelas XI MAN 19 Jakarta',
        category: 'umum'
      };
    }
    const foundClass = classRooms.find((r) => r.id === activeRoomId);
    if (foundClass) return foundClass;
    const foundSubject = subjectRooms.find((r) => r.id === activeRoomId);
    if (foundSubject) return foundSubject;
    return {
      id: 'umum',
      label: 'Umum Angkatan',
      subtitle: 'Semua Kelas XI MAN 19 Jakarta',
      category: 'umum'
    };
  }, [activeRoomId, classRooms, subjectRooms]);

  const loadRoomMessages = useCallback(
    async (showSpinner = false) => {
      if (showSpinner) setLoading(true);
      setLoadError('');

      if (!isSupabaseConfigured) {
        const store = readLocalDiscussionStore();
        setMessages(store[activeRoomId] || []);
        setLoading(false);
        return;
      }

      const { messages: rows, error } = await fetchDiscussionMessages(activeRoomId);
      if (error) {
        setLoadError(error);
      } else {
        setMessages(rows);
      }
      setLoading(false);
    },
    [activeRoomId]
  );

  useEffect(() => {
    prevMsgCountRef.current = 0;
    setReplyingTo(null);
    void loadRoomMessages(true);

    if (!isSupabaseConfigured) return;
    const unsubscribe = subscribeDiscussionChanges(activeRoomId, () => {
      void loadRoomMessages(false);
    });
    return () => {
      unsubscribe();
    };
  }, [activeRoomId, loadRoomMessages]);

  useEffect(() => {
    if (messages.length > 0 && messages.length !== prevMsgCountRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: prevMsgCountRef.current === 0 ? 'auto' : 'smooth' });
    }
    prevMsgCountRef.current = messages.length;
  }, [messages.length, activeRoomId]);

  const loadRoles = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setRolesMap(readLocalRolesStore());
      return;
    }
    const { roles } = await fetchDiscussionRoles();
    const map: Record<string, DiscussionUserRole> = {};
    for (const r of roles) {
      map[r.normalized_name] = r;
    }
    setRolesMap(map);
  }, []);

  useEffect(() => {
    void loadRoles();
    if (!isSupabaseConfigured) return;
    const unsubscribe = subscribeDiscussionRoles(() => {
      void loadRoles();
    });
    return () => {
      unsubscribe();
    };
  }, [loadRoles]);

  const currentAuthorParsed = parseAuthorBadge(chatDisplayName);
  const isCreatorUser = currentAuthorParsed.isCreator;
  const myRole = chatDisplayName.trim() ? rolesMap[normalizeAuthorKey(chatDisplayName)] : undefined;
  const myMuteRemainingMs = isCreatorUser ? 0 : getMuteRemainingMs(myRole, nowTick);

  useEffect(() => {
    if (myMuteRemainingMs <= 0 && !modTarget) return;
    setNowTick(Date.now());
    const id = window.setInterval(() => {
      setNowTick(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [myMuteRemainingMs > 0, modTarget]);

  const handleSaveName = () => {
    const cleaned = nameDraft.trim().slice(0, 60);
    if (!cleaned) {
      onToast('Nama tampilan tidak boleh kosong.');
      return;
    }
    onChangeDisplayName(cleaned);
    setEditingName(false);
    onToast('Nama diskusi disimpan.');
  };

  const handleJumpToMessage = (targetId: string) => {
    const el = document.getElementById(`msg-${targetId}`);
    if (!el) {
      onToast('Pesan yang dibalas sudah tidak ada di daftar terbaru.');
      return;
    }
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlightedId(targetId);
    window.setTimeout(() => {
      setHighlightedId((curr) => (curr === targetId ? null : curr));
    }, 1500);
  };

  const handleStartReply = (msg: DiscussionMessage) => {
    setReplyingTo(msg);
    composerRef.current?.focus();
  };

  const handleSendMessage = async () => {
    if (myMuteRemainingMs > 0) {
      onToast(`Kamu sedang di-mute (${formatRemainingDuration(myMuteRemainingMs)} tersisa).`);
      return;
    }
    const effectiveName = (chatDisplayName.trim() || nameDraft.trim()).slice(0, 60);
    if (!effectiveName) {
      onToast('Isi nama kamu dulu sebelum mengirim pesan.');
      return;
    }
    if (!chatDisplayName.trim() && nameDraft.trim()) {
      onChangeDisplayName(effectiveName);
    }

    const content = messageDraft.trim();
    if (!content) return;

    const now = Date.now();
    if (now < cooldownUntil) {
      const waitSec = Math.ceil((cooldownUntil - now) / 1000);
      onToast(`Tunggu ${waitSec} detik sebelum mengirim pesan berikutnya.`);
      return;
    }

    const replyAuthorParsed = replyingTo ? parseAuthorBadge(replyingTo.author_name) : null;
    const payload = {
      room_id: activeRoomId,
      author_name: effectiveName,
      class_id: selectedClass,
      content: content.slice(0, MAX_MESSAGE_LENGTH),
      reply_to_id: replyingTo ? replyingTo.id : null,
      reply_to_author: replyAuthorParsed ? replyAuthorParsed.displayName : null,
      reply_to_excerpt: replyingTo ? replyingTo.content.slice(0, 120) : null
    };

    setSending(true);
    setCooldownUntil(Date.now() + SEND_COOLDOWN_MS);

    if (!isSupabaseConfigured) {
      const localMsg: DiscussionMessage = {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        ...payload,
        created_at: new Date().toISOString()
      };
      const store = readLocalDiscussionStore();
      const nextList = [...(store[activeRoomId] || []), localMsg];
      store[activeRoomId] = nextList;
      writeLocalDiscussionStore(store);
      setMessages(nextList);
      onRecordOwnedMessageId(localMsg.id);
      setMessageDraft('');
      setReplyingTo(null);
      setSending(false);
      return;
    }

    const { message, error } = await sendDiscussionMessage(payload);
    setSending(false);
    if (error || !message) {
      onToast(error || 'Gagal mengirim pesan.');
      return;
    }

    onRecordOwnedMessageId(message.id);
    setMessages((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]));
    setMessageDraft('');
    setReplyingTo(null);
  };

  const handleDeleteMessage = async (msg: DiscussionMessage) => {
    const isOwned = ownedDiscussionIds.includes(msg.id);

    if (isOwned || (isCreatorUser && adminUnlocked)) {
      const promptText = isOwned
        ? 'Tarik dan hapus pesan ini dari Ruang Diskusi?'
        : `Hapus pesan dari ${parseAuthorBadge(msg.author_name).displayName} sebagai Creator?`;
      const confirmed = window.confirm(promptText);
      if (!confirmed) return;

      if (!isSupabaseConfigured) {
        const store = readLocalDiscussionStore();
        const nextList = (store[activeRoomId] || []).filter((m) => m.id !== msg.id);
        store[activeRoomId] = nextList;
        writeLocalDiscussionStore(store);
        setMessages(nextList);
        if (isOwned) onRemoveOwnedMessageId(msg.id);
        onToast(isOwned ? 'Pesan berhasil ditarik.' : 'Pesan berhasil dihapus.');
        return;
      }

      const res = await deleteOwnedDiscussionMessage(msg.id);
      if (!res.ok) {
        onToast(res.error || 'Gagal menghapus pesan.');
        return;
      }
      setMessages((prev) => prev.filter((m) => m.id !== msg.id));
      if (isOwned) onRemoveOwnedMessageId(msg.id);
      onToast(isOwned ? 'Pesan berhasil ditarik.' : 'Pesan berhasil dihapus.');
      return;
    }

    const passcode = window.prompt('Masukkan Admin Passcode untuk menghapus pesan ini:');
    if (!passcode || !passcode.trim()) return;

    if (!isSupabaseConfigured) {
      const store = readLocalDiscussionStore();
      const nextList = (store[activeRoomId] || []).filter((m) => m.id !== msg.id);
      store[activeRoomId] = nextList;
      writeLocalDiscussionStore(store);
      setMessages(nextList);
      onToast('Pesan berhasil dihapus.');
      return;
    }

    const res = await deleteDiscussionMessageAdmin(msg.id, passcode.trim());
    if (!res.ok) {
      onToast(res.error || 'Gagal menghapus pesan.');
      return;
    }
    setMessages((prev) => prev.filter((m) => m.id !== msg.id));
    onToast('Pesan berhasil dihapus oleh admin.');
  };

  const handleAuthorClick = (rawAuthorName: string) => {
    if (!isCreatorUser) return;
    const parsed = parseAuthorBadge(rawAuthorName);
    if (parsed.isCreator) return;

    if (!adminUnlocked) {
      const passcode = window.prompt('Verifikasi Admin Passcode untuk membuka panel moderasi Creator:');
      if (!passcode || !verifyAdminPasscode(passcode)) {
        if (passcode !== null) {
          onToast('Admin Passcode tidak valid.');
        }
        return;
      }
      try {
        sessionStorage.setItem(CREATOR_UNLOCK_SESSION_KEY, '1');
      } catch {
        // Abaikan jika sessionStorage dibatasi
      }
      setAdminUnlocked(true);
    }

    const key = normalizeAuthorKey(rawAuthorName);
    const existing = rolesMap[key];
    setCustomBadgeDraft(existing?.badge_label || '');
    setCustomBadgeTone(existing?.badge_tone || 'cream');
    setModTarget({
      rawName: rawAuthorName,
      cleanName: parsed.displayName,
      normalizedKey: key
    });
  };

  const saveModerationUpdate = async (
    updates: {
      badge_label?: string | null;
      badge_tone?: BadgeTone;
      muted_until?: string | null;
    },
    successMsg: string
  ) => {
    if (!modTarget) return;
    const existing = rolesMap[modTarget.normalizedKey];
    const nextRow: DiscussionUserRole = {
      normalized_name: modTarget.normalizedKey,
      display_name: modTarget.cleanName,
      badge_label: updates.badge_label !== undefined ? updates.badge_label : (existing?.badge_label ?? null),
      badge_tone: updates.badge_tone !== undefined ? updates.badge_tone : (existing?.badge_tone ?? 'cream'),
      muted_until: updates.muted_until !== undefined ? updates.muted_until : (existing?.muted_until ?? null),
      updated_at: new Date().toISOString()
    };

    if (!isSupabaseConfigured) {
      const nextStore = { ...readLocalRolesStore(), [modTarget.normalizedKey]: nextRow };
      writeLocalRolesStore(nextStore);
      setRolesMap(nextStore);
      onToast(successMsg);
      return;
    }

    setSavingModeration(true);
    const res = await upsertDiscussionRole({
      display_name: modTarget.cleanName,
      badge_label: nextRow.badge_label,
      badge_tone: nextRow.badge_tone,
      muted_until: nextRow.muted_until
    });
    setSavingModeration(false);

    if (res.error || !res.role) {
      onToast(res.error || 'Gagal menyimpan perubahan moderasi.');
      return;
    }

    setRolesMap((prev) => ({ ...prev, [res.role!.normalized_name]: res.role! }));
    onToast(successMsg);
  };

  const renderRoomSidebarContent = () => (
    <div className="space-y-4">
      <div>
        <div className="px-2 pb-1.5 text-[10px] font-mono-num uppercase tracking-wider font-semibold text-[#8A6D72]">
          Umum
        </div>
        <button
          type="button"
          onClick={() => {
            setActiveRoomId('umum');
            setMobileRoomsOpen(false);
          }}
          className={`w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-xs transition-colors ${
            activeRoomId === 'umum'
              ? 'bg-[#7A1C2A] text-white font-semibold shadow-sm'
              : 'text-[#3B262B] hover:bg-[#F5EDE0]'
          }`}
        >
          <Globe className="w-3.5 h-3.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="truncate">Umum Angkatan</div>
            <div className={`text-[10px] truncate ${activeRoomId === 'umum' ? 'text-white/80' : 'text-[#8A6D72]'}`}>
              Semua kelas XI
            </div>
          </div>
        </button>
      </div>

      <div>
        <div className="px-2 pb-1.5 text-[10px] font-mono-num uppercase tracking-wider font-semibold text-[#8A6D72]">
          Per Kelas
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-1">
          {classRooms.map((room) => {
            const isActive = activeRoomId === room.id;
            const isOwnClass = room.id === `class:${selectedClass}`;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => {
                  setActiveRoomId(room.id);
                  setMobileRoomsOpen(false);
                }}
                className={`w-full px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-left text-xs transition-colors ${
                  isActive
                    ? 'bg-[#7A1C2A] text-white font-semibold shadow-sm'
                    : 'text-[#3B262B] hover:bg-[#F5EDE0]'
                }`}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <Users className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{room.label}</span>
                </span>
                {isOwnClass && (
                  <span
                    className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#FDF3E3] text-[#9A5B13]'
                    }`}
                  >
                    Kelasmu
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="px-2 pb-1.5 flex items-center justify-between text-[10px] font-mono-num uppercase tracking-wider font-semibold text-[#8A6D72]">
          <span>Per Mapel ({filteredSubjectRooms.length})</span>
        </div>
        <div className="relative mb-2">
          <Search className="w-3.5 h-3.5 text-[#8A6D72] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            placeholder="Cari mapel..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#E8DCCB] bg-[#FBF6EE] text-xs text-[#23171A] placeholder:text-[#9A8085] focus:outline-none focus:border-[#7A1C2A]"
          />
        </div>
        <div className="max-h-56 lg:max-h-64 overflow-y-auto space-y-1 pr-1">
          {filteredSubjectRooms.map((room) => {
            const isActive = activeRoomId === room.id;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => {
                  setActiveRoomId(room.id);
                  setMobileRoomsOpen(false);
                }}
                className={`w-full px-3 py-1.5 rounded-xl flex items-center gap-2 text-left text-xs transition-colors ${
                  isActive
                    ? 'bg-[#7A1C2A] text-white font-semibold shadow-sm'
                    : 'text-[#3B262B] hover:bg-[#F5EDE0]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{room.subtitle}</span>
              </button>
            );
          })}
          {filteredSubjectRooms.length === 0 && (
            <p className="px-2 py-2 text-[11px] text-[#8A6D72]">Mapel tidak ditemukan.</p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      {/* Header Banner */}
      <div className="rounded-2xl border border-[#5B1321] bg-gradient-to-br from-[#4A0E1A] via-[#661424] to-[#7A1C2A] text-white p-5 sm:p-6 shadow-md">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono-num uppercase tracking-wider text-[#F4D08A]">
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Forum Diskusi Siswa MAN 19 Jakarta</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Ruang Diskusi
            </h1>
            <p className="text-xs sm:text-sm text-white/85 max-w-2xl">
              Tanya jawab kisi-kisi, bahas soal sulit, atau diskusi antar kelas secara langsung. Klik balas pada pesan teman agar diskusi tetap rapi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-[11px] font-mono-num font-semibold px-2.5 py-1 rounded-full border ${
                isSupabaseConfigured
                  ? 'bg-[#1F5E3B]/35 border-[#8ED4A8]/40 text-[#EBF9F0]'
                  : 'bg-white/15 border-white/25 text-white'
              }`}
            >
              {isSupabaseConfigured ? 'Live Realtime' : 'Mode Lokal'}
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Room Selector Toggle */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileRoomsOpen((v) => !v)}
          aria-expanded={mobileRoomsOpen}
          className="w-full rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] px-4 py-3 flex items-center justify-between gap-2 shadow-sm"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Hash className="w-4 h-4 text-[#7A1C2A] shrink-0" />
            <div className="text-left min-w-0">
              <div className="text-xs font-bold text-[#23171A] truncate">
                Ruang: {activeRoom.label}
              </div>
              <div className="text-[11px] text-[#7A6469] truncate">
                Ketuk untuk ganti ke Umum, Kelas, atau Mapel
              </div>
            </div>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-[#7A1C2A] shrink-0 transition-transform ${
              mobileRoomsOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {mobileRoomsOpen && (
          <div className="mt-2 rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] p-3 shadow-sm">
            {renderRoomSidebarContent()}
          </div>
        )}
      </div>

      {/* Main 2-Column Chat Container */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4 items-start">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Daftar Ruang Diskusi"
          className="hidden lg:block rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] p-3.5 shadow-sm sticky top-[88px]"
        >
          {renderRoomSidebarContent()}
        </aside>

        {/* Active Room Panel */}
        <section
          aria-label={`Chat ${activeRoom.label}`}
          className="rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] shadow-sm overflow-hidden flex flex-col"
        >
          {/* Room Header & Identity Bar */}
          <div className="px-4 py-3 border-b border-[#E8DCCB] bg-[#FBF6EE]/70 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Hash className="w-4 h-4 text-[#7A1C2A] shrink-0" />
                <h2 className="text-sm sm:text-base font-bold text-[#23171A] truncate">
                  {activeRoom.label}
                </h2>
              </div>
              <p className="text-[11px] text-[#7A6469] truncate">{activeRoom.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {chatDisplayName.trim() && !editingName ? (
                <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E8DCCB] bg-[#FFFDF9] px-2.5 py-1 text-xs">
                  <span className="font-semibold text-[#23171A]">
                    {currentAuthorParsed.displayName}
                  </span>
                  {currentAuthorParsed.isCreator && <CreatorBadge />}
                  <span className="text-[10px] font-mono-num text-[#7A6469]">
                    · {selectedClass}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingName(true)}
                    className="ml-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#7A1C2A] hover:underline"
                    aria-label="Ubah Nama"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Ubah</span>
                  </button>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 text-[11px] text-[#7A6469]">
                  <span>Kelas aktif:</span>
                  <span className="font-mono-num font-semibold px-2 py-0.5 rounded bg-[#F9EAEC] text-[#7A1C2A]">
                    {selectedClass}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => void loadRoomMessages(true)}
                aria-label="Muat ulang pesan"
                className="h-8 px-2.5 rounded-xl border border-[#E8DCCB] bg-[#FFFDF9] hover:border-[#7A1C2A] text-xs font-medium text-[#4A2E33] inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Muat Ulang</span>
              </button>
            </div>
          </div>

          {/* Inline Name Editor (when empty or editing) */}
          {(!chatDisplayName.trim() || editingName) && (
            <div className="px-4 py-2.5 border-b border-[#E8DCCB] bg-[#FDF3E3]/70 flex flex-wrap items-center gap-2">
              <label htmlFor="discussion-name-input" className="text-xs font-semibold text-[#4A2E33]">
                Nama Tampilanmu:
              </label>
              <input
                id="discussion-name-input"
                type="text"
                value={nameDraft}
                maxLength={60}
                onChange={(e) => setNameDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSaveName();
                  }
                }}
                placeholder="cth: Raka Pratama"
                className="flex-1 min-w-[180px] rounded-lg border border-[#D8C5AF] bg-white px-3 py-1.5 text-xs text-[#23171A] focus:outline-none focus:border-[#7A1C2A]"
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="px-3 py-1.5 rounded-lg bg-[#7A1C2A] hover:bg-[#5E1420] text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Simpan Nama</span>
              </button>
              {chatDisplayName.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(chatDisplayName);
                    setEditingName(false);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#D8C5AF] bg-white text-xs text-[#5C4449] hover:text-[#23171A]"
                >
                  Batal
                </button>
              )}
            </div>
          )}

          {/* Error Banner */}
          {loadError && (
            <div className="m-4 mb-0 rounded-xl border border-[#E4B8BF] bg-[#F9EAEC] p-3 text-xs text-[#7A1C2A] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{loadError}</span>
            </div>
          )}

          {/* Message List */}
          <div className="p-4 space-y-3 max-h-[58vh] min-h-[340px] overflow-y-auto bg-[#FBF6EE]/40">
            {loading && messages.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#8A6D72]">
                Memuat percakapan ruang {activeRoom.label}...
              </div>
            ) : messages.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <div className="mx-auto w-10 h-10 rounded-full bg-[#F5EDE0] flex items-center justify-center text-[#7A1C2A]">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-[#23171A]">
                  Belum ada obrolan di {activeRoom.label}
                </p>
                <p className="text-xs text-[#7A6469] max-w-sm mx-auto">
                  Mulai tanya soal kisi-kisi atau ajak teman seangkatan berdiskusi di sini.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isOwned = ownedDiscussionIds.includes(msg.id);
                const parsedAuthor = parseAuthorBadge(msg.author_name);
                const authorKey = normalizeAuthorKey(msg.author_name);
                const authorRole = rolesMap[authorKey];
                const authorMutedMs = getMuteRemainingMs(authorRole, nowTick);
                const canModerateThisAuthor = isCreatorUser && !parsedAuthor.isCreator;
                const replyAuthorClean = msg.reply_to_author
                  ? parseAuthorBadge(msg.reply_to_author).displayName
                  : '';
                const isHighlighted = highlightedId === msg.id;

                return (
                  <article
                    key={msg.id}
                    id={`msg-${msg.id}`}
                    className={`rounded-2xl border p-3 sm:p-3.5 transition-all ${
                      isHighlighted
                        ? 'border-[#C2852A] bg-[#FDF3E3] ring-2 ring-[#C2852A]/30'
                        : isOwned
                          ? 'border-[#E4C2C7] bg-[#FFF8F8]'
                          : 'border-[#E8DCCB] bg-[#FFFDF9]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        {canModerateThisAuthor ? (
                          <button
                            type="button"
                            onClick={() => handleAuthorClick(msg.author_name)}
                            title="Kelola lencana atau mute pengguna ini"
                            className="text-xs font-bold text-[#23171A] hover:text-[#7A1C2A] underline decoration-dotted decoration-[#C2852A] underline-offset-2 text-left"
                          >
                            {parsedAuthor.displayName}
                          </button>
                        ) : (
                          <span className="text-xs font-bold text-[#23171A]">
                            {parsedAuthor.displayName}
                          </span>
                        )}
                        {parsedAuthor.isCreator ? (
                          <CreatorBadge />
                        ) : (
                          authorRole?.badge_label && (
                            <RoleBadge
                              label={authorRole.badge_label}
                              tone={authorRole.badge_tone}
                            />
                          )
                        )}
                        <span className="text-[10px] font-mono-num font-semibold px-1.5 py-0.5 rounded bg-[#F5EDE0] text-[#5C4449]">
                          {msg.class_id}
                        </span>
                        {isCreatorUser && adminUnlocked && authorMutedMs > 0 && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#FDF3E3] text-[#9A5B13]">
                            Dimute
                          </span>
                        )}
                        {isOwned && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#F9EAEC] text-[#7A1C2A]">
                            Kamu
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] font-mono-num text-[#8A6D72]">
                          {formatMessageTime(msg.created_at)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleStartReply(msg)}
                          aria-label={`Balas pesan ${parsedAuthor.displayName}`}
                          className="h-6 px-2 rounded-lg text-[11px] font-semibold text-[#5C4449] hover:text-[#7A1C2A] hover:bg-[#F5EDE0] inline-flex items-center gap-1 transition-colors"
                        >
                          <Reply className="w-3 h-3" />
                          <span>Balas</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteMessage(msg)}
                          aria-label={isOwned ? 'Tarik pesan ini' : 'Hapus pesan admin'}
                          title={isOwned ? 'Tarik & hapus pesan saya' : 'Hapus pesan (Passcode Admin)'}
                          className={`h-6 px-2 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                            isOwned
                              ? 'text-[#8F1D2C] bg-[#FCE8EA]/70 hover:bg-[#7A1C2A] hover:text-white'
                              : 'text-[#8A6D72] hover:text-[#7A1C2A] hover:bg-[#F9EAEC]'
                          }`}
                        >
                          <Trash2 className="w-3 h-3" />
                          {isOwned && <span>Tarik</span>}
                        </button>
                      </div>
                    </div>

                    {/* Quoted Reply Block */}
                    {msg.reply_to_id && (
                      <button
                        type="button"
                        onClick={() => handleJumpToMessage(msg.reply_to_id!)}
                        className="w-full text-left mb-2 rounded-xl border-l-4 border-[#C2852A] bg-[#FBF6EE] hover:bg-[#F5EDE0] px-3 py-1.5 transition-colors"
                      >
                        <div className="text-[11px] font-bold text-[#7A1C2A] truncate">
                          Membalas {replyAuthorClean || 'Teman'}
                        </div>
                        <div className="text-[11px] text-[#5C4449] line-clamp-2">
                          {msg.reply_to_excerpt || 'Pesan sebelumnya'}
                        </div>
                      </button>
                    )}

                    <p className="text-xs sm:text-sm text-[#23171A] whitespace-pre-wrap break-words leading-relaxed">
                      {msg.content}
                    </p>
                  </article>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Composer Area */}
          <div className="p-3 sm:p-4 border-t border-[#E8DCCB] bg-[#FFFDF9] space-y-2">
            {myMuteRemainingMs > 0 && (
              <div
                role="status"
                className="rounded-xl border border-[#E4B8BF] bg-[#F9EAEC] px-3 py-2.5 text-xs text-[#7A1C2A] flex items-center gap-2"
              >
                <VolumeX className="w-4 h-4 shrink-0" />
                <span>
                  Akunmu sedang dibisukan sementara oleh Creator. Bisa mengirim pesan lagi dalam{' '}
                  <strong className="font-mono-num">{formatRemainingDuration(myMuteRemainingMs)}</strong>.
                </span>
              </div>
            )}

            {replyingTo && (
              <div className="rounded-xl border border-[#E8DCCB] border-l-4 border-l-[#C2852A] bg-[#FBF6EE] px-3 py-2 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[#7A1C2A]">
                    Membalas {parseAuthorBadge(replyingTo.author_name).displayName} ({replyingTo.class_id})
                  </div>
                  <div className="text-[11px] text-[#5C4449] truncate">
                    {replyingTo.content}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyingTo(null)}
                  aria-label="Batal balas"
                  className="h-6 w-6 rounded-lg inline-flex items-center justify-center text-[#7A6469] hover:text-[#23171A] hover:bg-[#E8DCCB]/50 shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-end gap-2">
              <textarea
                ref={composerRef}
                rows={2}
                value={messageDraft}
                maxLength={MAX_MESSAGE_LENGTH}
                disabled={sending || myMuteRemainingMs > 0}
                onChange={(e) => setMessageDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSendMessage();
                  }
                }}
                placeholder={
                  myMuteRemainingMs > 0
                    ? `Kamu sedang dalam timeout (${formatRemainingDuration(myMuteRemainingMs)})...`
                    : `Tulis pesan di ${activeRoom.label}... (Enter kirim, Shift+Enter baris baru)`
                }
                className="flex-1 resize-none rounded-xl border border-[#DFD1C0] bg-[#FBF6EE]/60 px-3 py-2 text-xs sm:text-sm text-[#23171A] placeholder:text-[#9A8085] focus:outline-none focus:border-[#7A1C2A] focus:bg-white disabled:opacity-60"
              />
              <button
                type="button"
                disabled={sending || !messageDraft.trim() || myMuteRemainingMs > 0}
                onClick={() => void handleSendMessage()}
                aria-label="Kirim pesan"
                className="h-10 px-4 rounded-xl bg-[#7A1C2A] hover:bg-[#5E1420] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sending ? 'Mengirim...' : 'Kirim'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-[10px] text-[#8A6D72]">
              <span>Chat teks saja agar ringan dan cepat di semua perangkat.</span>
              <span className="font-mono-num">
                {messageDraft.length}/{MAX_MESSAGE_LENGTH}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Creator Moderation Modal (Badges & Mute Timeout) */}
      {modTarget && (() => {
        const targetRole = rolesMap[modTarget.normalizedKey];
        const targetMutedMs = getMuteRemainingMs(targetRole, nowTick);
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Kelola Lencana dan Timeout"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#23171A]/55 backdrop-blur-sm"
            onClick={() => setModTarget(null)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] p-5 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2 border-b border-[#E8DCCB] pb-3">
                <div className="space-y-1 min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-num font-semibold text-[#7A1C2A]">
                    <Shield className="w-3.5 h-3.5 text-[#C2852A]" />
                    <span>PANEL CREATOR</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[#23171A] truncate">
                      {modTarget.cleanName}
                    </h3>
                    {targetRole?.badge_label && (
                      <RoleBadge
                        label={targetRole.badge_label}
                        tone={targetRole.badge_tone}
                      />
                    )}
                  </div>
                  {targetMutedMs > 0 && (
                    <p className="text-[11px] font-semibold text-[#9A5B13]">
                      Sedang dimute: sisa {formatRemainingDuration(targetMutedMs)}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setModTarget(null)}
                  aria-label="Tutup panel moderasi"
                  className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#8A6D72] hover:text-[#23171A]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Section 1: Lencana Oval */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#23171A]">
                  <Award className="w-3.5 h-3.5 text-[#C2852A]" />
                  <span>Pasang Lencana Oval</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {PRESET_BADGES.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      disabled={savingModeration}
                      onClick={() => {
                        setCustomBadgeDraft(preset.label);
                        setCustomBadgeTone(preset.tone);
                        void saveModerationUpdate(
                          { badge_label: preset.label, badge_tone: preset.tone },
                          `Lencana "${preset.label}" dipasang ke ${modTarget.cleanName}.`
                        );
                      }}
                      className="px-2.5 py-1.5 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] hover:border-[#7A1C2A] transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <RoleBadge label={preset.label} tone={preset.tone} />
                    </button>
                  ))}
                </div>

                <div className="rounded-xl border border-[#E8DCCB] bg-[#FBF6EE]/70 p-3 space-y-2">
                  <label htmlFor="custom-badge-input" className="block text-[11px] font-semibold text-[#4A2E33]">
                    Atau Tulis Lencana Custom
                  </label>
                  <input
                    id="custom-badge-input"
                    type="text"
                    value={customBadgeDraft}
                    maxLength={24}
                    onChange={(e) => setCustomBadgeDraft(e.target.value)}
                    placeholder="cth: Ketua MPK, Tutor Mat"
                    className="w-full rounded-lg border border-[#D8C5AF] bg-white px-3 py-1.5 text-xs text-[#23171A] focus:outline-none focus:border-[#7A1C2A]"
                  />

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-[#7A6469] mr-1">Warna:</span>
                    {BADGE_TONE_OPTIONS.map((opt) => (
                      <button
                        key={opt.tone}
                        type="button"
                        onClick={() => setCustomBadgeTone(opt.tone)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                          customBadgeTone === opt.tone
                            ? 'border-[#7A1C2A] bg-[#F9EAEC] text-[#7A1C2A]'
                            : 'border-[#E8DCCB] bg-white text-[#5C4449] hover:border-[#C2852A]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={savingModeration || !customBadgeDraft.trim()}
                      onClick={() => {
                        const cleanLabel = customBadgeDraft.trim().slice(0, 24);
                        if (!cleanLabel) return;
                        void saveModerationUpdate(
                          { badge_label: cleanLabel, badge_tone: customBadgeTone },
                          `Lencana "${cleanLabel}" dipasang ke ${modTarget.cleanName}.`
                        );
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#7A1C2A] hover:bg-[#5E1420] disabled:opacity-45 text-white text-xs font-semibold"
                    >
                      Pasang Lencana
                    </button>

                    {targetRole?.badge_label && (
                      <button
                        type="button"
                        disabled={savingModeration}
                        onClick={() => {
                          setCustomBadgeDraft('');
                          void saveModerationUpdate(
                            { badge_label: null },
                            `Lencana ${modTarget.cleanName} dilepas.`
                          );
                        }}
                        className="px-3 py-1.5 rounded-lg border border-[#E4B8BF] bg-white hover:bg-[#F9EAEC] text-[#7A1C2A] text-xs font-semibold"
                      >
                        Hapus Lencana
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Section 2: Timeout / Mute Spam */}
              <div className="space-y-2 border-t border-[#E8DCCB] pt-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#23171A]">
                  <VolumeX className="w-3.5 h-3.5 text-[#7A1C2A]" />
                  <span>Timeout / Mute Spam</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: '10 Menit', mins: 10 },
                    { label: '30 Menit', mins: 30 },
                    { label: '1 Jam', mins: 60 }
                  ].map((dur) => (
                    <button
                      key={dur.mins}
                      type="button"
                      disabled={savingModeration}
                      onClick={() => {
                        const untilIso = new Date(Date.now() + dur.mins * 60 * 1000).toISOString();
                        void saveModerationUpdate(
                          { muted_until: untilIso },
                          `${modTarget.cleanName} di-mute selama ${dur.label}.`
                        );
                      }}
                      className="py-2 px-2 rounded-xl border border-[#E4B8BF] bg-[#F9EAEC]/70 hover:bg-[#7A1C2A] hover:text-white text-xs font-semibold text-[#7A1C2A] transition-colors disabled:opacity-50"
                    >
                      {dur.label}
                    </button>
                  ))}
                </div>

                {targetMutedMs > 0 && (
                  <button
                    type="button"
                    disabled={savingModeration}
                    onClick={() =>
                      void saveModerationUpdate(
                        { muted_until: null },
                        `Mute untuk ${modTarget.cleanName} dibuka.`
                      )
                    }
                    className="w-full py-2 rounded-xl border border-[#9AD0B0] bg-[#EBF8F0] hover:bg-[#1F5E3B] hover:text-white text-xs font-semibold text-[#144D2E] transition-colors disabled:opacity-50"
                  >
                    Buka Mute Sekarang
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
