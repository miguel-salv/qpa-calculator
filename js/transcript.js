import { normalizeGrade } from './grades.js';

const SEMESTER_PATTERN = /^(Fall|Spring|Summer(\s+\d+\/All|\s+\d+)?)\s+(\d{4})$/i;
const COURSE_NUMBER_PATTERN = /^\d{5}$/;

let pdfjsPromise = null;

// PDF.js is loaded lazily so the pure parsing below can run (and be tested)
// without a browser. It stays self-hosted in vendor/.
async function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import('../vendor/pdf.mjs').then((pdfjsLib) => {
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        '../vendor/pdf.worker.mjs',
        import.meta.url
      ).href;
      return pdfjsLib;
    });
  }
  return pdfjsPromise;
}

// Items on the same printed line can sit a point or two apart vertically.
const ROW_TOLERANCE = 3;

// Flatten one page's PDF.js text content into trimmed, non-empty strings, in
// reading order: top to bottom, then left to right. The order of items inside
// the PDF is not the printed order. SIO's Unofficial Academic Record stores
// each semester's courses before its "Fall 2024" heading, so trusting that
// order files every course under the wrong semester. Items without a position
// keep their original order.
export function textItemsFromContent(content) {
  const entries = [];
  content.items.forEach((item, order) => {
    let str = '';
    let transform = item.transform;
    if ('str' in item) {
      str = item.str;
    } else if (item.items && item.items.length > 0) {
      str = item.items[0].str;
      transform = transform || item.items[0].transform;
    }
    str = (str || '').trim();
    if (!str) return;
    const positioned = Array.isArray(transform) && transform.length >= 6;
    entries.push({
      str,
      order,
      x: positioned ? transform[4] : 0,
      y: positioned ? transform[5] : 0,
      positioned,
    });
  });

  if (entries.length === 0 || !entries.every((e) => e.positioned)) {
    return entries.map((e) => e.str);
  }

  // PDF y grows upward, so higher on the page means a larger y.
  entries.sort((a, b) => b.y - a.y || a.x - b.x || a.order - b.order);
  const rows = [];
  for (const entry of entries) {
    const row = rows[rows.length - 1];
    if (row && Math.abs(row.y - entry.y) <= ROW_TOLERANCE) {
      row.items.push(entry);
    } else {
      rows.push({ y: entry.y, items: [entry] });
    }
  }
  return rows.flatMap((row) =>
    row.items.sort((a, b) => a.x - b.x || a.order - b.order).map((e) => e.str)
  );
}

function termOrder(term) {
  const t = term.toLowerCase();
  if (t.startsWith('spring')) return 0;
  if (t.startsWith('summer')) return 1;
  if (t.startsWith('fall')) return 2;
  return 0;
}

export function compareSemesterNames(a, b) {
  const aMatch = a.match(SEMESTER_PATTERN);
  const bMatch = b.match(SEMESTER_PATTERN);
  if (!aMatch || !bMatch) return 0;
  const yearDiff = parseInt(aMatch[3], 10) - parseInt(bMatch[3], 10);
  if (yearDiff !== 0) return yearDiff;
  return termOrder(aMatch[1]) - termOrder(bMatch[1]);
}

// The term after a named one, for a new planning semester:
// Fall 2025 -> Spring 2026, Spring 2026 -> Fall 2026, Summer 2026 -> Fall 2026.
// Returns null when the name isn't a term.
export function nextTermName(name) {
  const m = String(name || '').trim().match(SEMESTER_PATTERN);
  if (!m) return null;
  const year = parseInt(m[3], 10);
  return termOrder(m[1]) === 2 ? `Spring ${year + 1}` : `Fall ${year}`;
}

// Turn the flat text of a CMU academic record into semesters of courses.
// Expects semester headers like "Fall 2024" or "Summer 1/All 2024", and course
// rows as: 5-digit number, title, units, then (optionally) a grade.
export function parseTranscriptItems(allTextItems) {
  const headerIndexes = [];
  const seen = new Set();
  allTextItems.forEach((item, index) => {
    const name = item.trim();
    if (!SEMESTER_PATTERN.test(name)) return;
    // A header can repeat (page breaks, summaries); the first one opens the term.
    const key = name.toLowerCase().replace(/\s+/g, ' ');
    if (seen.has(key)) return;
    seen.add(key);
    headerIndexes.push({ name, index });
  });

  if (headerIndexes.length === 0) {
    throw new Error('No semesters found in the transcript');
  }

  const semesters = headerIndexes.map(({ name, index }, i) => {
    const end = i < headerIndexes.length - 1 ? headerIndexes[i + 1].index : allTextItems.length;
    const courses = [];
    for (let j = index + 1; j < end; j++) {
      if (!COURSE_NUMBER_PATTERN.test(allTextItems[j])) continue;
      if (j + 2 >= end) break;
      const title = allTextItems[j + 1];
      const units = parseFloat(allTextItems[j + 2]);
      if (isNaN(units) || units <= 0) continue;
      const gradeToken = j + 3 < end ? allTextItems[j + 3] : '';
      const grade = normalizeGrade(gradeToken);
      // In-progress courses have no grade yet: the next token is already the
      // next course number, so consume only number, title and units.
      const hasGradeToken = grade !== 'NO_GRADE';
      courses.push({
        name: `${allTextItems[j]}: ${title}`,
        // Keep fractional units (4.5, 1.5): "12.0" becomes "12", "4.5" stays.
        units: String(units),
        grade,
      });
      j += hasGradeToken ? 3 : 2;
    }
    return { name, courses };
  });

  const filtered = semesters.filter((s) => s.courses.length > 0);
  if (filtered.length === 0) {
    throw new Error('No courses found in any semester');
  }
  return filtered.sort((a, b) => compareSemesterNames(a.name, b.name));
}

export async function parseCMUTranscript(file, onProgress, { pdfjs } = {}) {
  if (!file) throw new Error('No file provided');
  const pdfjsLib = pdfjs || (await loadPdfjs());
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjsLib.getDocument({ data }).promise;

  const allTextItems = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    if (typeof onProgress === 'function') onProgress(i, pdf.numPages);
    const page = await pdf.getPage(i);
    allTextItems.push(...textItemsFromContent(await page.getTextContent()));
  }

  return parseTranscriptItems(allTextItems);
}
