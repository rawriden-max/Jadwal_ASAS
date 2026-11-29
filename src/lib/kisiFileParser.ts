import JSZip from 'jszip';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Chapter, QuizQuestion } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ParsedKisiFileResult {
  lines: string[];
  detectedCount: number;
  sourceFormat: string;
}

export interface ParsedMateriFileResult {
  title: string;
  summary: string;
  points: string[];
  sourceFormat: string;
}

export interface ParsedSoalFileResult {
  questions: QuizQuestion[];
  sourceFormat: string;
}

export interface SmartUploadResult {
  title: string;
  kisiLines: string[];
  chapters: Chapter[];
  questions: QuizQuestion[];
  sourceFormat: string;
  isImageBasedPdf: boolean;
  summaryNote: string;
}

const CLOSING_OR_NOISE_REGEX =
  /^(terima kasih(\s+banyak)?|thank you|thanks|sekian(\s+dan\s+terima\s+kasih)?|wassalamu['’]?alaikum.*|assalamu['’]?alaikum.*|selesai|penutup|daftar pustaka|referensi|slide\s*\d+|halaman\s*\d+|\d+\s*\/\s*\d+)[.!]?$/i;

const HEADER_SKIP_REGEX =
  /^(kisi[- ]?kisi|madrasah|kementerian|tahun ajaran|tahun pelajaran|semester|mata pelajaran|kelas|alokasi waktu|jumlah soal|kurikulum|bentuk soal|penyusun|guru pengampu|nip\.|jakarta,|halaman \d+|\d+\s*\/\s*\d+)$/i;

const TABLE_HEADER_CELL_REGEX =
  /^(no\.?|nomor|kd|cp|tp|kompetensi|materi( pokok)?|indikator( soal)?|level( kognitif)?|bentuk( soal)?|no\.? soal|bobot|skor|ket\.?)$/i;

const METADATA_CELL_REGEX =
  /^(\d+\.?|pg|pilihan ganda|uraian|essay|isian|benar[ /]?salah|bs|l[1-3]|c[1-6]|mudah|sedang|sukar|sulit|\d+\s*[-–]\s*\d+)$/i;

function normalizeWhitespace(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

function stripBulletPrefix(s: string): string {
  return s
    .replace(/^[\u2022\u25AA\u25CF\u2023•▪●\-*·]+\s*/, '')
    .replace(/^(?:\d+[.)]|[a-zA-Z][.)])\s+/, '')
    .trim();
}

function isClosingOrMathNoise(line: string): boolean {
  const clean = normalizeWhitespace(line);
  if (clean.length < 8) return true;
  if (CLOSING_OR_NOISE_REGEX.test(clean)) return true;
  if (HEADER_SKIP_REGEX.test(clean)) return true;
  if (/^(no\.?\s*\||mata pelajaran\s*:|kelas\s*:|semester\s*:|tahun\s*:)/i.test(clean)) {
    return true;
  }
  // Skip pure math equation / fragment lines (e.g. "x + 2x - 3 = (x + 3)(x - 1)")
  const letters = (clean.match(/[a-zA-Z]/g) || []).length;
  const words = clean.split(/\s+/).filter((w) => /[a-zA-Z]{3,}/.test(w));
  if (words.length < 2 && /[=+\-*/^()0-9]/.test(clean)) return true;
  if (letters < 6) return true;
  return false;
}

function cleanFileTitleFromName(name: string): string {
  return (
    normalizeWhitespace(
      name
        .replace(/\.[^.]+$/, '')
        .replace(/\s*\(\d+\)\s*$/, '')
        .replace(/_\d{6}_\d{6}/g, '')
        .replace(/[_-]+/g, ' ')
    ) || 'Materi Tambahan'
  );
}

function formatCellsToLine(rawCells: string[]): string | null {
  const cleanedCells = rawCells.map(normalizeWhitespace).filter(Boolean);
  if (cleanedCells.length === 0) return null;

  const headerMatches = cleanedCells.filter((c) => TABLE_HEADER_CELL_REGEX.test(c)).length;
  if (headerMatches >= 2 || (cleanedCells.length <= 2 && headerMatches === cleanedCells.length)) {
    return null;
  }

  const meaningful = cleanedCells.filter((c) => !METADATA_CELL_REGEX.test(c) && c.length >= 4);
  if (meaningful.length === 0) return null;

  if (meaningful.length === 1) {
    const single = stripBulletPrefix(meaningful[0]);
    return isClosingOrMathNoise(single) ? null : single;
  }

  const first = stripBulletPrefix(meaningful[0]);
  const rest = meaningful.slice(1).map(stripBulletPrefix);
  const longestRest = rest.reduce((a, b) => (b.length > a.length ? b : a), rest[0]);

  if (first.length > 75 && longestRest.length <= 35) {
    const res = `${longestRest} | ${first}`;
    return isClosingOrMathNoise(first) ? null : res;
  }
  if (first === longestRest) return isClosingOrMathNoise(first) ? null : first;
  const combined = `${first} | ${longestRest}`;
  return isClosingOrMathNoise(longestRest) && isClosingOrMathNoise(first) ? null : combined;
}

export function cleanRawLines(rawLines: string[], maxItems = 40): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of rawLines) {
    if (result.length >= maxItems) break;
    const trimmed = normalizeWhitespace(raw);
    if (!trimmed) continue;

    if (trimmed.includes('\t') || trimmed.includes(' | ')) {
      const cells = trimmed.split(/\t|\s+\|\s+/);
      const formatted = formatCellsToLine(cells);
      if (formatted && !seen.has(formatted.toLowerCase())) {
        seen.add(formatted.toLowerCase());
        result.push(formatted);
      }
      continue;
    }

    const stripped = stripBulletPrefix(trimmed);
    if (isClosingOrMathNoise(stripped)) continue;
    if (!seen.has(stripped.toLowerCase())) {
      seen.add(stripped.toLowerCase());
      result.push(stripped);
    }
  }

  return result;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  if (delimiter === '\t') {
    return line.split('\t').map((c) => c.trim());
  }
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

async function readDocxXml(file: File): Promise<Document> {
  const buf = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buf);
  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    throw new Error('File Word (.docx) tidak memiliki word/document.xml yang valid.');
  }
  const xmlText = await docFile.async('string');
  const parser = new DOMParser();
  return parser.parseFromString(xmlText, 'application/xml');
}

function getXmlElementText(el: Element): string {
  const textNodes = Array.from(el.getElementsByTagName('*')).filter(
    (n) => n.localName === 't'
  );
  return normalizeWhitespace(textNodes.map((n) => n.textContent || '').join(' '));
}

async function parseDocxKisi(file: File): Promise<{ lines: string[]; fromTable: boolean }> {
  const xmlDoc = await readDocxXml(file);

  const getParagraphsInElement = (el: Element): string => {
    const ps = Array.from(el.getElementsByTagName('*')).filter((n) => n.localName === 'p');
    if (ps.length === 0) return getXmlElementText(el);
    return normalizeWhitespace(ps.map(getXmlElementText).filter(Boolean).join(' '));
  };

  const rows = Array.from(xmlDoc.getElementsByTagName('*')).filter((n) => n.localName === 'tr');
  const tableLines: string[] = [];
  const seen = new Set<string>();

  for (const row of rows) {
    const cells = Array.from(row.children).filter((c) => c.localName === 'tc');
    if (cells.length === 0) continue;
    const cellTexts = cells.map(getParagraphsInElement);
    const formatted = formatCellsToLine(cellTexts);
    if (formatted && !seen.has(formatted.toLowerCase())) {
      seen.add(formatted.toLowerCase());
      tableLines.push(formatted);
    }
  }

  if (tableLines.length >= 2) {
    return { lines: tableLines.slice(0, 45), fromTable: true };
  }

  const paragraphs = Array.from(xmlDoc.getElementsByTagName('*')).filter(
    (n) => n.localName === 'p'
  );
  const rawParagraphs = paragraphs.map(getXmlElementText).filter(Boolean);
  return { lines: cleanRawLines(rawParagraphs, 35), fromTable: false };
}

interface PdfInspectionResult {
  numPages: number;
  pageLines: string[][];
  totalTextChars: number;
  avgCharsPerPage: number;
}

async function inspectPdfText(file: File, keepPipeCols: boolean): Promise<PdfInspectionResult> {
  const buf = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buf) });
  const pdf = await loadingTask.promise;

  const pageLines: string[][] = [];
  let totalTextChars = 0;

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();

    const rowsMap = new Map<number, Array<{ x: number; str: string }>>();
    for (const item of content.items) {
      if (!('str' in item) || !item.str.trim()) continue;
      totalTextChars += item.str.trim().length;
      const transform = item.transform as number[] | undefined;
      const x = transform ? transform[4] : 0;
      const y = transform ? transform[5] : 0;
      const yBucket = Math.round(y / 5) * 5;
      const arr = rowsMap.get(yBucket) || [];
      arr.push({ x, str: item.str.trim() });
      rowsMap.set(yBucket, arr);
    }

    const linesOnPage: string[] = [];
    const sortedYs = Array.from(rowsMap.keys()).sort((a, b) => b - a);
    for (const yKey of sortedYs) {
      const items = rowsMap.get(yKey)!.sort((a, b) => a.x - b.x);
      let line = '';
      let prevX = -999;
      for (const it of items) {
        if (keepPipeCols && prevX >= 0 && it.x - prevX > 45) {
          line += ` | ${it.str}`;
        } else {
          line += (line ? ' ' : '') + it.str;
        }
        prevX = it.x + it.str.length * 4;
      }
      if (line.trim()) linesOnPage.push(line.trim());
    }
    pageLines.push(linesOnPage);
  }

  return {
    numPages: pdf.numPages,
    pageLines,
    totalTextChars,
    avgCharsPerPage: pdf.numPages > 0 ? totalTextChars / pdf.numPages : 0
  };
}

export async function renderPdfPagesToImages(
  file: File,
  pageLines?: string[][],
  maxPages = 16
): Promise<string[]> {
  const buf = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buf) });
  const pdf = await loadingTask.promise;

  const images: string[] = [];
  const limit = Math.min(pdf.numPages, maxPages);

  for (let p = 1; p <= limit; p++) {
    // Skip pages whose only extracted text is "Terima Kasih" or closing slide words
    const pText = normalizeWhitespace((pageLines?.[p - 1] || []).join(' '));
    if (pText && CLOSING_OR_NOISE_REGEX.test(pText)) {
      continue;
    }

    const page = await pdf.getPage(p);
    const baseViewport = page.getViewport({ scale: 1 });
    const targetScale = Math.min(1.5, 820 / Math.max(1, baseViewport.width));
    const viewport = page.getViewport({ scale: targetScale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.65);
    images.push(dataUrl);
  }

  return images;
}

const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp)$/i;

export const MAX_PHOTO_BATCH_BYTES = 2.5 * 1024 * 1024;
export const MAX_PHOTO_COUNT = 12;

export function isImageFile(file: File): boolean {
  return IMAGE_EXT_REGEX.test(file.name) || file.type.startsWith('image/');
}

export type ParsePhotoBatchResult =
  | {
      ok: true;
      chapter: Chapter;
      photoCount: number;
      totalMb: string;
    }
  | {
      ok: false;
      capacityExceeded: true;
      photoCount: number;
      totalMb: string;
      maxMb: string;
      reason: string;
    };

export async function compressImageFileToDataUrl(
  file: File,
  maxWidth = 1080,
  quality = 0.78
): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Gagal memuat gambar "${file.name}".`));
      el.src = url;
    });
    const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
    const w = Math.max(1, Math.round(img.width * ratio));
    const h = Math.max(1, Math.round(img.height * ratio));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function parsePhotoFiles(files: File[]): Promise<ParsePhotoBatchResult> {
  const maxMb = (MAX_PHOTO_BATCH_BYTES / (1024 * 1024)).toFixed(1);
  if (files.length > MAX_PHOTO_COUNT) {
    const estMb = (
      files.reduce((sum, f) => sum + f.size, 0) /
      (1024 * 1024)
    ).toFixed(2);
    return {
      ok: false,
      capacityExceeded: true,
      photoCount: files.length,
      totalMb: estMb,
      maxMb,
      reason: `Kamu memilih ${files.length} foto (batas maksimal ${MAX_PHOTO_COUNT} foto sekali kirim).`
    };
  }

  const images: string[] = [];
  let totalBytes = 0;

  for (const file of files) {
    const dataUrl = await compressImageFileToDataUrl(file, 1080, 0.78);
    if (!dataUrl) continue;
    totalBytes += Math.round(dataUrl.length * 0.75);
    images.push(dataUrl);
  }

  const totalMb = (totalBytes / (1024 * 1024)).toFixed(2);
  if (totalBytes > MAX_PHOTO_BATCH_BYTES) {
    return {
      ok: false,
      capacityExceeded: true,
      photoCount: images.length,
      totalMb,
      maxMb,
      reason: `Total ukuran ${images.length} foto (${totalMb} MB) melebihi kapasitas maksimal (${maxMb} MB).`
    };
  }

  const stamp = Date.now();
  const baseTitle =
    files.length === 1
      ? cleanFileTitleFromName(files[0].name)
      : `Galeri Foto Materi (${images.length} Foto)`;

  return {
    ok: true,
    photoCount: images.length,
    totalMb,
    chapter: {
      id: `photo-gallery-${stamp}`,
      code: 'FOTO-01',
      title: baseTitle,
      summary: `${images.length} foto asli lampiran siswa (klik foto untuk memperbesar).`,
      blocks: [
        {
          type: 'concept',
          title: `Lampiran Foto (${images.length} Gambar)`,
          content: 'Menampilkan foto asli tanpa perubahan teks agar tulisan dan rumus tetap jernih.',
          images
        }
      ]
    }
  };
}

export async function extractRawTextLines(
  file: File
): Promise<{ rawLines: string[]; sourceFormat: string; text: string }> {
  const lowerName = file.name.toLowerCase();

  if (isImageFile(file)) {
    throw new Error('File gambar langsung disimpan sebagai foto asli (tanpa konversi teks).');
  }

  if (lowerName.endsWith('.docx')) {
    const xmlDoc = await readDocxXml(file);
    const paragraphs = Array.from(xmlDoc.getElementsByTagName('*')).filter(
      (n) => n.localName === 'p'
    );
    const rawLines = paragraphs.map(getXmlElementText).filter(Boolean);
    return { rawLines, sourceFormat: 'Word (.docx)', text: rawLines.join('\n') };
  }

  if (lowerName.endsWith('.pdf')) {
    const inspected = await inspectPdfText(file, false);
    const rawLines = inspected.pageLines.flat();
    return { rawLines, sourceFormat: 'PDF (.pdf)', text: rawLines.join('\n') };
  }

  if (lowerName.endsWith('.csv') || lowerName.endsWith('.tsv')) {
    const text = await file.text();
    const rawLines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    return { rawLines, sourceFormat: 'Tabel (.csv/.tsv)', text };
  }

  if (lowerName.endsWith('.txt') || lowerName.endsWith('.md')) {
    const text = await file.text();
    const rawLines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    return { rawLines, sourceFormat: 'Teks (.txt/.md)', text };
  }

  throw new Error('Format file belum didukung. Gunakan file PDF, Word (.docx), .txt, atau .csv.');
}

function extractConciseTopics(rawLines: string[], maxItems = 30): string[] {
  const headingCandidates: string[] = [];
  const seen = new Set<string>();

  for (const raw of rawLines) {
    const clean = normalizeWhitespace(raw);
    if (!clean || isClosingOrMathNoise(clean)) continue;
    const stripped = stripBulletPrefix(clean);
    if (isClosingOrMathNoise(stripped)) continue;

    const looksLikeHeading =
      /^(bab\s*\d+|topik|materi|indikator|kd\s*\d|sub\s*bab|\d+\.\s+[A-Z]|[A-Z]\.\s+[A-Z])/i.test(
        clean
      ) ||
      (stripped.length >= 12 &&
        stripped.length <= 90 &&
        !/[.!?]$/.test(stripped) &&
        !/[=<>]/.test(stripped));

    if (looksLikeHeading && !seen.has(stripped.toLowerCase())) {
      seen.add(stripped.toLowerCase());
      headingCandidates.push(stripped);
      if (headingCandidates.length >= maxItems) break;
    }
  }

  if (headingCandidates.length >= 2) {
    return headingCandidates;
  }

  return cleanRawLines(rawLines, maxItems);
}

export async function parseKisiFile(file: File): Promise<ParsedKisiFileResult> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.docx')) {
    const { lines } = await parseDocxKisi(file);
    return { lines, detectedCount: lines.length, sourceFormat: 'Word (.docx)' };
  }

  if (lowerName.endsWith('.pdf')) {
    const inspected = await inspectPdfText(file, true);
    if (inspected.avgCharsPerPage < 30) {
      const cleanTitle = cleanFileTitleFromName(file.name);
      return {
        lines: [`${cleanTitle} | Mempelajari materi & latihan soal pada slide ${cleanTitle}`],
        detectedCount: 1,
        sourceFormat: 'PDF Slide/Gambar (.pdf)'
      };
    }
    const flat = inspected.pageLines.flat();
    const lines = flat.length > 45 ? extractConciseTopics(flat, 30) : cleanRawLines(flat, 35);
    return { lines, detectedCount: lines.length, sourceFormat: 'PDF (.pdf)' };
  }

  if (lowerName.endsWith('.csv') || lowerName.endsWith('.tsv')) {
    const text = await file.text();
    const delimiter = lowerName.endsWith('.tsv') ? '\t' : text.includes(';') ? ';' : ',';
    const rows = text.split(/\r?\n/).filter((l) => l.trim());
    const out: string[] = [];
    const seen = new Set<string>();
    for (const r of rows) {
      const formatted = formatCellsToLine(splitCsvLine(r, delimiter));
      if (formatted && !seen.has(formatted.toLowerCase())) {
        seen.add(formatted.toLowerCase());
        out.push(formatted);
      }
    }
    return { lines: out.slice(0, 45), detectedCount: out.slice(0, 45).length, sourceFormat: 'Tabel (.csv/.tsv)' };
  }

  if (lowerName.endsWith('.txt') || lowerName.endsWith('.md')) {
    const text = await file.text();
    const raw = text.split(/\r?\n/).filter((l) => l.trim());
    const lines = raw.length > 45 ? extractConciseTopics(raw, 30) : cleanRawLines(raw, 35);
    return { lines, detectedCount: lines.length, sourceFormat: 'Teks (.txt/.md)' };
  }

  if (isImageFile(file)) {
    throw new Error('File foto sebaiknya diunggah lewat tab Materi atau Upload Pintar agar tampil sebagai gambar asli.');
  }

  throw new Error('Format file belum didukung. Gunakan file PDF, Word (.docx), .txt, atau .csv.');
}

export async function parseMateriFile(file: File): Promise<ParsedMateriFileResult> {
  const { rawLines, sourceFormat } = await extractRawTextLines(file);
  const points = rawLines
    .map((l) => normalizeWhitespace(l))
    .filter((l) => l.length >= 6 && !CLOSING_OR_NOISE_REGEX.test(l))
    .slice(0, 80);

  const cleanFileTitle = cleanFileTitleFromName(file.name);
  const summarySource = points[0] || '';
  const summary =
    summarySource.length > 160 ? `${summarySource.slice(0, 157)}...` : summarySource;

  return {
    title: cleanFileTitle,
    summary: summary || 'Ringkasan materi dari file yang diunggah.',
    points,
    sourceFormat
  };
}

function parseAnswerIndex(rawAns: string, optionsCount: number): number {
  const ans = rawAns.trim().toLowerCase();
  if (ans === 'benar' || ans === 'true' || ans === 'b') return 0;
  if (ans === 'salah' || ans === 'false' || ans === 's') return 1;
  const letterMatch = ans.match(/^([a-e])/);
  if (letterMatch) {
    const idx = letterMatch[1].charCodeAt(0) - 97;
    if (idx >= 0 && idx < optionsCount) return idx;
  }
  const num = parseInt(ans, 10);
  if (!Number.isNaN(num) && num >= 1 && num <= optionsCount) return num - 1;
  return 0;
}

function extractQuestionsFromLines(
  rawLines: string[],
  stamp: number
): { questions: QuizQuestion[]; remainingLines: string[] } {
  const questions: QuizQuestion[] = [];
  const consumedIndices = new Set<number>();

  let curQuestionLines: { idx: number; text: string }[] = [];
  let curOptionIndices: number[] = [];
  let curOptions: string[] = [];
  let curKeyRaw = '';
  let curMetaIndices: number[] = [];
  let curExplanation = '';

  const flush = () => {
    const rawQ = curQuestionLines.map((x) => x.text).join(' ');
    const qText = normalizeWhitespace(rawQ.replace(/^\d+[.)]\s+/, ''));
    if (!qText) {
      curQuestionLines = [];
      curOptionIndices = [];
      curOptions = [];
      curKeyRaw = '';
      curMetaIndices = [];
      curExplanation = '';
      return;
    }

    const isTf =
      curOptions.length === 0 && /^(benar|salah|true|false)$/i.test(curKeyRaw.trim());

    if (isTf || curOptions.length >= 2) {
      curQuestionLines.forEach((x) => consumedIndices.add(x.idx));
      curOptionIndices.forEach((i) => consumedIndices.add(i));
      curMetaIndices.forEach((i) => consumedIndices.add(i));

      if (isTf) {
        questions.push({
          id: `file-q-${stamp}-${questions.length + 1}`,
          type: 'tf',
          points: 10,
          question: qText,
          options: ['Benar', 'Salah'],
          correctIndex: parseAnswerIndex(curKeyRaw, 2),
          explanation: curExplanation || 'Lihat kembali catatan materi pada bab terkait.'
        });
      } else {
        questions.push({
          id: `file-q-${stamp}-${questions.length + 1}`,
          type: 'mcq',
          points: 10,
          question: qText,
          options: curOptions,
          correctIndex: parseAnswerIndex(curKeyRaw || 'A', curOptions.length),
          explanation: curExplanation || 'Lihat kembali catatan materi pada bab terkait.'
        });
      }
    }

    curQuestionLines = [];
    curOptionIndices = [];
    curOptions = [];
    curKeyRaw = '';
    curMetaIndices = [];
    curExplanation = '';
  };

  for (let i = 0; i < rawLines.length; i++) {
    const line = normalizeWhitespace(rawLines[i]);
    if (!line) continue;

    const optMatch = line.match(/^[A-Ea-e][.)]\s+(.+)/);
    const keyMatch = line.match(
      /^(?:kunci(?:\s+jawaban)?|jawaban)\s*[:=-]\s*(benar|salah|true|false|[A-Ea-e]|[1-5])(?:\b|$)/i
    );
    const expMatch = line.match(/^(?:pembahasan|penjelasan)\s*[:=-]\s*(.+)/i);

    if (keyMatch) {
      curKeyRaw = keyMatch[1];
      curMetaIndices.push(i);
      continue;
    }
    if (expMatch) {
      curExplanation = expMatch[1];
      curMetaIndices.push(i);
      continue;
    }
    if (optMatch) {
      curOptions.push(optMatch[1].trim());
      curOptionIndices.push(i);
      continue;
    }

    const startsNumbered = /^\d+[.)]\s+/.test(line);
    if (curQuestionLines.length > 0 && (curOptions.length >= 2 || curKeyRaw || startsNumbered)) {
      flush();
    }
    curQuestionLines.push({ idx: i, text: line });
  }
  flush();

  const remainingLines = rawLines.filter((_, idx) => !consumedIndices.has(idx));
  return { questions, remainingLines };
}

export async function parseSoalFile(file: File): Promise<ParsedSoalFileResult> {
  const lowerName = file.name.toLowerCase();
  const stamp = Date.now();

  if (lowerName.endsWith('.csv') || lowerName.endsWith('.tsv')) {
    const text = await file.text();
    const delimiter = lowerName.endsWith('.tsv') ? '\t' : text.includes(';') ? ';' : ',';
    const rows = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const questions: QuizQuestion[] = [];

    for (let rIdx = 0; rIdx < rows.length; rIdx++) {
      let cols = splitCsvLine(rows[rIdx], delimiter).map(normalizeWhitespace);
      if (cols.length < 3) continue;
      if (/^(no\.?|nomor|soal|pertanyaan)$/i.test(cols[0])) continue;
      if (/^\d+\.?$/.test(cols[0]) && cols.length >= 4) {
        cols = cols.slice(1);
      }

      const question = cols[0];
      if (!question || question.length < 4) continue;

      const tail = cols.slice(1);
      const isTf =
        tail.length >= 3 && /^benar$/i.test(tail[0]) && /^salah$/i.test(tail[1]);

      if (isTf) {
        const correctIndex = parseAnswerIndex(tail[2] || 'Benar', 2);
        questions.push({
          id: `file-q-${stamp}-${questions.length + 1}`,
          type: 'tf',
          points: 10,
          question,
          options: ['Benar', 'Salah'],
          correctIndex,
          explanation: tail[3] || 'Lihat kembali catatan materi pada bab terkait.'
        });
        continue;
      }

      let keyPos = tail.findIndex((c) => /^([A-Ea-e]|[1-5]|benar|salah)$/i.test(c));
      if (keyPos < 2) keyPos = Math.min(tail.length - 1, 4);
      const options = tail.slice(0, keyPos).filter(Boolean);
      if (options.length < 2) continue;
      const keyRaw = tail[keyPos] || 'A';
      const explanation = tail[keyPos + 1] || 'Lihat kembali catatan materi pada bab terkait.';

      questions.push({
        id: `file-q-${stamp}-${questions.length + 1}`,
        type: 'mcq',
        points: 10,
        question,
        options,
        correctIndex: parseAnswerIndex(keyRaw, options.length),
        explanation
      });
    }

    return { questions, sourceFormat: 'Tabel (.csv/.tsv)' };
  }

  const { rawLines, sourceFormat } = await extractRawTextLines(file);
  const { questions } = extractQuestionsFromLines(rawLines, stamp);
  return { questions, sourceFormat };
}

function buildChaptersFromProse(
  lines: string[],
  fallbackTitle: string,
  stamp: number
): Chapter[] {
  const cleanLines = lines
    .map(normalizeWhitespace)
    .filter((l) => l.length >= 6 && !CLOSING_OR_NOISE_REGEX.test(l) && !HEADER_SKIP_REGEX.test(l));

  if (cleanLines.length === 0) return [];

  const groups: { title: string; points: string[] }[] = [];
  let current: { title: string; points: string[] } | null = null;

  for (const line of cleanLines) {
    const isHeading =
      /^(bab\s*\d+|bagian\s*\d+|topik|materi|\d+\.\s+[A-Z]|[A-Z]\.\s+[A-Z])/i.test(line) ||
      (line.length >= 8 && line.length <= 70 && !/[.,;!?=]$/.test(line) && line.split(' ').length <= 8);

    if (isHeading && (!current || current.points.length >= 2)) {
      if (current) groups.push(current);
      current = { title: stripBulletPrefix(line), points: [] };
    } else {
      if (!current) current = { title: fallbackTitle, points: [] };
      current.points.push(line);
    }
  }
  if (current) groups.push(current);

  return groups.slice(0, 6).map((g, idx) => ({
    id: `smart-bab-${stamp}-${idx + 1}`,
    code: `BAB-${String(idx + 1).padStart(2, '0')}`,
    title: g.title || `${fallbackTitle} (${idx + 1})`,
    summary: g.points[0]
      ? g.points[0].length > 140
        ? `${g.points[0].slice(0, 137)}...`
        : g.points[0]
      : `Ringkasan ${g.title}`,
    blocks: [
      {
        type: 'concept',
        title: 'Poin Materi Utama',
        content: g.points[0] || g.title,
        points: g.points.slice(0, 35)
      }
    ]
  }));
}

export async function parseSmartUploadFile(file: File): Promise<SmartUploadResult> {
  const lowerName = file.name.toLowerCase();
  const cleanTitle = cleanFileTitleFromName(file.name);
  const stamp = Date.now();

  if (lowerName.endsWith('.pdf')) {
    const inspected = await inspectPdfText(file, false);

    // Scanned / Screenshot / Canva Slide PDF detection
    if (inspected.avgCharsPerPage < 30) {
      const images = await renderPdfPagesToImages(file, inspected.pageLines, 16);
      const slideChapter: Chapter = {
        id: `smart-slide-${stamp}`,
        code: 'SLIDE-01',
        title: cleanTitle,
        summary: `${images.length} halaman slide gambar & rumus dari file PDF (rumus/matriks tetap tajam).`,
        blocks: [
          {
            type: 'concept',
            title: `Slide Materi & Latihan (${images.length} Halaman)`,
            content: 'Klik salah satu slide di bawah untuk memperbesar dan membaca rumus dengan jelas.',
            images
          }
        ]
      };

      const kisiLine = `${cleanTitle} | Mempelajari materi, rumus, dan latihan pada slide ${cleanTitle} (${images.length} halaman)`;
      return {
        title: cleanTitle,
        kisiLines: [kisiLine],
        chapters: images.length > 0 ? [slideChapter] : [],
        questions: [],
        sourceFormat: 'PDF Slide / Gambar (.pdf)',
        isImageBasedPdf: true,
        summaryNote: `PDF terdeteksi berisi ${images.length} halaman slide/gambar rumus (halaman penutup seperti "Terima Kasih" otomatis dilewati). Semua slide langsung masuk ke tab Materi agar rumus tetap utuh!`
      };
    }

    const rawLines = inspected.pageLines.flat();
    const { questions, remainingLines } = extractQuestionsFromLines(rawLines, stamp);
    const kisiLines = extractConciseTopics(remainingLines, 30);
    const chapters = buildChaptersFromProse(remainingLines, cleanTitle, stamp);

    return {
      title: cleanTitle,
      kisiLines,
      chapters,
      questions,
      sourceFormat: 'PDF Teks (.pdf)',
      isImageBasedPdf: false,
      summaryNote: `Otomatis dipisah: ${kisiLines.length} kisi-kisi, ${chapters.length} bab materi, dan ${questions.length} latihan soal.`
    };
  }

  if (lowerName.endsWith('.csv') || lowerName.endsWith('.tsv')) {
    const soalRes = await parseSoalFile(file);
    if (soalRes.questions.length > 0) {
      return {
        title: cleanTitle,
        kisiLines: [],
        chapters: [],
        questions: soalRes.questions,
        sourceFormat: soalRes.sourceFormat,
        isImageBasedPdf: false,
        summaryNote: `Otomatis terdeteksi ${soalRes.questions.length} soal latihan dari tabel CSV.`
      };
    }
    const kisiRes = await parseKisiFile(file);
    return {
      title: cleanTitle,
      kisiLines: kisiRes.lines,
      chapters: [],
      questions: [],
      sourceFormat: kisiRes.sourceFormat,
      isImageBasedPdf: false,
      summaryNote: `Otomatis terdeteksi ${kisiRes.lines.length} indikator kisi-kisi dari tabel.`
    };
  }

  if (lowerName.endsWith('.docx')) {
    const { lines: tableKisi, fromTable } = await parseDocxKisi(file);
    const { rawLines } = await extractRawTextLines(file);
    const { questions, remainingLines } = extractQuestionsFromLines(rawLines, stamp);

    const kisiLines = fromTable
      ? tableKisi.slice(0, 35)
      : extractConciseTopics(remainingLines, 30);
    const chapters =
      fromTable && remainingLines.length < 6
        ? []
        : buildChaptersFromProse(remainingLines, cleanTitle, stamp);

    return {
      title: cleanTitle,
      kisiLines,
      chapters,
      questions,
      sourceFormat: 'Word (.docx)',
      isImageBasedPdf: false,
      summaryNote: `Otomatis dipisah: ${kisiLines.length} kisi-kisi, ${chapters.length} bab materi, dan ${questions.length} latihan soal.`
    };
  }

  if (lowerName.endsWith('.txt') || lowerName.endsWith('.md')) {
    const { rawLines, sourceFormat } = await extractRawTextLines(file);
    const { questions, remainingLines } = extractQuestionsFromLines(rawLines, stamp);
    const kisiLines = extractConciseTopics(remainingLines, 30);
    const chapters = buildChaptersFromProse(remainingLines, cleanTitle, stamp);

    return {
      title: cleanTitle,
      kisiLines,
      chapters,
      questions,
      sourceFormat,
      isImageBasedPdf: false,
      summaryNote: `Otomatis dipisah: ${kisiLines.length} kisi-kisi, ${chapters.length} bab materi, dan ${questions.length} latihan soal.`
    };
  }

  if (isImageFile(file)) {
    const photoRes = await parsePhotoFiles([file]);
    if (!photoRes.ok) {
      throw new Error(photoRes.reason);
    }
    return {
      title: cleanTitle,
      kisiLines: [],
      chapters: [photoRes.chapter],
      questions: [],
      sourceFormat: 'Foto Asli',
      isImageBasedPdf: false,
      summaryNote: `Foto asli berhasil dilampirkan ke tab Materi (${photoRes.totalMb} MB) tanpa diubah ke teks.`
    };
  }

  throw new Error('Format file belum didukung. Gunakan file PDF, Word (.docx), Gambar (.jpg/.png), .txt, atau .csv.');
}
