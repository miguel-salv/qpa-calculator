import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  compareSemesterNames,
  nextTermName,
  parseCMUTranscript,
  parseTranscriptItems,
  textItemsFromContent,
} from '../js/transcript.js';

// Synthetic academic-record text, in the order PDF.js yields it.
const RECORD = [
  'Carnegie Mellon University',
  'Academic Record',
  'Fall 2023',
  '15112', 'Fundamentals of Programming and Computer Science', '12.0', 'A',
  '21120', 'Differential and Integral Calculus', '10.0', 'B',
  '76101', 'Interpretation and Argument', '9.0', 'A',
  '99101', 'Computing @ Carnegie Mellon', '3.0', 'P',
  'Semester QPA', '3.73',
  'Spring 2024',
  '15122', 'Principles of Imperative Computation', '12.0', 'B',
  '21127', 'Concepts of Mathematics', '12.0', 'A',
  '80100', 'Introduction to Philosophy', '9.0', 'W',
];

test('parses semesters, course numbers, titles, units and grades', () => {
  const semesters = parseTranscriptItems(RECORD);
  assert.deepEqual(
    semesters.map((s) => s.name),
    ['Fall 2023', 'Spring 2024']
  );
  assert.deepEqual(semesters[0].courses[0], {
    name: '15112: Fundamentals of Programming and Computer Science',
    units: '12',
    grade: 'A',
  });
  assert.equal(semesters[0].courses.length, 4);
  assert.equal(semesters[0].courses[3].grade, 'P');
  assert.equal(semesters[1].courses[2].grade, 'W');
});

test('ignores summary numbers that are not course rows', () => {
  const [fall] = parseTranscriptItems(RECORD);
  assert.ok(fall.courses.every((c) => /^\d{5}: /.test(c.name)));
});

test('keeps every in-progress course that has no grade yet', () => {
  const semesters = parseTranscriptItems([
    'Fall 2025',
    '15213', 'Introduction to Computer Systems', '12.0',
    '15251', 'Great Ideas in Theoretical Computer Science', '12.0',
    '21241', 'Matrices and Linear Transformations', '11.0',
  ]);
  assert.deepEqual(
    semesters[0].courses.map((c) => [c.name.slice(0, 5), c.grade]),
    [
      ['15213', 'NO_GRADE'],
      ['15251', 'NO_GRADE'],
      ['21241', 'NO_GRADE'],
    ]
  );
});

test('mixes graded and ungraded rows in one semester', () => {
  const [sem] = parseTranscriptItems([
    'Spring 2026',
    '15210', 'Parallel and Sequential Data Structures and Algorithms', '12.0', 'A',
    '15281', 'Artificial Intelligence', '12.0',
    '36218', 'Probability Theory for Computer Scientists', '9.0', 'B',
  ]);
  assert.deepEqual(sem.courses.map((c) => c.grade), ['A', 'NO_GRADE', 'B']);
});

test('sorts semesters chronologically: Spring, Summer, Fall', () => {
  const semesters = parseTranscriptItems([
    'Fall 2024', '15150', 'Principles of Functional Programming', '12.0', 'A',
    'Summer 1/All 2024', '15195', 'Competition Programming I', '5.0', 'A',
    'Spring 2024', '15122', 'Principles of Imperative Computation', '12.0', 'B',
    'Fall 2023', '15112', 'Fundamentals of Programming', '12.0', 'A',
  ]);
  assert.deepEqual(
    semesters.map((s) => s.name),
    ['Fall 2023', 'Spring 2024', 'Summer 1/All 2024', 'Fall 2024']
  );
});

test('a repeated semester header does not duplicate courses', () => {
  const semesters = parseTranscriptItems([
    'Fall 2023',
    '15112', 'Fundamentals of Programming', '12.0', 'A',
    'Fall 2023',
    '21120', 'Differential and Integral Calculus', '10.0', 'B',
    'Spring 2024',
    '15122', 'Principles of Imperative Computation', '12.0', 'B',
  ]);
  assert.equal(semesters.length, 2);
  assert.deepEqual(
    semesters[0].courses.map((c) => c.name.slice(0, 5)),
    ['15112', '21120']
  );
});

test('skips rows with zero or unreadable units', () => {
  const [sem] = parseTranscriptItems([
    'Fall 2023',
    '15112', 'Fundamentals of Programming', '12.0', 'A',
    '99999', 'Placeholder', '0.0', 'P',
    '88888', 'Broken row', 'TBD', 'A',
  ]);
  assert.equal(sem.courses.length, 1);
});

test('drops semesters with no courses', () => {
  const semesters = parseTranscriptItems([
    'Fall 2023', 'Leave of absence',
    'Spring 2024', '15122', 'Principles of Imperative Computation', '12.0', 'B',
  ]);
  assert.deepEqual(semesters.map((s) => s.name), ['Spring 2024']);
});

test('throws a clear error when the PDF is not an academic record', () => {
  assert.throws(() => parseTranscriptItems(['Lorem', 'ipsum']), /No semesters found/);
  assert.throws(
    () => parseTranscriptItems(['Fall 2023', 'Nothing here']),
    /No courses found/
  );
});

test('compareSemesterNames orders by year, then term', () => {
  assert.ok(compareSemesterNames('Spring 2024', 'Fall 2023') > 0);
  assert.ok(compareSemesterNames('Spring 2024', 'Summer 2 2024') < 0);
  assert.ok(compareSemesterNames('Summer 2 2024', 'Fall 2024') < 0);
  assert.equal(compareSemesterNames('Semester 1', 'Fall 2024'), 0);
});

test('textItemsFromContent trims strings and drops empties', () => {
  const items = textItemsFromContent({
    items: [{ str: ' Fall 2023 ' }, { str: '   ' }, { items: [{ str: '15112' }] }, { foo: 1 }],
  });
  assert.deepEqual(items, ['Fall 2023', '15112']);
});

test('keeps fractional units such as 4.5-unit minis', () => {
  const semesters = parseTranscriptItems([
    'Fall 2024',
    '51243', 'PROTOTYPING LAB I', '4.5', 'A',
    '54115', 'RHYTHMIC EXPLORATION', '1.5', 'P',
    '15112', 'FNDMTLS OF PGMG & CS', '12.0', 'B',
  ]);
  assert.deepEqual(semesters[0].courses.map((c) => c.units), ['4.5', '1.5', '12']);
});

test('textItemsFromContent puts positioned items in printed order', () => {
  // As in SIO's Unofficial Academic Record: the courses are stored before
  // the semester heading that is printed above them.
  const at = (str, x, y) => ({ str, transform: [1, 0, 0, 1, x, y] });
  const items = textItemsFromContent({
    items: [
      at('18100', 110, 700), at('INTRO ELEC COMP ENG', 171, 700), at('12.0', 410, 700), at('A', 480, 701),
      at('21127', 110, 682), at('CONCEPTS OF MATHMTCS', 171, 682), at('12.0', 410, 682), at('B', 480, 682),
      at('Fall 2023', 51, 740),
      at('NOTE', 687, 705),
      at('12100', 110, 600), at('EXPLORING CEE', 171, 600), at('12.0', 410, 600), at('A', 480, 600),
      at('Spring 2024', 51, 640),
    ],
  });
  assert.deepEqual(items, [
    'Fall 2023',
    'NOTE',
    '18100', 'INTRO ELEC COMP ENG', '12.0', 'A',
    '21127', 'CONCEPTS OF MATHMTCS', '12.0', 'B',
    'Spring 2024',
    '12100', 'EXPLORING CEE', '12.0', 'A',
  ]);
  const semesters = parseTranscriptItems(items);
  assert.deepEqual(
    semesters.map((s) => [s.name, s.courses.map((c) => c.name.slice(0, 5))]),
    [
      ['Fall 2023', ['18100', '21127']],
      ['Spring 2024', ['12100']],
    ]
  );
});

test('parseCMUTranscript reads every page through PDF.js and reports progress', async () => {
  const pages = [
    ['Fall 2023', '15112', 'Fundamentals of Programming', '12.0'],
    ['A', 'Spring 2024', '15122', 'Principles of Imperative Computation', '12.0', 'B'],
  ];
  const fakePdfjs = {
    getDocument: () => ({
      promise: Promise.resolve({
        numPages: pages.length,
        getPage: async (n) => ({
          getTextContent: async () => ({ items: pages[n - 1].map((str) => ({ str })) }),
        }),
      }),
    }),
  };
  const file = { arrayBuffer: async () => new ArrayBuffer(8) };
  const progress = [];
  const semesters = await parseCMUTranscript(file, (p, t) => progress.push(`${p}/${t}`), {
    pdfjs: fakePdfjs,
  });
  assert.deepEqual(progress, ['1/2', '2/2']);
  assert.deepEqual(
    semesters.map((s) => [s.name, s.courses.map((c) => c.grade)]),
    [
      ['Fall 2023', ['A']],
      ['Spring 2024', ['B']],
    ]
  );
});

test('parseCMUTranscript rejects a missing file', async () => {
  await assert.rejects(() => parseCMUTranscript(null), /No file provided/);
});

test('nextTermName suggests the following planning term', () => {
  assert.equal(nextTermName('Fall 2025'), 'Spring 2026');
  assert.equal(nextTermName('Spring 2026'), 'Fall 2026');
  assert.equal(nextTermName('Summer 1/All 2026'), 'Fall 2026');
  assert.equal(nextTermName('summer 2026'), 'Fall 2026');
  assert.equal(nextTermName('Semester 2'), null);
  assert.equal(nextTermName(''), null);
});
