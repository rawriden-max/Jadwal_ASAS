import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Cloud,
  CloudOff,
  Copy,
  Download,
  FileJson,
  FileUp,
  FormInput,
  Link2,
  Plus,
  Send,
  Sparkles,
  Square,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { ALL_SUBJECTS } from '../data/subjects';
import { decodeProgressCode, encodeProgressCode, encodeSharedQuizUrl } from '../lib/share';
import {
  deleteCommunityItem,
  fetchCommunityItems,
  isSupabaseConfigured,
  publishCommunityItem
} from '../lib/supabase';
import {
  ALL_CLASSES,
  Chapter,
  ClassId,
  CommunityItem,
  KisiKisiItem,
  MaterialPack,
  QuizQuestion,
  SubjectSlug,
  UserProgress
} from '../types';
import { CreatorBadge, parseAuthorBadge } from './CreatorBadge';

interface ImportExportModalProps {
  open: boolean;
  defaultSubjectSlug: SubjectSlug;
  progress: UserProgress;
  onClose: () => void;
  onImportToSubject: (
    slug: SubjectSlug,
    payload: {
      chapters?: Chapter[];
      quizzes?: QuizQuestion[];
      kisiKisi?: KisiKisiItem[];
    }
  ) => void;
  onSaveMaterialPack?: (pack: MaterialPack) => void;
  onRecordOwnedCommunityId?: (id: string) => void;
  onCommunityChanged?: () => void;
  onSuccessToast?: (message: string) => void;
  onReplaceProgress: (next: UserProgress) => void;
}

const TEMPLATE_JSON = {
  title: 'Latihan Tambahan',
  kisiKisi: [
    {
      id: 'custom-k1',
      code: 'KD-01',
      topic: 'Topik Indikator',
      indicator: 'Siswa mampu menjelaskan konsep utama dengan tepat.'
    }
  ],
  chapters: [
    {
      id: 'custom-bab-1',
      code: 'BAB-01',
      title: 'Judul Ringkasan Bab',
      summary: 'Ringkasan singkat isi bab.',
      blocks: [
        {
          type: 'concept',
          title: 'Konsep Inti',
          content: 'Penjelasan materi ringkas. Mendukung rumus KaTeX seperti $E = mc^2$.'
        }
      ]
    }
  ],
  quizzes: [
    {
      id: 'custom-q1',
      type: 'mcq',
      points: 10,
      question: 'Contoh soal dengan rumus: berapakah nilai $2^4$?',
      options: ['8', '12', '16', '24', '32'],
      correctIndex: 2,
      explanation: 'Karena $2^4 = 2 \\times 2 \\times 2 \\times 2 = 16$.'
    }
  ]
};

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  open,
  defaultSubjectSlug,
  progress,
  onClose,
  onImportToSubject,
  onSaveMaterialPack,
  onRecordOwnedCommunityId,
  onCommunityChanged,
  onSuccessToast,
  onReplaceProgress
}) => {
  const [tab, setTab] = useState<'import' | 'sync' | 'community'>('import');
  const [inputMode, setInputMode] = useState<'form' | 'json'>('form');
  const [formSection, setFormSection] = useState<'kisi' | 'materi' | 'kuis'>('kisi');

  const [targetSlug, setTargetSlug] = useState<SubjectSlug>(defaultSubjectSlug);
  const [senderName, setSenderName] = useState('');
  const [targetClassId, setTargetClassId] = useState<ClassId | 'ALL'>(progress.selectedClass);
  const [roleNote, setRoleNote] = useState('');
  const [packTitle, setPackTitle] = useState('');

  const [parsingSmartFile, setParsingSmartFile] = useState(false);

  // Form Biasa states: Kisi-Kisi
  const [kisiLinesText, setKisiLinesText] = useState('');
  const [parsingKisiFile, setParsingKisiFile] = useState(false);

  // Form Biasa states: Materi
  const [draftChapters, setDraftChapters] = useState<Chapter[]>([]);
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterSummary, setChapterSummary] = useState('');
  const [chapterPointsText, setChapterPointsText] = useState('');
  const [parsingMateriFile, setParsingMateriFile] = useState(false);

  // Form Biasa states: Latihan Soal
  const [draftQuizzes, setDraftQuizzes] = useState<QuizQuestion[]>([]);
  const [qType, setQType] = useState<'mcq' | 'tf'>('mcq');
  const [qText, setQText] = useState('');
  const [qOptions, setQOptions] = useState<string[]>(['', '', '', '']);
  const [qCorrectIdx, setQCorrectIdx] = useState<number>(0);
  const [qExplanation, setQExplanation] = useState('');
  const [parsingSoalFile, setParsingSoalFile] = useState(false);

  // Mode JSON states
  const [jsonText, setJsonText] = useState('');
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [capacityAlert, setCapacityAlert] = useState<{
    reason: string;
    totalMb: string;
    maxMb: string;
    photoCount: number;
  } | null>(null);
  const [shareUrl, setShareUrl] = useState('');
  const [copiedShare, setCopiedShare] = useState(false);
  const [publishing, setPublishing] = useState(false);

  // Sync Progres states
  const [syncInput, setSyncInput] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  // Community tab states
  const [communityItems, setCommunityItems] = useState<CommunityItem[]>([]);
  const [loadingCommunity, setLoadingCommunity] = useState(false);
  const [communityError, setCommunityError] = useState('');
  const [adminPasscode, setAdminPasscode] = useState('');

  useEffect(() => {
    setTargetSlug(defaultSubjectSlug);
  }, [defaultSubjectSlug]);

  useEffect(() => {
    setTargetClassId(progress.selectedClass);
  }, [progress.selectedClass]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open && tab === 'community' && isSupabaseConfigured) {
      void loadCommunity();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, tab, targetSlug]);

  const loadCommunity = async () => {
    setLoadingCommunity(true);
    setCommunityError('');
    const res = await fetchCommunityItems(targetSlug);
    if (res.error) setCommunityError(res.error);
    setCommunityItems(res.items);
    setLoadingCommunity(false);
  };

  const parsedFormKisi = useMemo<KisiKisiItem[]>(() => {
    const stamp = Date.now();
    return kisiLinesText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const pipeIdx = line.indexOf('|');
        const topic =
          pipeIdx > 0 ? line.slice(0, pipeIdx).trim() : `Indikator ${idx + 1}`;
        const indicator =
          pipeIdx > 0 ? line.slice(pipeIdx + 1).trim() : line;
        return {
          id: `form-k-${stamp}-${idx + 1}`,
          code: `KD-${String(idx + 1).padStart(2, '0')}`,
          topic: topic || `Indikator ${idx + 1}`,
          indicator
        };
      });
  }, [kisiLinesText]);

  const buildCurrentDraftChapter = (): Chapter | null => {
    const title = chapterTitle.trim();
    const points = chapterPointsText
      .split(/\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (!title && points.length === 0) return null;
    const idx = draftChapters.length + 1;
    return {
      id: `form-bab-${Date.now()}-${idx}`,
      code: `BAB-${String(idx).padStart(2, '0')}`,
      title: title || `Ringkasan Bab ${idx}`,
      summary: chapterSummary.trim() || 'Ringkasan materi kontribusi siswa.',
      blocks: [
        {
          type: 'concept',
          title: title || `Poin Penting Bab ${idx}`,
          content: points[0] || chapterSummary.trim() || 'Poin materi:',
          points: points.length > 0 ? points : undefined
        }
      ]
    };
  };

  const buildCurrentDraftQuiz = (): QuizQuestion | null => {
    const question = qText.trim();
    if (!question) return null;
    const cleanOpts =
      qType === 'tf'
        ? ['Benar', 'Salah']
        : qOptions.map((o) => o.trim()).filter(Boolean);
    if (cleanOpts.length < 2) return null;
    const safeIdx = Math.min(Math.max(0, qCorrectIdx), cleanOpts.length - 1);
    return {
      id: `form-q-${Date.now()}-${draftQuizzes.length + 1}`,
      type: qType,
      points: 10,
      question,
      options: cleanOpts,
      correctIndex: safeIdx,
      explanation: qExplanation.trim() || 'Lihat kembali catatan materi pada bab terkait.'
    };
  };

  if (!open) return null;

  const targetSubjectName =
    ALL_SUBJECTS.find((s) => s.slug === targetSlug)?.name || targetSlug;

  const handleSmartFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    setParsingSmartFile(true);
    setStatusMsg(null);
    try {
      const { isImageFile, parsePhotoFiles, parseSmartUploadFile } = await import(
        '../lib/kisiFileParser'
      );

      if (files.length > 1 || isImageFile(files[0])) {
        const imageFiles = files.filter((f) => isImageFile(f));
        if (imageFiles.length === 0) {
          throw new Error('Jika memilih banyak file sekaligus, gunakan file foto/gambar (.jpg/.png/.webp).');
        }
        const photoRes = await parsePhotoFiles(imageFiles);
        if (!photoRes.ok) {
          setCapacityAlert({
            reason: photoRes.reason,
            totalMb: photoRes.totalMb,
            maxMb: photoRes.maxMb,
            photoCount: photoRes.photoCount
          });
          return;
        }
        setDraftChapters((prev) => [...prev, photoRes.chapter]);
        if (!packTitle.trim()) setPackTitle(photoRes.chapter.title);
        setFormSection('materi');
        setStatusMsg({
          type: 'ok',
          text: `${photoRes.photoCount} foto asli (${photoRes.totalMb} MB) ditambahkan ke tab Materi tanpa diubah ke teks. Tinggal klik "Kirim ke Semua (Online)" atau "Simpan ke Perangkat"!`
        });
        return;
      }

      const res = await parseSmartUploadFile(files[0]);

      if (res.kisiLines.length > 0) {
        const joined = res.kisiLines.join('\n');
        setKisiLinesText((prev) => (prev.trim() ? `${prev.trim()}\n${joined}` : joined));
      }
      if (res.chapters.length > 0) {
        setDraftChapters((prev) => [...prev, ...res.chapters]);
      }
      if (res.questions.length > 0) {
        setDraftQuizzes((prev) => [...prev, ...res.questions]);
      }
      if (!packTitle.trim()) {
        setPackTitle(res.title);
      }

      if (res.isImageBasedPdf || (res.chapters.length > 0 && res.kisiLines.length <= 1)) {
        setFormSection('materi');
      } else if (res.questions.length > 0 && res.kisiLines.length === 0) {
        setFormSection('kuis');
      } else {
        setFormSection('kisi');
      }

      setStatusMsg({
        type: 'ok',
        text: `${res.summaryNote} Tinggal klik "Kirim ke Semua (Online)" atau "Simpan ke Perangkat"!`
      });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal membaca file secara otomatis.'
      });
    } finally {
      setParsingSmartFile(false);
    }
  };

  const handleAddChapterDraft = () => {
    const ch = buildCurrentDraftChapter();
    if (!ch) {
      setStatusMsg({
        type: 'err',
        text: 'Isi Judul Bab atau minimal 1 baris poin materi terlebih dahulu.'
      });
      return;
    }
    setDraftChapters((prev) => [...prev, ch]);
    setChapterTitle('');
    setChapterSummary('');
    setChapterPointsText('');
    setStatusMsg({ type: 'ok', text: `Bab "${ch.title}" ditambahkan ke daftar paket.` });
  };

  const handleAddQuizDraft = () => {
    const q = buildCurrentDraftQuiz();
    if (!q) {
      setStatusMsg({
        type: 'err',
        text: 'Isi pertanyaan dan minimal 2 opsi jawaban terlebih dahulu.'
      });
      return;
    }
    setDraftQuizzes((prev) => [...prev, q]);
    setQText('');
    setQOptions(['', '', '', '']);
    setQCorrectIdx(0);
    setQExplanation('');
    setStatusMsg({ type: 'ok', text: 'Soal ditambahkan ke daftar paket.' });
  };

  const collectPayload = () => {
    const resolvedAuthor = senderName.trim() || 'Siswa';
    const resolvedClass = targetClassId;
    const resolvedNote = roleNote.trim();

    if (inputMode === 'json') {
      const parsed = JSON.parse(jsonText) as {
        title?: string;
        chapters?: Chapter[];
        quizzes?: QuizQuestion[];
        kisiKisi?: KisiKisiItem[];
      };
      const kisiKisi = Array.isArray(parsed.kisiKisi) ? parsed.kisiKisi : [];
      const chapters = Array.isArray(parsed.chapters) ? parsed.chapters : [];
      const quizzes = Array.isArray(parsed.quizzes) ? parsed.quizzes : [];
      if (kisiKisi.length === 0 && chapters.length === 0 && quizzes.length === 0) {
        throw new Error('JSON wajib memuat minimal salah satu array: kisiKisi, chapters, atau quizzes.');
      }
      return {
        title: packTitle.trim() || parsed.title || `Paket ${targetSubjectName}`,
        authorName: resolvedAuthor,
        classId: resolvedClass,
        roleNote: resolvedNote,
        kisiKisi,
        chapters,
        quizzes
      };
    }

    const pendingCh = buildCurrentDraftChapter();
    const pendingQ = buildCurrentDraftQuiz();
    const allChapters = pendingCh ? [...draftChapters, pendingCh] : [...draftChapters];
    const allQuizzes = pendingQ ? [...draftQuizzes, pendingQ] : [...draftQuizzes];
    const allKisi = parsedFormKisi;

    if (allKisi.length === 0 && allChapters.length === 0 && allQuizzes.length === 0) {
      throw new Error(
        'Upload file di atas atau isi minimal salah satu: Kisi-Kisi, Materi Bab, atau Latihan Soal.'
      );
    }

    const autoTitle =
      packTitle.trim() ||
      `Catatan ${targetSubjectName}${resolvedClass === 'ALL' ? '' : ` (${resolvedClass})`}`;

    return {
      title: autoTitle,
      authorName: resolvedAuthor,
      classId: resolvedClass,
      roleNote: resolvedNote,
      kisiKisi: allKisi,
      chapters: allChapters,
      quizzes: allQuizzes
    };
  };

  const resetFormDrafts = () => {
    setKisiLinesText('');
    setDraftChapters([]);
    setChapterTitle('');
    setChapterSummary('');
    setChapterPointsText('');
    setDraftQuizzes([]);
    setQText('');
    setQOptions(['', '', '', '']);
    setQCorrectIdx(0);
    setQExplanation('');
  };

  const handleSaveToDevice = () => {
    try {
      const data = collectPayload();
      if (onSaveMaterialPack) {
        const pack: MaterialPack = {
          id: `local-${Date.now()}`,
          origin: 'local',
          subjectSlug: targetSlug,
          title: data.title,
          authorName: data.authorName,
          classId: data.classId,
          roleNote: data.roleNote || undefined,
          createdAt: new Date().toISOString(),
          kisiKisi: data.kisiKisi,
          chapters: data.chapters,
          quizzes: data.quizzes
        };
        onSaveMaterialPack(pack);
      } else {
        onImportToSubject(targetSlug, {
          kisiKisi: data.kisiKisi,
          chapters: data.chapters,
          quizzes: data.quizzes
        });
      }
      if (inputMode === 'form') resetFormDrafts();
      const okMsg = `Berhasil disimpan ke ${targetSubjectName} (${data.kisiKisi.length} kisi, ${data.chapters.length} bab, ${data.quizzes.length} soal).`;
      onSuccessToast?.(okMsg);
      onClose();
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Data belum valid.'
      });
    }
  };

  const handleGenerateShareLink = () => {
    try {
      const data = collectPayload();
      const url = encodeSharedQuizUrl({
        v: 1,
        title: data.title,
        subjectSlug: targetSlug,
        author: data.authorName,
        classId: data.classId,
        roleNote: data.roleNote || undefined,
        quizzes: data.quizzes,
        chapters: data.chapters,
        kisiKisi: data.kisiKisi
      });
      setShareUrl(url);
      setStatusMsg({
        type: 'ok',
        text: 'Share Link berhasil dibuat! Salin link di bawah dan kirim ke grup WA kelas.'
      });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Lengkapi isi paket sebelum membuat Share Link.'
      });
    }
  };

  const handlePublishToCommunity = async () => {
    if (!isSupabaseConfigured) {
      setStatusMsg({
        type: 'err',
        text: 'Database Komunitas (Supabase) belum diatur di environment. Gunakan tombol "Buat Share Link (WA)" untuk berbagi langsung.'
      });
      return;
    }
    try {
      const data = collectPayload();
      setPublishing(true);
      const itemType: 'quiz' | 'chapter' | 'kisi' =
        data.quizzes.length > 0 ? 'quiz' : data.chapters.length > 0 ? 'chapter' : 'kisi';
      const res = await publishCommunityItem({
        subject_slug: targetSlug,
        type: itemType,
        title: data.title,
        author_name: data.authorName,
        payload_json: {
          classId: data.classId,
          roleNote: data.roleNote || undefined,
          quizzes: data.quizzes,
          chapters: data.chapters,
          kisiKisi: data.kisiKisi
        }
      });
      setPublishing(false);
      if (res.error) {
        setStatusMsg({ type: 'err', text: res.error });
        return;
      }
      if (res.item?.id) {
        onRecordOwnedCommunityId?.(res.item.id);
      }
      if (inputMode === 'form') resetFormDrafts();
      onCommunityChanged?.();
      onSuccessToast?.(`Berhasil dikirim ke semua siswa (${targetSubjectName})!`);
      onClose();
    } catch (err) {
      setPublishing(false);
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mempublikasikan data.'
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setJsonText(String(reader.result || ''));
      setStatusMsg(null);
    };
    reader.readAsText(file);
  };

  const handleKisiFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setParsingKisiFile(true);
    setStatusMsg(null);
    try {
      const { parseKisiFile } = await import('../lib/kisiFileParser');
      const res = await parseKisiFile(file);
      if (res.lines.length === 0) {
        setStatusMsg({
          type: 'err',
          text: `Tidak ditemukan daftar indikator pada file "${file.name}".`
        });
      } else {
        const joined = res.lines.join('\n');
        setKisiLinesText((prev) => (prev.trim() ? `${prev.trim()}\n${joined}` : joined));
        if (!packTitle.trim()) setPackTitle(file.name.replace(/\.[^.]+$/, ''));
        setStatusMsg({
          type: 'ok',
          text: `Berhasil mengekstrak ${res.detectedCount} indikator kisi-kisi dari ${res.sourceFormat}.`
        });
      }
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal membaca file kisi-kisi.'
      });
    } finally {
      setParsingKisiFile(false);
    }
  };

  const handleMateriFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    setParsingMateriFile(true);
    setStatusMsg(null);
    try {
      const { isImageFile, parseMateriFile, parsePhotoFiles, parseSmartUploadFile } = await import(
        '../lib/kisiFileParser'
      );

      if (files.length > 1 || isImageFile(files[0])) {
        const imageFiles = files.filter((f) => isImageFile(f));
        if (imageFiles.length === 0) {
          throw new Error('Pilih foto/gambar (.jpg/.png/.webp) untuk upload banyak sekaligus.');
        }
        const photoRes = await parsePhotoFiles(imageFiles);
        if (!photoRes.ok) {
          setCapacityAlert({
            reason: photoRes.reason,
            totalMb: photoRes.totalMb,
            maxMb: photoRes.maxMb,
            photoCount: photoRes.photoCount
          });
          return;
        }
        setDraftChapters((prev) => [...prev, photoRes.chapter]);
        if (!packTitle.trim()) setPackTitle(photoRes.chapter.title);
        setStatusMsg({
          type: 'ok',
          text: `${photoRes.photoCount} foto asli (${photoRes.totalMb} MB) berhasil ditambahkan sebagai galeri materi.`
        });
        return;
      }

      const file = files[0];
      if (file.name.toLowerCase().endsWith('.pdf')) {
        const smart = await parseSmartUploadFile(file);
        if (smart.isImageBasedPdf && smart.chapters.length > 0) {
          setDraftChapters((prev) => [...prev, ...smart.chapters]);
          if (!packTitle.trim()) setPackTitle(smart.title);
          setStatusMsg({ type: 'ok', text: smart.summaryNote });
          return;
        }
      }
      const res = await parseMateriFile(file);
      if (res.points.length === 0) {
        setStatusMsg({ type: 'err', text: `Tidak ditemukan poin materi pada "${file.name}".` });
      } else {
        if (!chapterTitle.trim()) setChapterTitle(res.title);
        if (!chapterSummary.trim()) setChapterSummary(res.summary);
        const joined = res.points.join('\n');
        setChapterPointsText((prev) => (prev.trim() ? `${prev.trim()}\n${joined}` : joined));
        if (!packTitle.trim()) setPackTitle(res.title);
        setStatusMsg({
          type: 'ok',
          text: `Berhasil membaca ${res.points.length} poin materi dari ${res.sourceFormat}.`
        });
      }
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal membaca file materi.'
      });
    } finally {
      setParsingMateriFile(false);
    }
  };

  const handleSoalFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setParsingSoalFile(true);
    setStatusMsg(null);
    try {
      const { parseSoalFile } = await import('../lib/kisiFileParser');
      const res = await parseSoalFile(file);
      if (res.questions.length === 0) {
        setStatusMsg({
          type: 'err',
          text: `Belum ada soal yang terdeteksi dari "${file.name}". Pastikan format memakai A./B./C./D. + Kunci: A (atau tabel CSV).`
        });
      } else {
        setDraftQuizzes((prev) => [...prev, ...res.questions]);
        if (!packTitle.trim()) setPackTitle(file.name.replace(/\.[^.]+$/, ''));
        setStatusMsg({
          type: 'ok',
          text: `Berhasil mengekstrak ${res.questions.length} soal dari ${res.sourceFormat}.`
        });
      }
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal membaca file soal.'
      });
    } finally {
      setParsingSoalFile(false);
    }
  };

  const handleCopyTemplate = async () => {
    const str = JSON.stringify(TEMPLATE_JSON, null, 2);
    setJsonText(str);
    try {
      await navigator.clipboard.writeText(str);
      setCopiedTemplate(true);
      setTimeout(() => setCopiedTemplate(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleCopyProgressCode = async () => {
    const code = encodeProgressCode(progress);
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setSyncInput(code);
    }
  };

  const handleDownloadProgressJson = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `asas-hub-progres-${progress.selectedClass}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleRestoreProgress = () => {
    const decoded = decodeProgressCode(syncInput);
    if (!decoded) {
      setStatusMsg({ type: 'err', text: 'Kode progres atau JSON tidak valid.' });
      return;
    }
    onReplaceProgress(decoded);
    setStatusMsg({ type: 'ok', text: 'Progres belajar berhasil dipulihkan ke perangkat ini.' });
  };

  const handleDeleteCommunity = async (id: string) => {
    const res = await deleteCommunityItem(id, adminPasscode);
    if (!res.ok) {
      setStatusMsg({ type: 'err', text: res.error || 'Gagal menghapus item.' });
      return;
    }
    setStatusMsg({ type: 'ok', text: 'Item komunitas dihapus.' });
    onCommunityChanged?.();
    void loadCommunity();
  };

  const draftChapterCount =
    draftChapters.length + (chapterTitle.trim() || chapterPointsText.trim() ? 1 : 0);
  const draftQuizCount = draftQuizzes.length + (qText.trim() ? 1 : 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bagikan, Impor Kisi-Kisi & Sinkronisasi Progres"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#23171A]/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#E8DCCB]/80 flex items-center justify-between bg-[#FBF6EE]">
          <div className="flex items-center gap-2">
            <FormInput className="w-4 h-4 text-[#7A1C2A]" />
            <h3 className="font-display text-base font-bold text-[#23171A]">
              Bagikan Kisi-Kisi, Impor & Progres
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="min-h-[36px] min-w-[36px] rounded-lg inline-flex items-center justify-center text-[#8A6D72] hover:text-[#23171A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top 3 Modal Tabs */}
        <div className="px-4 sm:px-5 pt-3 grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'import', label: 'Bagikan & Impor' },
              { id: 'community', label: 'Bank Komunitas' },
              { id: 'sync', label: 'Progres (HP/PC)' }
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setStatusMsg(null);
              }}
              className={`min-h-[40px] rounded-xl text-xs font-semibold border transition-colors ${tab === t.id
                  ? 'border-[#C97B86] bg-[#F9EAEC] text-[#7A1C2A]'
                  : 'border-[#E8DCCB] text-[#6A5257] hover:text-[#23171A]'
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {statusMsg && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${statusMsg.type === 'ok'
                  ? 'border-[#C1DFCB] bg-[#EBF4EE] text-[#1F5E3B]'
                  : 'border-[#E4B8BF] bg-[#F9EAEC] text-[#7A1C2A]'
                }`}
            >
              {statusMsg.text}
            </div>
          )}

          {tab === 'import' && (
            <div className="space-y-4">
              {/* Segmented Toggle: Form Biasa vs Mode JSON */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex p-1 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE]">
                  <button
                    type="button"
                    onClick={() => {
                      setInputMode('form');
                      setStatusMsg(null);
                    }}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${inputMode === 'form'
                        ? 'bg-[#4A0E1A] text-[#FFFDF9]'
                        : 'text-[#6A5257] hover:text-[#23171A]'
                      }`}
                  >
                    <FormInput className="w-3.5 h-3.5" />
                    <span>Form Biasa (Mudah)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInputMode('json');
                      setStatusMsg(null);
                    }}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${inputMode === 'json'
                        ? 'bg-[#4A0E1A] text-[#FFFDF9]'
                        : 'text-[#6A5257] hover:text-[#23171A]'
                      }`}
                  >
                    <FileJson className="w-3.5 h-3.5" />
                    <span>Mode JSON (Lanjutan)</span>
                  </button>
                </div>

                <span className="text-[11px] text-[#7A6469]">
                  {isSupabaseConfigured
                    ? 'Komunitas Online aktif'
                    : 'Share Link WA aktif tanpa login'}
                </span>
              </div>

              {/* Identitas Pengirim, Kelas & Mapel */}
              <div className="rounded-2xl border border-[#E8DCCB] bg-[#FBF6EE] p-3.5 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="import-subject-select"
                      className="block text-[11px] font-semibold text-[#5C4449] mb-1"
                    >
                      Mata Pelajaran
                    </label>
                    <select
                      id="import-subject-select"
                      value={targetSlug}
                      onChange={(e) => setTargetSlug(e.target.value as SubjectSlug)}
                      className="w-full min-h-[40px] rounded-xl border border-[#E8DCCB] bg-[#FFFDF9] px-3 text-xs font-medium text-[#23171A]"
                    >
                      {ALL_SUBJECTS.map((s) => (
                        <option key={s.slug} value={s.slug}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="import-class-select"
                      className="block text-[11px] font-semibold text-[#5C4449] mb-1"
                    >
                      Cocok Untuk Kelas
                    </label>
                    <select
                      id="import-class-select"
                      value={targetClassId}
                      onChange={(e) => setTargetClassId(e.target.value as ClassId | 'ALL')}
                      className="w-full min-h-[40px] rounded-xl border border-[#E8DCCB] bg-[#FFFDF9] px-3 text-xs font-medium text-[#23171A]"
                    >
                      {ALL_CLASSES.map((cls) => (
                        <option key={cls} value={cls}>
                          Kelas {cls}
                        </option>
                      ))}
                      <option value="ALL">Semua Kelas (Umum)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label
                      htmlFor="import-author-name"
                      className="block text-[11px] font-semibold text-[#5C4449] mb-1"
                    >
                      Nama Pengirim
                    </label>
                    <input
                      id="import-author-name"
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="cth: Joko"
                      className="w-full min-h-[38px] rounded-xl border border-[#E8DCCB] bg-[#FFFDF9] px-3 text-xs text-[#23171A]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="import-role-note"
                      className="block text-[11px] font-semibold text-[#5C4449] mb-1"
                    >
                      Peran / Guru (opsional)
                    </label>
                    <input
                      id="import-role-note"
                      type="text"
                      value={roleNote}
                      onChange={(e) => setRoleNote(e.target.value)}
                      placeholder="cth: PJ Akidah XI-B"
                      className="w-full min-h-[38px] rounded-xl border border-[#E8DCCB] bg-[#FFFDF9] px-3 text-xs text-[#23171A]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="import-pack-title"
                      className="block text-[11px] font-semibold text-[#5C4449] mb-1"
                    >
                      Judul Paket (opsional)
                    </label>
                    <input
                      id="import-pack-title"
                      type="text"
                      value={packTitle}
                      onChange={(e) => setPackTitle(e.target.value)}
                      placeholder="cth: Kisi Resmi Bu Ani"
                      className="w-full min-h-[38px] rounded-xl border border-[#E8DCCB] bg-[#FFFDF9] px-3 text-xs text-[#23171A]"
                    />
                  </div>
                </div>
              </div>

              {inputMode === 'form' ? (
                <div className="space-y-3">
                  {/* 1-Click Upload Pintar Dropzone */}
                  <label className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl border-2 border-dashed border-[#C2852A]/60 bg-gradient-to-r from-[#FDF3E3] to-[#F9EAEC]/70 hover:border-[#7A1C2A] px-4 py-3 cursor-pointer transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#4A0E1A] text-[#F5D08A] flex items-center justify-center shrink-0">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#23171A]">
                          {parsingSmartFile
                            ? 'Menganalisis & memisahkan isi file...'
                            : 'Upload Pintar (Sat-Set · 1 File Langsung Terpisah)'}
                        </div>
                        <div className="text-[11px] text-[#5C4449]">
                          Bisa pilih 1 PDF / Word / CSV, atau langsung pilih banyak Foto sekaligus (5+ foto tetap tampil foto asli)
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 self-start sm:self-center px-3.5 py-1.5 rounded-xl bg-[#7A1C2A] text-[#FFFDF9] text-xs font-semibold">
                      {parsingSmartFile ? 'Memproses...' : 'Upload File'}
                    </span>
                    <input
                      id="smart-file-upload"
                      type="file"
                      multiple
                      accept=".pdf,.docx,.txt,.md,.csv,.tsv,.png,.jpg,.jpeg,.webp"
                      disabled={parsingSmartFile}
                      onChange={(e) => void handleSmartFileUpload(e)}
                      className="sr-only"
                    />
                  </label>

                  {/* 3 Sub-sections inside Form Biasa */}
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE]">
                    <button
                      type="button"
                      onClick={() => setFormSection('kisi')}
                      className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${formSection === 'kisi'
                          ? 'bg-[#FFFDF9] text-[#7A1C2A] shadow-sm border border-[#E8DCCB]/70'
                          : 'text-[#6A5257]'
                        }`}
                    >
                      Kisi-Kisi ({parsedFormKisi.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormSection('materi')}
                      className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${formSection === 'materi'
                          ? 'bg-[#FFFDF9] text-[#7A1C2A] shadow-sm border border-[#E8DCCB]/70'
                          : 'text-[#6A5257]'
                        }`}
                    >
                      Materi ({draftChapterCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormSection('kuis')}
                      className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${formSection === 'kuis'
                          ? 'bg-[#FFFDF9] text-[#7A1C2A] shadow-sm border border-[#E8DCCB]/70'
                          : 'text-[#6A5257]'
                        }`}
                    >
                      Latihan Soal ({draftQuizCount})
                    </button>
                  </div>

                  {/* Form Subtab 1: Kisi-Kisi */}
                  {formSection === 'kisi' && (
                    <div className="space-y-2.5">
                      <label className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-dashed border-[#D6C4AF] bg-[#FBF6EE] hover:border-[#7A1C2A] px-3.5 py-2 cursor-pointer transition-colors">
                        <div className="flex items-center gap-2.5">
                          <FileUp className="w-4 h-4 text-[#7A1C2A] shrink-0" />
                          <span className="text-xs font-medium text-[#4A2E33]">
                            {parsingKisiFile
                              ? 'Membaca file kisi-kisi...'
                              : 'Upload khusus Kisi-Kisi (PDF, Word .docx, .txt, .csv)'}
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-[#7A1C2A] underline">
                          Pilih File
                        </span>
                        <input
                          id="kisi-file-upload"
                          type="file"
                          accept=".pdf,.docx,.txt,.md,.csv,.tsv,.png,.jpg,.jpeg,.webp"
                          disabled={parsingKisiFile}
                          onChange={(e) => void handleKisiFileUpload(e)}
                          className="sr-only"
                        />
                      </label>

                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="form-kisi-textarea"
                          className="text-xs font-semibold text-[#4A2E33]"
                        >
                          Daftar Kisi-Kisi (1 baris = 1 checklist)
                        </label>
                        <span className="font-mono-num text-[11px] font-semibold text-[#7A1C2A]">
                          {parsedFormKisi.length} indikator
                        </span>
                      </div>
                      <textarea
                        id="form-kisi-textarea"
                        rows={4}
                        value={kisiLinesText}
                        onChange={(e) => setKisiLinesText(e.target.value)}
                        placeholder={
                          'Tempel atau upload di atas:\nSel | Membedakan organel sel tumbuhan dan hewan\nTranspor Membran | Menjelaskan mekanisme difusi dan osmosis'
                        }
                        className="w-full rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] p-3 text-xs text-[#23171A] placeholder:text-[#9A8287] focus:border-[#7A1C2A]"
                      />

                      {parsedFormKisi.length > 0 && (
                        <div className="rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] p-3 space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-[#4A2E33]">
                            <span>Pratinjau Tatanan Checklist Website</span>
                            <span className="font-mono-num text-[#7A1C2A]">
                              {parsedFormKisi.length} item siap diceklis
                            </span>
                          </div>
                          <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                            {parsedFormKisi.map((item) => (
                              <div
                                key={item.id}
                                className="rounded-lg border border-[#E8DCCB] bg-[#FFFDF9] px-2.5 py-2 flex items-start gap-2"
                              >
                                <Square className="w-3.5 h-3.5 text-[#9A8287] shrink-0 mt-0.5" />
                                <div className="min-w-0 flex-1 text-[11px] leading-snug">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-mono-num font-bold text-[#7A1C2A]">
                                      {item.code}
                                    </span>
                                    <span className="font-semibold text-[#23171A]">
                                      {item.topic}
                                    </span>
                                  </div>
                                  <div className="font-novel text-[#5C4449] line-clamp-2">
                                    {item.indicator}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Form Subtab 2: Materi */}
                  {formSection === 'materi' && (
                    <div className="space-y-3">
                      <label className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-dashed border-[#D6C4AF] bg-[#FBF6EE] hover:border-[#7A1C2A] px-3.5 py-2 cursor-pointer transition-colors">
                        <div className="flex items-center gap-2.5">
                          <FileUp className="w-4 h-4 text-[#7A1C2A] shrink-0" />
                          <span className="text-xs font-medium text-[#4A2E33]">
                            {parsingMateriFile
                              ? 'Membaca file materi...'
                              : 'Upload File Materi / PDF Slide (PDF, Word .docx, .txt)'}
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-[#7A1C2A] underline">
                          Pilih File
                        </span>
                        <input
                          id="materi-file-upload"
                          type="file"
                          multiple
                          accept=".pdf,.docx,.txt,.md,.csv,.tsv,.png,.jpg,.jpeg,.webp"
                          disabled={parsingMateriFile}
                          onChange={(e) => void handleMateriFileUpload(e)}
                          className="sr-only"
                        />
                      </label>

                      {draftChapters.length > 0 && (
                        <div className="space-y-1.5">
                          {draftChapters.map((ch, idx) => {
                            const slideCount = ch.blocks.reduce(
                              (acc, b) => acc + (b.images?.length || 0),
                              0
                            );
                            return (
                              <div
                                key={ch.id}
                                className="flex items-center justify-between gap-2 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] px-3 py-2 text-xs"
                              >
                                <span className="font-medium text-[#23171A] truncate">
                                  {ch.code}: {ch.title}
                                  {slideCount > 0 ? ` (${slideCount} slide gambar)` : ''}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDraftChapters((prev) => prev.filter((_, i) => i !== idx))
                                  }
                                  className="text-[#7A1C2A] hover:text-rose-700"
                                  aria-label="Hapus bab"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={chapterTitle}
                          onChange={(e) => setChapterTitle(e.target.value)}
                          placeholder="Judul Bab (cth: Struktur Sel)"
                          className="min-h-[38px] rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] px-3 text-xs text-[#23171A]"
                        />
                        <input
                          type="text"
                          value={chapterSummary}
                          onChange={(e) => setChapterSummary(e.target.value)}
                          placeholder="Ringkasan singkat (opsional)"
                          className="min-h-[38px] rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] px-3 text-xs text-[#23171A]"
                        />
                      </div>

                      <textarea
                        rows={4}
                        value={chapterPointsText}
                        onChange={(e) => setChapterPointsText(e.target.value)}
                        placeholder="Ketik poin-poin rangkuman materi (1 baris = 1 poin)..."
                        className="w-full rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] p-3 text-xs text-[#23171A]"
                      />

                      <button
                        type="button"
                        onClick={handleAddChapterDraft}
                        className="min-h-[36px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FFFDF9] hover:border-[#7A1C2A] text-xs font-semibold text-[#7A1C2A] inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah ke Daftar Bab</span>
                      </button>
                    </div>
                  )}

                  {/* Form Subtab 3: Latihan Soal */}
                  {formSection === 'kuis' && (
                    <div className="space-y-3">
                      <label className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-dashed border-[#D6C4AF] bg-[#FBF6EE] hover:border-[#7A1C2A] px-3.5 py-2 cursor-pointer transition-colors">
                        <div className="flex items-center gap-2.5">
                          <FileUp className="w-4 h-4 text-[#7A1C2A] shrink-0" />
                          <span className="text-xs font-medium text-[#4A2E33]">
                            {parsingSoalFile
                              ? 'Mengekstrak soal dari file...'
                              : 'Upload File Latihan Soal (PDF, Word .docx, .txt, .csv)'}
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-[#7A1C2A] underline">
                          Pilih File
                        </span>
                        <input
                          id="soal-file-upload"
                          type="file"
                          accept=".pdf,.docx,.txt,.md,.csv,.tsv,.png,.jpg,.jpeg,.webp"
                          disabled={parsingSoalFile}
                          onChange={(e) => void handleSoalFileUpload(e)}
                          className="sr-only"
                        />
                      </label>

                      {draftQuizzes.length > 0 && (
                        <div className="space-y-1.5 max-h-28 overflow-y-auto">
                          {draftQuizzes.map((q, idx) => (
                            <div
                              key={q.id}
                              className="flex items-center justify-between gap-2 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] px-3 py-2 text-xs"
                            >
                              <span className="text-[#23171A] truncate">
                                #{idx + 1}: {q.question}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraftQuizzes((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="text-[#7A1C2A] hover:text-rose-700 shrink-0"
                                aria-label="Hapus soal"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setQType('mcq');
                            setQCorrectIdx(0);
                          }}
                          className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold border ${qType === 'mcq'
                              ? 'border-[#C97B86] bg-[#F9EAEC] text-[#7A1C2A]'
                              : 'border-[#E8DCCB] text-[#6A5257]'
                            }`}
                        >
                          Pilihan Ganda
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setQType('tf');
                            setQCorrectIdx(0);
                          }}
                          className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold border ${qType === 'tf'
                              ? 'border-[#C97B86] bg-[#F9EAEC] text-[#7A1C2A]'
                              : 'border-[#E8DCCB] text-[#6A5257]'
                            }`}
                        >
                          Benar / Salah
                        </button>
                      </div>

                      <textarea
                        rows={2}
                        value={qText}
                        onChange={(e) => setQText(e.target.value)}
                        placeholder="Tulis pertanyaan soal di sini..."
                        className="w-full rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] p-2.5 text-xs text-[#23171A]"
                      />

                      {qType === 'mcq' ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {qOptions.map((opt, idx) => (
                            <input
                              key={idx}
                              type="text"
                              value={opt}
                              onChange={(e) =>
                                setQOptions((prev) =>
                                  prev.map((v, i) => (i === idx ? e.target.value : v))
                                )
                              }
                              placeholder={`Opsi ${String.fromCharCode(65 + idx)}`}
                              className="min-h-[36px] rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] px-3 text-xs text-[#23171A]"
                            />
                          ))}
                        </div>
                      ) : null}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <select
                          value={qCorrectIdx}
                          onChange={(e) => setQCorrectIdx(Number(e.target.value))}
                          aria-label="Kunci Jawaban"
                          className="min-h-[36px] rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] px-3 text-xs font-medium text-[#23171A]"
                        >
                          {qType === 'tf' ? (
                            <>
                              <option value={0}>Kunci: Benar</option>
                              <option value={1}>Kunci: Salah</option>
                            </>
                          ) : (
                            qOptions.map((_, idx) => (
                              <option key={idx} value={idx}>
                                Kunci: Opsi {String.fromCharCode(65 + idx)}
                              </option>
                            ))
                          )}
                        </select>

                        <input
                          type="text"
                          value={qExplanation}
                          onChange={(e) => setQExplanation(e.target.value)}
                          placeholder="Pembahasan singkat (opsional)"
                          className="min-h-[36px] rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] px-3 text-xs text-[#23171A]"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleAddQuizDraft}
                        className="min-h-[36px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FFFDF9] hover:border-[#7A1C2A] text-xs font-semibold text-[#7A1C2A] inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah ke Daftar Soal</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Mode JSON */
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyTemplate}
                      className="flex-1 min-h-[40px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] hover:border-[#7A1C2A] text-xs font-semibold text-[#4A2E33] inline-flex items-center justify-center gap-1.5"
                    >
                      {copiedTemplate ? (
                        <Check className="w-3.5 h-3.5 text-[#1F5E3B]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#7A1C2A]" />
                      )}
                      <span>{copiedTemplate ? 'Template Disalin' : 'Lihat & Salin Template JSON'}</span>
                    </button>

                    <label className="min-h-[40px] px-3 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] hover:border-[#7A1C2A] text-xs font-semibold text-[#4A2E33] inline-flex items-center justify-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#7A1C2A]" />
                      <span>Upload .json</span>
                      <input
                        type="file"
                        accept=".json,application/json"
                        onChange={handleFileUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <textarea
                    rows={6}
                    value={jsonText}
                    onChange={(e) => setJsonText(e.target.value)}
                    placeholder='Tempel JSON materi / kisi-kisi / soal di sini...'
                    className="w-full rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] p-3 font-mono-num text-xs text-[#23171A] placeholder:text-[#9A8287] focus:border-[#7A1C2A]"
                  />
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                {isSupabaseConfigured ? (
                  <>
                    <button
                      type="button"
                      disabled={publishing}
                      onClick={() => void handlePublishToCommunity()}
                      className="min-h-[44px] px-4 rounded-xl bg-[#7A1C2A] hover:bg-[#5E1420] text-[#FFFDF9] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{publishing ? 'Mengirim...' : 'Kirim ke Semua (Online)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveToDevice}
                      className="min-h-[44px] px-4 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] hover:border-[#7A1C2A] text-xs font-semibold text-[#23171A] transition-colors"
                    >
                      Simpan Lokal Saja
                    </button>
                    <button
                      type="button"
                      onClick={handleGenerateShareLink}
                      className="min-h-[44px] px-4 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] hover:border-[#7A1C2A] text-xs font-semibold text-[#23171A] inline-flex items-center justify-center gap-1.5"
                    >
                      <Link2 className="w-4 h-4 text-[#7A1C2A]" />
                      <span>Buat Share Link (WA)</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleSaveToDevice}
                      className="min-h-[44px] px-4 rounded-xl bg-[#4A0E1A] hover:bg-[#7A1C2A] text-[#FFFDF9] text-xs font-semibold transition-colors"
                    >
                      Simpan ke Perangkat
                    </button>
                    <button
                      type="button"
                      onClick={handleGenerateShareLink}
                      className="min-h-[44px] px-4 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] hover:border-[#7A1C2A] text-xs font-semibold text-[#23171A] inline-flex items-center justify-center gap-1.5"
                    >
                      <Link2 className="w-4 h-4 text-[#7A1C2A]" />
                      <span>Buat Share Link (WA)</span>
                    </button>
                    <button
                      type="button"
                      disabled={publishing}
                      onClick={() => void handlePublishToCommunity()}
                      className="min-h-[44px] px-4 rounded-xl border border-[#E8DCCB] bg-[#FFFDF9] text-[#7A6469] hover:border-[#C2852A] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Kirim ke Komunitas</span>
                    </button>
                  </>
                )}
              </div>

              {shareUrl && (
                <div className="rounded-xl border border-[#E4B8BF] bg-[#F9EAEC]/70 p-3 space-y-2">
                  <div className="text-[11px] font-semibold text-[#7A1C2A]">
                    Link Universal Share (Kirim ke Grup WA Kelas):
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={shareUrl}
                      className="flex-1 rounded-lg border border-[#E8DCCB] bg-[#FFFDF9] px-2.5 py-1.5 font-mono-num text-[11px] text-[#4A2E33]"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(shareUrl);
                        setCopiedShare(true);
                        setTimeout(() => setCopiedShare(false), 1800);
                      }}
                      className="min-h-[36px] px-3 rounded-lg bg-[#7A1C2A] text-white text-xs font-semibold"
                    >
                      {copiedShare ? 'Tersalin' : 'Salin'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'sync' && (
            <div className="space-y-4">
              <p className="font-novel text-xs text-[#5C4449]">
                Pindahkan pilihan kelas, checklist kisi-kisi, pin fokus, bookmark, riwayat kuis, dan paket impor antara Laptop dan HP tanpa akun.
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyProgressCode}
                  className="min-h-[44px] px-4 rounded-xl bg-[#4A0E1A] hover:bg-[#7A1C2A] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-2"
                >
                  {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedCode ? 'Kode Progres Disalin!' : 'Salin Kode Progres'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadProgressJson}
                  className="min-h-[44px] px-4 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] text-xs font-semibold text-[#23171A] inline-flex items-center gap-2"
                >
                  <Download className="w-4 h-4 text-[#7A1C2A]" />
                  <span>Unduh File .JSON</span>
                </button>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#E8DCCB]/80">
                <label className="block text-xs font-semibold text-[#4A2E33]">
                  Pulihkan Progres dari Perangkat Lain
                </label>
                <textarea
                  rows={4}
                  value={syncInput}
                  onChange={(e) => setSyncInput(e.target.value)}
                  placeholder="Tempel kode pendek kompresi atau isi file JSON progres di sini..."
                  className="w-full rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] p-3 font-mono-num text-xs text-[#23171A]"
                />
                <button
                  type="button"
                  onClick={handleRestoreProgress}
                  className="min-h-[44px] px-4 rounded-xl border border-[#C97B86] bg-[#F9EAEC] text-xs font-semibold text-[#7A1C2A]"
                >
                  Impor & Terapkan Progres
                </button>
              </div>
            </div>
          )}

          {tab === 'community' && (
            <div className="space-y-4">
              {!isSupabaseConfigured ? (
                <div className="rounded-xl border border-dashed border-[#D6C4AF] p-5 text-center space-y-2">
                  <CloudOff className="w-8 h-8 mx-auto text-[#8A6D72]" />
                  <h4 className="font-display text-sm font-bold text-[#23171A]">
                    Mode Offline / Statis Aktif
                  </h4>
                  <p className="font-novel text-xs text-[#7A6469] max-w-md mx-auto">
                    Environment Supabase (<code className="font-mono-num">VITE_SUPABASE_URL</code> dan{' '}
                    <code className="font-mono-num">VITE_SUPABASE_ANON_KEY</code>) belum diisi. Jika sudah aktif, semua kiriman teman otomatis tampil langsung di halaman tiap mapel.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7A1C2A]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Cloud className="w-4 h-4" />
                      Bank Komunitas ({targetSubjectName}) · Auto-tampil di mapel
                    </span>
                    <button
                      type="button"
                      onClick={() => void loadCommunity()}
                      className="underline font-semibold"
                    >
                      Muat Ulang
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={targetSlug}
                      onChange={(e) => setTargetSlug(e.target.value as SubjectSlug)}
                      aria-label="Filter mapel komunitas"
                      className="min-h-[38px] rounded-lg border border-[#E8DCCB] bg-[#FBF6EE] px-3 text-xs font-medium text-[#23171A]"
                    >
                      {ALL_SUBJECTS.map((s) => (
                        <option key={s.slug} value={s.slug}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="password"
                      value={adminPasscode}
                      onChange={(e) => setAdminPasscode(e.target.value)}
                      placeholder="Admin Passcode (untuk tombol hapus)"
                      className="min-h-[38px] rounded-lg border border-[#E8DCCB] bg-[#FBF6EE] px-3 text-xs"
                    />
                  </div>

                  {loadingCommunity ? (
                    <div className="text-xs text-[#7A6469] py-4 text-center">
                      Memuat daftar kontribusi komunitas...
                    </div>
                  ) : communityError ? (
                    <div className="text-xs text-[#7A1C2A] py-2">{communityError}</div>
                  ) : communityItems.length === 0 ? (
                    <div className="text-xs text-[#7A6469] py-4 text-center">
                      Belum ada kontribusi komunitas untuk mapel ini.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {communityItems.map((item) => {
                        const cls = item.payload_json?.classId;
                        const note = item.payload_json?.roleNote;
                        const kisiLen = item.payload_json?.kisiKisi?.length || 0;
                        const chLen = item.payload_json?.chapters?.length || 0;
                        const qLen = item.payload_json?.quizzes?.length || 0;
                        const authorParsed = parseAuthorBadge(item.author_name);
                        return (
                          <div
                            key={item.id}
                            className="rounded-xl border border-[#E8DCCB] bg-[#FFFDF9] p-3 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-bold text-[#23171A] truncate">
                                  {item.title}
                                </span>
                                {authorParsed.isCreator && <CreatorBadge />}
                                {cls === progress.selectedClass && (
                                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#EBF4EE] text-[#1F5E3B]">
                                    Cocok {progress.selectedClass}
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] font-mono-num text-[#7A6469]">
                                Oleh {authorParsed.displayName}
                                {cls ? ` · ${cls === 'ALL' ? 'Semua Kelas' : cls}` : ''}
                                {note ? ` · ${note}` : ''} | {kisiLen} kisi · {chLen} bab · {qLen} soal
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  if (onSaveMaterialPack) {
                                    onSaveMaterialPack({
                                      id: `offline-${item.id}`,
                                      origin: 'local',
                                      subjectSlug: item.subject_slug,
                                      title: item.title,
                                      authorName: item.author_name,
                                      classId: cls,
                                      roleNote: note,
                                      createdAt: item.created_at,
                                      kisiKisi: item.payload_json?.kisiKisi || [],
                                      chapters: item.payload_json?.chapters || [],
                                      quizzes: item.payload_json?.quizzes || []
                                    });
                                  } else {
                                    onImportToSubject(item.subject_slug, item.payload_json);
                                  }
                                  setStatusMsg({
                                    type: 'ok',
                                    text: `"${item.title}" disimpan offline ke perangkat.`
                                  });
                                }}
                                className="min-h-[36px] px-3 rounded-lg bg-[#7A1C2A] text-white text-xs font-semibold"
                              >
                                Simpan Offline
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteCommunity(item.id)}
                                aria-label="Hapus item komunitas"
                                className="min-h-[36px] w-9 rounded-lg border border-[#E8DCCB] text-[#7A1C2A] inline-flex items-center justify-center"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Elman-Style Full-Screen Capacity Warning Modal */}
      {capacityAlert && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label="Kapasitas Upload Terlampaui"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#23171A]/75 backdrop-blur-md"
          onClick={() => setCapacityAlert(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border-2 border-[#7A1C2A] bg-[#FFFDF9] p-6 shadow-[0_20px_60px_rgba(74,14,26,0.5)] text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto w-14 h-14 rounded-2xl bg-[#F9EAEC] border border-[#E4B8BF] text-[#7A1C2A] flex items-center justify-center animate-pulse">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#7A1C2A]">
                PERINGATAN KAPASITAS FILE
              </span>
              <h4 className="font-display text-xl font-extrabold text-[#23171A]">
                Kapasitas Upload Terlampaui
              </h4>
              <p className="text-xs text-[#4A2E33] leading-relaxed">
                {capacityAlert.reason}
              </p>
            </div>

            <div className="rounded-2xl border border-[#EBD2A7] bg-[#FDF3E3] p-3.5 text-left text-xs text-[#6B400E] space-y-1.5">
              <div className="font-bold text-[#4A0E1A]">
                Solusi Cepat (Supaya Tetap Bisa Diupload):
              </div>
              <p className="leading-relaxed">
                Gabungkan foto-foto tersebut menjadi <strong>1 file PDF yang sudah dikompres</strong> (pakai iLovePDF / Smallpdf / fitur Print to PDF), lalu upload file PDF-nya di tombol Upload Pintar!
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCapacityAlert(null)}
              className="w-full min-h-[46px] rounded-xl bg-[#7A1C2A] hover:bg-[#5E1420] text-[#FFFDF9] text-sm font-bold transition-colors"
            >
              Mengerti, Ubah ke PDF Dulu
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
