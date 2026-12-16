import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GRADE_OPTIONS,
  computeTotals,
  gradePoints,
  isKnownGrade,
  isNonFactoredGrade,
  normalizeGrade,
} from '../js/grades.js';

const course = (units, grade) => ({ units, grade });

test('factored letter grades carry CMU quality points', () => {
  assert.equal(gradePoints('A'), 4);
  assert.equal(gradePoints('B'), 3);
  assert.equal(gradePoints('C'), 2);
  assert.equal(gradePoints('D'), 1);
  assert.equal(gradePoints('R'), 0);
});

test('non-factored grades have no quality points', () => {
  for (const g of ['P', 'S', 'N', 'I', 'W', 'AD', 'O']) {
    assert.equal(gradePoints(g), null, g);
    assert.equal(isNonFactoredGrade(g), true, g);
  }
  assert.equal(isNonFactoredGrade('NO_GRADE'), false);
  assert.equal(isNonFactoredGrade('A'), false);
  assert.equal(isNonFactoredGrade('R'), false);
});

test('unknown grades are treated as no grade', () => {
  assert.equal(gradePoints('A+'), null);
  assert.equal(gradePoints('F'), null);
  assert.equal(isKnownGrade('F'), false);
  assert.equal(isKnownGrade('NO_GRADE'), false);
  assert.equal(isKnownGrade('AD'), true);
});

test('normalizeGrade trims, uppercases and rejects unknowns', () => {
  assert.equal(normalizeGrade(' a '), 'A');
  assert.equal(normalizeGrade('ad'), 'AD');
  assert.equal(normalizeGrade('A-'), 'NO_GRADE');
  assert.equal(normalizeGrade(''), 'NO_GRADE');
  assert.equal(normalizeGrade('NO_GRADE'), 'NO_GRADE');
  assert.equal(normalizeGrade('15122'), 'NO_GRADE');
});

test('every grade option is listed once', () => {
  const values = GRADE_OPTIONS.map((g) => g.value);
  assert.equal(new Set(values).size, values.length);
});

test('QPA is unit-weighted quality points over factored units', () => {
  // (12*4 + 9*3 + 6*2) / 27 = 87 / 27 = 3.222…
  const t = computeTotals([course(12, 'A'), course(9, 'B'), course(6, 'C')]);
  assert.equal(t.qualityPoints, 87);
  assert.equal(t.factorableUnits, 27);
  assert.equal(t.listedUnits, 27);
  assert.equal(t.qpa, 3.22);
});

test('an R factors in with zero points', () => {
  const t = computeTotals([course(12, 'A'), course(12, 'R')]);
  assert.equal(t.factorableUnits, 24);
  assert.equal(t.qpa, 2);
});

test('non-factored and ungraded units are listed but not factored', () => {
  const t = computeTotals([
    course(12, 'A'),
    course(9, 'P'),
    course(3, 'W'),
    course(6, 'NO_GRADE'),
  ]);
  assert.equal(t.factorableUnits, 12);
  assert.equal(t.listedUnits, 30);
  assert.equal(t.qpa, 4);
});

test('string units from inputs and imports are parsed', () => {
  const t = computeTotals([course('12', 'A'), course('9', 'C')]);
  assert.equal(t.factorableUnits, 21);
  assert.equal(t.qpa, 3.14); // 66 / 21 = 3.142…
});

test('blank or invalid units are ignored', () => {
  const t = computeTotals([course('', 'A'), course('abc', 'B'), course(undefined, 'C'), course(9, 'B')]);
  assert.equal(t.factorableUnits, 9);
  assert.equal(t.listedUnits, 9);
  assert.equal(t.qpa, 3);
});

test('QPA is null when nothing factors', () => {
  assert.equal(computeTotals([]).qpa, null);
  assert.equal(computeTotals([course(9, 'P'), course(12, 'NO_GRADE')]).qpa, null);
  assert.equal(computeTotals([course(0, 'A')]).qpa, null);
});

test('QPA rounds to two decimals', () => {
  // 2 * 4 + 1 * 3 = 11 / 3 = 3.666… → 3.67
  assert.equal(computeTotals([course(2, 'A'), course(1, 'B')]).qpa, 3.67);
  // 1 * 4 + 2 * 3 = 10 / 3 = 3.333… → 3.33
  assert.equal(computeTotals([course(1, 'A'), course(2, 'B')]).qpa, 3.33);
});

test('a what-if grade change moves cumulative QPA as expected', () => {
  const before = computeTotals([course(12, 'A'), course(12, 'A'), course(9, 'B')]);
  const after = computeTotals([course(12, 'A'), course(12, 'B'), course(9, 'B')]);
  assert.equal(before.qpa, 3.73); // 123 / 33
  assert.equal(after.qpa, 3.36); // 111 / 33
});

test('fractional units count in full toward QPA', () => {
  const totals = computeTotals([
    { units: '4.5', grade: 'A' },
    { units: 12, grade: 'B' },
  ]);
  assert.equal(totals.factorableUnits, 16.5);
  assert.equal(totals.qualityPoints, 4.5 * 4 + 12 * 3);
  assert.equal(totals.qpa, 3.27);
});
