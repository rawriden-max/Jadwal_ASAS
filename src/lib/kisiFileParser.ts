import JSZip from 'jszip';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ParsedKisiFileResult {
  lines: string[];
  detectedCount: number;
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

  // Skip table header rows (e.g. "No | Materi | Indikator | Bentuk Soal")
  const headerMatches = cleanedCells.filter((c) => TABLE_HEADER_CELL_REGEX.test(c)).length;
  if (headerMatches >= 2 || (cleanedCells.length <= 2 && headerMatches === cleanedCells.length)) {
    return null;
  }

  // Filter out index numbers and short metadata badges (PG, C3, L2, 1-5, Mudah, etc.)
  const meaningful = cleanedCells.filter((c) => !METADATA_CELL_REGEX.test(c) && c.length >= 4);
  if (meaningful.length === 0) return null;

  if (meaningful.length === 1) {
    const single = stripBulletPrefix(meaningful[0]);
    return isBoilerplateLine(single) ? null : single;
  }

  // Pick first meaningful cell as Topic (unless very long), and longest remaining cell as Indicator
  const first = stripBulletPrefix(meaningful[0]);
  const rest = meaningful.slice(1).map(stripBulletPrefix);
  const longestRest = rest.reduce((a, b) => (b.length > a.length ? b : a), rest[0]);

  if (first.length > 75 && longestRest.length <= 35) {
    // First cell is likely already the indicator, second is short label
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

    // If line has tab or pipe column separators, treat as table row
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

async function parseDocxFile(file: File): Promise<string[]> {
  const buf = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buf);
  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    throw new Error('File Word (.docx) tidak memiliki word/document.xml yang valid.');
  }
  const xmlText = await docFile.async('string');
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'application/xml');

  const getElText = (el: Element): string => {
    const textNodes = Array.from(el.getElementsByTagName('*')).filter(
      (n) => n.localName === 't'
    );
    return normalizeWhitespace(textNodes.map((n) => n.textContent || '').join(' '));
  };

  const getParagraphsInElement = (el: Element): string => {
    const ps = Array.from(el.getElementsByTagName('*')).filter((n) => n.localName === 'p');
    if (ps.length === 0) return getElText(el);
    return normalizeWhitespace(ps.map(getElText).filter(Boolean).join(' '));
  };

  // 1. Try extracting from Word tables first (kisi-kisi guru hampir selalu pakai tabel)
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

  // 2. Fallback to paragraphs if not tabular
  const paragraphs = Array.from(xmlDoc.getElementsByTagName('*')).filter(
    (n) => n.localName === 'p'
  );
  const rawParagraphs = paragraphs.map(getElText).filter(Boolean);
  return cleanRawLines(rawParagraphs);
}

async function parsePdfFile(file: File): Promise<string[]> {
  const buf = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buf) });
  const pdf = await loadingTask.promise;

  const rawLines: string[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();

    // Group items by rounded Y coordinate (top-to-bottom)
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
        if (prevX >= 0 && it.x - prevX > 45) {
          line += ` | ${it.str}`;
        } else {
          line += (line ? ' ' : '') + it.str;
        }
        prevX = it.x + it.str.length * 4;
      }
      if (line.trim()) rawLines.push(line);
    }
  }

  return cleanRawLines(rawLines);
}

export async function parseKisiFile(file: File): Promise<ParsedKisiFileResult> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.docx')) {
    const lines = await parseDocxFile(file);
    return { lines, detectedCount: lines.length, sourceFormat: 'Word (.docx)' };
  }

  if (lowerName.endsWith('.pdf')) {
    const lines = await parsePdfFile(file);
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
