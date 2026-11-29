import JSZip from 'jszip';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { QuizQuestion } from '../types';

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

function isBoilerplateLine(line: string): boolean {
  const clean = normalizeWhitespace(line);
  if (clean.length < 8) return true;
  if (HEADER_SKIP_REGEX.test(clean)) return true;
  if (/^(no\.?\s*\||mata pelajaran\s*:|kelas\s*:|semester\s*:|tahun\s*:)/i.test(clean)) {
    return true;
  }
  return false;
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
    return isBoilerplateLine(single) ? null : single;
  }

  const first = stripBulletPrefix(meaningful[0]);
  const rest = meaningful.slice(1).map(stripBulletPrefix);
  const longestRest = rest.reduce((a, b) => (b.length > a.length ? b : a), rest[0]);

  if (first.length > 75 && longestRest.length <= 35) {
    return `${longestRest} | ${first}`;
  }
  if (first === longestRest) return first;
  const combined = `${first} | ${longestRest}`;
  return isBoilerplateLine(combined) ? null : combined;
}

export function cleanRawLines(rawLines: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of rawLines) {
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
    if (isBoilerplateLine(stripped)) continue;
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

async function parseDocxKisi(file: File): Promise<string[]> {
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
    return tableLines;
  }

  const paragraphs = Array.from(xmlDoc.getElementsByTagName('*')).filter(
    (n) => n.localName === 'p'
  );
  const rawParagraphs = paragraphs.map(getXmlElementText).filter(Boolean);
  return cleanRawLines(rawParagraphs);
}

async function extractPdfRawLines(file: File, keepPipeCols: boolean): Promise<string[]> {
  const buf = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buf) });
  const pdf = await loadingTask.promise;

  const rawLines: string[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();

    const rowsMap = new Map<number, Array<{ x: number; str: string }>>();
    for (const item of content.items) {
      if (!('str' in item) || !item.str.trim()) continue;
      const transform = item.transform as number[] | undefined;
      const x = transform ? transform[4] : 0;
      const y = transform ? transform[5] : 0;
      const yBucket = Math.round(y / 5) * 5;
      const arr = rowsMap.get(yBucket) || [];
      arr.push({ x, str: item.str.trim() });
      rowsMap.set(yBucket, arr);
    }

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
      if (line.trim()) rawLines.push(line.trim());
    }
  }

  return rawLines;
}

export async function extractRawTextLines(
  file: File
): Promise<{ rawLines: string[]; sourceFormat: string; text: string }> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.docx')) {
    const xmlDoc = await readDocxXml(file);
    const paragraphs = Array.from(xmlDoc.getElementsByTagName('*')).filter(
      (n) => n.localName === 'p'
    );
    const rawLines = paragraphs.map(getXmlElementText).filter(Boolean);
    return { rawLines, sourceFormat: 'Word (.docx)', text: rawLines.join('\n') };
  }

  if (lowerName.endsWith('.pdf')) {
    const rawLines = await extractPdfRawLines(file, false);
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

export async function parseKisiFile(file: File): Promise<ParsedKisiFileResult> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.docx')) {
    const lines = await parseDocxKisi(file);
    return { lines, detectedCount: lines.length, sourceFormat: 'Word (.docx)' };
  }

  if (lowerName.endsWith('.pdf')) {
    const rawLines = await extractPdfRawLines(file, true);
    const lines = cleanRawLines(rawLines);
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
    return { lines: out, detectedCount: out.length, sourceFormat: 'Tabel (.csv/.tsv)' };
  }

  if (lowerName.endsWith('.txt') || lowerName.endsWith('.md')) {
    const text = await file.text();
    const lines = cleanRawLines(text.split(/\r?\n/));
    return { lines, detectedCount: lines.length, sourceFormat: 'Teks (.txt/.md)' };
  }

  throw new Error('Format file belum didukung. Gunakan file PDF, Word (.docx), .txt, atau .csv.');
}

export async function parseMateriFile(file: File): Promise<ParsedMateriFileResult> {
  const { rawLines, sourceFormat } = await extractRawTextLines(file);
  const points = rawLines
    .map((l) => normalizeWhitespace(l))
    .filter((l) => l.length >= 6 && !/^halaman \d+/i.test(l))
    .slice(0, 80);

  const cleanFileTitle = normalizeWhitespace(
    file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ')
  );
  const summarySource = points[0] || '';
  const summary =
    summarySource.length > 160 ? `${summarySource.slice(0, 157)}...` : summarySource;

  return {
    title: cleanFileTitle || 'Ringkasan Materi',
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

      // Support: Soal | A | B | C | D | [E] | Kunci | [Pembahasan]
      // or Benar/Salah: Soal | Benar | Salah | Kunci | [Pembahasan]
      const tail = cols.slice(1);
      const isTf =
        tail.length >= 3 &&
        /^benar$/i.test(tail[0]) &&
        /^salah$/i.test(tail[1]);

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

      // Collect non-empty option columns before the answer key column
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
  const questions: QuizQuestion[] = [];

  let curQuestion = '';
  let curOptions: string[] = [];
  let curKeyRaw = '';
  let curExplanation = '';

  const flush = () => {
    const qText = normalizeWhitespace(curQuestion.replace(/^\d+[.)]\s+/, ''));
    if (!qText) return;

    const isTf =
      curOptions.length === 0 && /^(benar|salah|true|false)$/i.test(curKeyRaw.trim());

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
    } else if (curOptions.length >= 2) {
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

    curQuestion = '';
    curOptions = [];
    curKeyRaw = '';
    curExplanation = '';
  };

  for (const rawLine of rawLines) {
    const line = normalizeWhitespace(rawLine);
    if (!line) continue;

    const optMatch = line.match(/^[A-Ea-e][.)]\s+(.+)/);
    const keyMatch = line.match(
      /^(?:kunci(?:\s+jawaban)?|jawaban)\s*[:=-]\s*([A-Ea-e]|benar|salah|[1-5])/i
    );
    const expMatch = line.match(/^(?:pembahasan|penjelasan)\s*[:=-]\s*(.+)/i);

    if (keyMatch) {
      curKeyRaw = keyMatch[1];
      continue;
    }
    if (expMatch) {
      curExplanation = expMatch[1];
      continue;
    }
    if (optMatch) {
      curOptions.push(optMatch[1].trim());
      continue;
    }

    const startsNumbered = /^\d+[.)]\s+/.test(line);
    if (curQuestion && (curOptions.length >= 2 || curKeyRaw || startsNumbered)) {
      flush();
    }
    curQuestion = curQuestion ? `${curQuestion} ${line}` : line;
  }
  flush();

  return { questions, sourceFormat };
}
