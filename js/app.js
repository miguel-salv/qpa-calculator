import {
  GRADE_OPTIONS,
  computeTotals,
  isNonFactoredGrade,
  MAX_UNITS,
  HIGH_UNITS,
} from './grades.js';
import { nextTermName } from './transcript.js';

const STORAGE_KEY = 'semesters';

const ICONS = {
  upload:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  plus:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  trash:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  pencil:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
  mail:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
  github:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>',
  chevron:
    '<svg class="chevron" aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
  grip:
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" stroke="none"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
  undo:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
  redo:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/></svg>',
  help:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.9.7c0 1.7-2.4 2.3-2.4 3.8"/><line x1="12" y1="17" x2="12" y2="17.01"/></svg>',
  x:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>',
  file:
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><polyline points="14 3 14 8 19 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let semesters = [];

const HISTORY_LIMIT = 50;
let undoStack = [];
let redoStack = [];
let editSessionOpen = false;
let focusCourseId = null;
let lastQpa = undefined;
// The most recent edit that moved cumulative QPA: { from, to }. It stays on
// screen until the next change, so the before/after can be read at leisure.
let qpaChange = null;

function snapshot() {
  return semesters.map((s) => ({
    id: s.id,
    name: s.name,
    collapsed: !!s.collapsed,
    courses: s.courses.map((c) => ({ ...c })),
  }));
}

function pushHistory() {
  undoStack.push(snapshot());
  if (undoStack.length > HISTORY_LIMIT) undoStack.shift();
  redoStack = [];
  syncChrome();
}

// Set by every edit, so an edit that leaves QPA unchanged clears a stale delta.
let pendingEdit = false;

function markChanged() {
  pendingEdit = true;
}

function restore(state) {
  semesters = state.map((s) => ({
    id: s.id,
    name: s.name,
    collapsed: !!s.collapsed,
    courses: s.courses.map((c) => ({ ...c })),
  }));
  save();
  render();
}

function mutate(fn) {
  pushHistory();
  fn();
  save();
  render();
}

function undo() {
  if (undoStack.length === 0) return;
  markChanged();
  redoStack.push(snapshot());
  restore(undoStack.pop());
}

function redo() {
  if (redoStack.length === 0) return;
  markChanged();
  undoStack.push(snapshot());
  restore(redoStack.pop());
}

function newSemester(index) {
  return { id: crypto.randomUUID(), name: `Semester ${index}`, courses: [], collapsed: false };
}


function isDefaultEmptySandbox(list) {
  return (
    list.length === 0 ||
    (list.length === 1 &&
      list[0].courses.length === 0 &&
      (list[0].name === 'Semester 1' || !list[0].name))
  );
}

function load() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        semesters = parsed.map((s) => ({
          collapsed: false,
          ...s,
          courses: Array.isArray(s.courses) ? s.courses : [],
        }));
        if (isDefaultEmptySandbox(semesters)) semesters = [];
        return;
      }
    }
  } catch (error) {
    console.error('Failed to read saved semesters, resetting:', error);
  }
  semesters = [];
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(semesters));
  } catch (error) {
    console.error('Failed to persist semesters:', error);
  }
}

const formatQpa = (qpa) => (qpa === null ? '–' : qpa.toFixed(2));

const formatUnits = (units) =>
  Number.isInteger(units) ? String(units) : String(parseFloat(units.toFixed(1)));

function gradeLabel(value) {
  const opt = GRADE_OPTIONS.find((o) => o.value === value);
  return opt ? opt.label : 'No Grade';
}

const listEl = document.getElementById('semester-list');
const bandEl = document.getElementById('qpa-band');
const scrollArea = document.querySelector('.semester-scroll-area');


function render() {
  if (semesters.length === 0) {
    listEl.innerHTML = `<div class="sandbox-empty">
      <div class="sandbox-empty-actions">
        <button type="button" class="btn btn-default" data-action="empty-import">
          <span class="icon-slot">${ICONS.upload}</span>
          <span class="btn-label">Import Academic Record</span>
        </button>
        <button type="button" class="btn btn-outline" data-action="start-semester">
          <span class="icon-slot">${ICONS.plus}</span>
          Start a Semester
        </button>
      </div>
      <p class="sandbox-empty-howto">
        Use the <strong>Unofficial Academic Record</strong> PDF from SIO.
      </p>
    </div>`;
  } else {
    listEl.innerHTML = semesters.map(renderSemester).join('');
  }
  document.querySelectorAll('.icon-slot[data-icon]').forEach((el) => {
    if (!el.dataset.filled) {
      el.innerHTML = ICONS[el.dataset.icon] || '';
      el.dataset.filled = '1';
    }
  });
  updateComputedUI();
  syncChrome();
  const editing = semesters.find((s) => s.isEditing);
  if (editing) {
    const input = listEl.querySelector(
      `.semester-card[data-semester-id="${cssId(editing.id)}"] .semester-name-input`
    );
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }
  if (focusCourseId) {
    const input = listEl.querySelector(
      `.course-row[data-course-id="${cssId(focusCourseId)}"] .course-name-input`
    );
    focusCourseId = null;
    if (input) input.focus();
  }
}

function renderSemester(semester, index) {
  const sid = escapeHtml(semester.id);
  const rows = semester.courses.map((c) => renderCourseRow(semester.id, c)).join('');

  const nameBlock = semester.isEditing
    ? `<input type="text" class="input semester-name-input" value="${escapeHtml(
        semester.name
      )}" placeholder="Semester ${index + 1}" aria-label="Semester name"
        data-action="rename-input" data-semester-id="${sid}" autofocus />`
    : `<div class="semester-name-row">
         <h2 class="semester-name">${escapeHtml(semester.name)}</h2>
         <button type="button" class="btn btn-ghost btn-sm semester-edit-button"
           data-action="edit-name" data-semester-id="${sid}"
           aria-label="Rename ${escapeHtml(semester.name)}">
           <span class="semester-edit-icon icon-slot">${ICONS.pencil}</span>
         </button>
       </div>`;

  const collapsed = !!semester.collapsed;
  const bodyId = `semester-body-${sid}`;

  const courseBlock =
    semester.courses.length === 0
      ? `<p class="semester-empty-hint">Add a course, then change its grade to see this semester’s QPA.</p>
        <button type="button" class="btn btn-secondary btn-sm add-course-button"
          data-action="add-course" data-semester-id="${sid}">
          <span class="icon-slot">${ICONS.plus}</span>
          Add Course
        </button>`
      : `<table class="course-table">
          <caption class="sr-only">Courses for ${escapeHtml(semester.name)}</caption>
          <thead>
            <tr>
              <th scope="col" class="col-grip"><span class="sr-only">Reorder</span></th>
              <th scope="col" class="col-course">Course</th>
              <th scope="col" class="col-units">Units</th>
              <th scope="col" class="col-grade">Grade</th>
              <th scope="col" class="col-actions"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <button type="button" class="btn btn-secondary btn-sm add-course-button"
          data-action="add-course" data-semester-id="${sid}">
          <span class="icon-slot">${ICONS.plus}</span>
          Add Course
        </button>`;

  return `
    <section class="card semester-card${collapsed ? ' is-collapsed' : ''}" data-semester-id="${sid}" aria-label="${escapeHtml(semester.name)}">
      <div class="semester-header">
        <button type="button" class="drag-handle semester-drag-handle"
          data-action="drag-semester" data-semester-id="${sid}"
          aria-label="Reorder ${escapeHtml(semester.name)} (drag, or use arrow keys)">
          <span class="icon-slot">${ICONS.grip}</span>
        </button>
        <button type="button" class="btn btn-ghost btn-sm semester-collapse-button"
          data-action="toggle-collapse" data-semester-id="${sid}"
          aria-expanded="${!collapsed}" aria-controls="${bodyId}"
          aria-label="${collapsed ? 'Expand' : 'Collapse'} ${escapeHtml(semester.name)}">
          <span class="collapse-chevron icon-slot">${ICONS.chevron}</span>
        </button>
        <div class="semester-header-content">
          ${nameBlock}
          <div class="semester-gpa-container">
            <span class="semester-gpa-label">Semester QPA:</span>
            <span class="semester-gpa-value tabular-nums" data-semester-qpa>—</span>
            <span class="semester-units" data-semester-units></span>
          </div>
        </div>
        <button type="button" class="btn btn-ghost btn-sm semester-delete-button"
          data-action="delete-semester" data-semester-id="${sid}"
          aria-label="Delete ${escapeHtml(semester.name)}">
          <span class="icon-slot">${ICONS.trash}</span>
        </button>
      </div>
      <div class="card-content" id="${bodyId}"${collapsed ? ' hidden' : ''}>
        ${courseBlock}
      </div>
    </section>`;
}

function renderCourseRow(semesterId, course) {
  const sid = escapeHtml(semesterId);
  const cid = escapeHtml(course.id);
  const missing = course.grade === 'NO_GRADE';
  const renderOption = (opt) => {
    const parts = [];
    if (opt.points !== null) parts.push(`${opt.points.toFixed(1)} pts`);
    if (opt.hint) parts.push(opt.hint);
    const hint = parts.length ? ` <span class="grade-hint">${escapeHtml(parts.join(' · '))}</span>` : '';
    const label = opt.value === 'NO_GRADE' ? 'No grade yet' : opt.label;
    return `<li class="grade-option grade-nav-item${opt.value === 'NO_GRADE' ? ' grade-option-none' : ''}" role="option"
         id="grade-opt-${cid}-${escapeHtml(opt.value)}" data-value="${escapeHtml(opt.value)}"
         aria-selected="${opt.value === course.grade}"><span class="grade-code">${escapeHtml(
      label
    )}</span>${hint}</li>`;
  };
  const none = GRADE_OPTIONS.filter((o) => o.value === 'NO_GRADE').map(renderOption).join('');
  const factored = GRADE_OPTIONS.filter((o) => o.points !== null).map(renderOption).join('');
  const nonFactored = GRADE_OPTIONS.filter((o) => isNonFactoredGrade(o.value))
    .map(renderOption)
    .join('');
  const options = `${none}
      <li role="presentation" class="grade-col">
        <ul role="group" class="grade-group" aria-labelledby="grade-gf-${cid}">
          <li role="presentation" class="grade-group-label" id="grade-gf-${cid}">Factored</li>
          ${factored}
        </ul>
      </li>
      <li role="presentation" class="grade-col">
        <ul role="group" class="grade-group" aria-labelledby="grade-gn-${cid}">
          <li role="presentation" class="grade-group-label" id="grade-gn-${cid}">Not factored</li>
          ${nonFactored}
        </ul>
      </li>`;

  const factor = factorStatus(course.grade);

  return `
    <tr class="course-row is-${factor.key}" data-course-id="${cid}" data-semester-id="${sid}">
      <td class="col-grip" data-label="">
        <button type="button" class="drag-handle course-drag-handle"
          data-action="drag-course" data-semester-id="${sid}" data-course-id="${cid}"
          aria-label="Reorder course ${escapeHtml(course.name || 'row')} (drag, or use arrow keys)">
          <span class="icon-slot">${ICONS.grip}</span>
        </button>
      </td>
      <td class="col-course" data-label="Course">
        <input type="text" class="input course-name-input"
          placeholder="e.g. 18-349 Introduction to Embedded Systems"
          value="${escapeHtml(course.name)}" autocomplete="off" spellcheck="false"
          aria-label="Course name (optional)"
          data-action="course-name" data-semester-id="${sid}" data-course-id="${cid}" />
      </td>
      <td class="col-units" data-label="Units">
        <input type="text" inputmode="decimal" autocomplete="off"
          class="input course-units-input tabular-nums" placeholder="9"
          value="${course.units === '' ? '' : escapeHtml(String(course.units))}"
          aria-label="Units for ${escapeHtml(course.name || 'this course')}"
          data-action="course-units" data-semester-id="${sid}" data-course-id="${cid}"
          aria-describedby="units-note-${cid}" />
        <span class="units-note" id="units-note-${cid}" aria-live="polite">${unitsNote(course.units)}</span>
      </td>
      <td class="col-grade" data-label="Grade">
        <div class="grade-select" data-semester-id="${sid}" data-course-id="${cid}">
          <button type="button" class="course-grade-select${missing ? ' no-grade-text' : ''}"
            role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="grade-lb-${cid}"
            aria-label="Grade for ${escapeHtml(course.name || 'this course')}: ${escapeHtml(gradeLabel(course.grade))}"
            data-action="grade-toggle">
            <span class="grade-value">${escapeHtml(gradeLabel(course.grade))}</span>
            ${ICONS.chevron}
          </button>
          <ul class="grade-listbox" role="listbox" id="grade-lb-${cid}" aria-label="Grade" hidden>${options}</ul>
        </div>
      </td>
      <td class="col-actions">
        <button type="button" class="btn btn-ghost btn-sm course-delete-button"
          data-action="delete-course" data-semester-id="${sid}" data-course-id="${cid}"
          aria-label="Remove course ${escapeHtml(course.name || 'row')}">
          <span class="icon-slot">${ICONS.trash}</span>
        </button>
      </td>
    </tr>`;
}

// Rows are classed by whether their grade counts toward QPA; not-factored
// grades are shown in gray.
function factorStatus(grade) {
  if (grade === 'NO_GRADE') return { key: 'ungraded' };
  if (isNonFactoredGrade(grade)) return { key: 'unfactored' };
  return { key: 'factored' };
}

function unitsNote(units, clampedFrom = null) {
  if (clampedFrom !== null) return `Max is ${MAX_UNITS}`;
  const n = typeof units === 'number' ? units : parseFloat(units);
  if (n > HIGH_UNITS) return 'Unusually high: check units';
  return '';
}

function unitsSummary(totals) {
  const f = formatUnits(totals.factorableUnits);
  const l = formatUnits(totals.listedUnits);
  if (totals.listedUnits === 0) return '';
  if (totals.factorableUnits === totals.listedUnits) return `${f} factored units`;
  return `${f} of ${l} units factored`;
}

function renderQpa(el, text) {
  el.textContent = text;
}

function updateComputedUI() {
  for (const semester of semesters) {
    const card = listEl.querySelector(`.semester-card[data-semester-id="${cssId(semester.id)}"]`);
    if (!card) continue;
    const totals = computeTotals(semester.courses);
    const qpaEl = card.querySelector('[data-semester-qpa]');
    if (qpaEl) {
      qpaEl.textContent = formatQpa(totals.qpa);
    }
    const unitsEl = card.querySelector('[data-semester-units]');
    if (unitsEl) unitsEl.textContent = unitsSummary(totals);
  }

  const cumulative = computeTotals(semesters.flatMap((s) => s.courses));
  const next = cumulative.qpa;
  const qpaEl = document.getElementById('cumulative-qpa');
  const changeEl = document.getElementById('qpa-change');
  const announcer = document.getElementById('qpa-announcer');

  const moved = lastQpa !== undefined && lastQpa !== next;
  if (moved && lastQpa !== null && next !== null) {
    qpaChange = { from: lastQpa, to: next };
  } else if (next === null || (pendingEdit && !moved)) {
    qpaChange = null;
  }
  pendingEdit = false;
  renderQpa(qpaEl, formatQpa(next));

  if (qpaChange && qpaChange.to === next) {
    const diff = Math.round((qpaChange.to - qpaChange.from) * 100) / 100;
    const diffEl = document.getElementById('qpa-diff');
    diffEl.textContent = `${diff > 0 ? '+' : diff < 0 ? '−' : '±'}${Math.abs(diff).toFixed(2)}`;
    changeEl.hidden = false;
    changeEl.classList.toggle('is-up', diff > 0);
    changeEl.classList.toggle('is-down', diff < 0);
  } else {
    changeEl.hidden = true;
  }

  if (moved && announcer) {
    if (next === null) {
      announcer.textContent = 'No QPA yet.';
    } else if (qpaChange && qpaChange.to === next) {
      const diff = Math.round((qpaChange.to - qpaChange.from) * 100) / 100;
      const dir = diff > 0 ? 'up' : diff < 0 ? 'down' : 'unchanged';
      announcer.textContent = `Cumulative QPA ${formatQpa(next)}, ${dir}${
        diff ? ` ${Math.abs(diff).toFixed(2)}` : ''
      } from ${formatQpa(qpaChange.from)}.`;
    } else {
      announcer.textContent = `Cumulative QPA ${formatQpa(next)}.`;
    }
  }
  lastQpa = next;

  const unitsEl = document.getElementById('cumulative-units');
  if (unitsEl) {
    if (cumulative.factorableUnits > 0) {
      unitsEl.textContent = unitsSummary(cumulative);
    } else if (cumulative.listedUnits > 0) {
      unitsEl.textContent = 'Add a letter grade to see QPA';
    } else {
      unitsEl.textContent = 'Add a letter grade to see QPA';
    }
  }
}

function syncChrome() {
  const undoBtn = document.getElementById('undo-btn');
  const redoBtn = document.getElementById('redo-btn');
  const addBtn = document.getElementById('add-semester-btn');
  const clearBtn = document.getElementById('clear-all-btn');
  if (undoBtn) undoBtn.disabled = undoStack.length === 0;
  if (redoBtn) redoBtn.disabled = redoStack.length === 0;
  const empty = semesters.length === 0;
  // On a fresh start there is nothing to measure yet; the start paths lead.
  if (bandEl) bandEl.hidden = empty && undoStack.length === 0 && redoStack.length === 0;
  if (addBtn) addBtn.hidden = empty;
  const importBtnEl = document.getElementById('import-btn');
  if (importBtnEl) importBtnEl.hidden = empty;
  if (clearBtn) {
    clearBtn.disabled = empty;
    clearBtn.hidden = empty;
  }
}

function cssId(id) {
  return String(id).replace(/["\\]/g, '\\$&');
}

function findSemester(id) {
  return semesters.find((s) => s.id === id);
}
function findCourse(semesterId, courseId) {
  const s = findSemester(semesterId);
  return s ? s.courses.find((c) => c.id === courseId) : null;
}

function addSemester() {
  mutate(() => {
    const s = newSemester(semesters.length + 1);
    // After an imported or named term, suggest the next one (Fall 2025 -> Spring 2026).
    const last = semesters[semesters.length - 1];
    const next = last && nextTermName(last.name);
    if (next && !semesters.some((x) => x.name.toLowerCase() === next.toLowerCase())) {
      s.name = next;
    }
    semesters.push(s);
  });
}

async function removeSemester(id) {
  const index = semesters.findIndex((s) => s.id === id);
  if (index === -1) return;
  const removed = semesters[index];
  if (removed.courses.length > 0) {
    const n = removed.courses.length;
    document.getElementById('semester-dialog-title').textContent = `Delete ${removed.name}?`;
    document.getElementById('semester-dialog-desc').textContent = `Its ${n} ${
      n === 1 ? 'course' : 'courses'
    } will be removed and your QPA recalculated. Undo brings it back.`;
    const proceed = await confirmViaDialog(
      'semester-dialog',
      'semester-cancel',
      'semester-confirm',
      `Delete ${removed.name} and its ${n} courses?`
    );
    if (!proceed) {
      focusHandle(`.semester-delete-button[data-semester-id="${cssId(id)}"]`);
      return;
    }
  }
  markChanged();

  mutate(() => {
    semesters.splice(index, 1);
  });

  toast({
    title: 'Semester deleted',
    description: removed.name,
    action: { label: 'Undo', onClick: undo },
  });
  listEl.focus({ preventScroll: true });
}

function addCourse(semesterId) {
  const s = findSemester(semesterId);
  if (!s) return;
  const newId = crypto.randomUUID();
  // On mobile, skip auto-focusing the name input so the soft keyboard
  // doesn't spring open the moment a course is added.
  if (!window.matchMedia('(max-width: 639px)').matches) focusCourseId = newId;
  markChanged();
  mutate(() => {
    s.courses.push({ id: newId, name: '', units: '', grade: 'NO_GRADE' });
  });
}

function removeCourse(semesterId, courseId) {
  const s = findSemester(semesterId);
  if (!s) return;
  const index = s.courses.findIndex((c) => c.id === courseId);
  if (index === -1) return;
  const removed = s.courses[index];
  // Keep keyboard focus nearby: the next row's delete button, else Add course.
  const neighbor = s.courses[index + 1] || s.courses[index - 1];
  markChanged();
  mutate(() => {
    s.courses.splice(index, 1);
  });
  if (neighbor) {
    // Land on the neighbour's name, not its delete button, so a repeated
    // Enter or double-click can't delete a second course.
    focusHandle(`.course-name-input[data-course-id="${cssId(neighbor.id)}"]`);
  } else {
    focusHandle(`.add-course-button[data-semester-id="${cssId(semesterId)}"]`);
  }

  toast({
    title: 'Course deleted',
    description: removed.name || 'Untitled course',
    action: { label: 'Undo', onClick: undo },
  });
}

function toggleCollapse(semesterId) {
  const s = findSemester(semesterId);
  if (!s) return;
  s.collapsed = !s.collapsed;
  save();
  render();
}

listEl.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const sid = el.dataset.semesterId;
  const cid = el.dataset.courseId;

  switch (action) {
    case 'add-course':
      addCourse(sid);
      break;
    case 'start-semester':
      addSemester();
      break;
    case 'empty-import':
      fileInput.click();
      break;
    case 'delete-course':
      removeCourse(sid, cid);
      break;
    case 'delete-semester':
      removeSemester(sid);
      break;
    case 'toggle-collapse':
      toggleCollapse(sid);
      break;
    case 'edit-name': {
      const s = findSemester(sid);
      if (s) {
        s.isEditing = true;
        render();
      }
      break;
    }
    case 'grade-toggle':
      toggleDropdown(el.closest('.grade-select'));
      break;
    default:
      break;
  }
});

// Snapshot once per typing burst so undo reverts the whole edit, not each keystroke
function beginEditSession() {
  if (editSessionOpen) return;
  editSessionOpen = true;
  pushHistory();
}


listEl.addEventListener('input', (e) => {
  const el = e.target;
  const action = el.dataset.action;
  if (action === 'course-name') {
    const c = findCourse(el.dataset.semesterId, el.dataset.courseId);
    if (c) {
      beginEditSession();
      c.name = el.value;
      save();
    }
  } else if (action === 'course-units') {
    const c = findCourse(el.dataset.semesterId, el.dataset.courseId);
    if (!c) return;
    beginEditSession();
    // Units can be fractional (CMU has 4.5- and 1.5-unit courses): keep digits
    // and one decimal point, with at most one digit after it. A comma counts
    // as the decimal point. "4." is left as typed so the next digit can follow.
    let cleaned = el.value.replace(/,/g, '.').replace(/[^0-9.]/g, '');
    const dot = cleaned.indexOf('.');
    if (dot !== -1) {
      cleaned = cleaned.slice(0, dot + 1) + cleaned.slice(dot + 1).replace(/\./g, '').slice(0, 1);
    }
    let clampedFrom = null;
    if (cleaned === '' || cleaned === '.') {
      c.units = '';
    } else {
      const typed = parseFloat(cleaned);
      if (typed > MAX_UNITS) {
        clampedFrom = typed;
        c.units = MAX_UNITS;
        cleaned = String(MAX_UNITS);
      } else {
        c.units = typed;
      }
    }
    if (el.value !== cleaned) el.value = cleaned;
    const note = document.getElementById(`units-note-${c.id}`);
    if (note) note.textContent = unitsNote(c.units, clampedFrom);
    el.setAttribute('aria-invalid', String(clampedFrom !== null));
    markChanged();
    save();
    updateComputedUI();
  } else if (action === 'rename-input') {
    const s = findSemester(el.dataset.semesterId);
    if (s) {
      beginEditSession();
      s.name = el.value;
    }
  }
});

listEl.addEventListener(
  'focusout',
  (e) => {
    const action = e.target.dataset && e.target.dataset.action;
    if (action === 'course-name' || action === 'course-units' || action === 'rename-input') {
      editSessionOpen = false;
    }
  },
  true
);

listEl.addEventListener(
  'blur',
  (e) => {
    if (e.target.dataset && e.target.dataset.action === 'rename-input') {
      commitRename(e.target);
    }
  },
  true
);
listEl.addEventListener('keydown', (e) => {
  if (e.target.dataset && e.target.dataset.action === 'rename-input' && e.key === 'Enter') {
    e.preventDefault();
    e.target.blur();
  }
});

listEl.addEventListener('keydown', (e) => {
  const action = e.target.dataset && e.target.dataset.action;
  if ((action === 'course-name' || action === 'course-units') && e.key === 'Enter') {
    e.preventDefault();
    editSessionOpen = false;
    addCourse(e.target.dataset.semesterId);
  }
});

function commitRename(input) {
  const s = findSemester(input.dataset.semesterId);
  if (!s) return;
  const idx = semesters.indexOf(s);
  s.name = input.value.trim() || `Semester ${idx + 1}`;
  s.isEditing = false;
  save();
  render();
}

let openDropdown = null;

function toggleDropdown(wrapper) {
  if (openDropdown === wrapper) {
    closeDropdown();
  } else {
    closeDropdown();
    openDropdown = wrapper;
    const box = wrapper.querySelector('.grade-listbox');
    const trigger = wrapper.querySelector('.course-grade-select');
    box.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    // Open upward when there isn't room below the trigger.
    box.classList.remove('opens-up');
    const below = window.innerHeight - trigger.getBoundingClientRect().bottom;
    if (below < box.offsetHeight + 12 && trigger.getBoundingClientRect().top > below) {
      box.classList.add('opens-up');
    }
    const selected = box.querySelector('[aria-selected="true"]') || box.querySelector('.grade-option');
    setActiveOption(box, selected);
  }
}

let typeBuffer = '';
let typeTimer = null;

// Typing "A" then "D" quickly reaches AD; a pause starts over.
function typeaheadMatch(box, key) {
  clearTimeout(typeTimer);
  typeBuffer += key.toUpperCase();
  typeTimer = setTimeout(() => {
    typeBuffer = '';
  }, 700);
  const opts = Array.from(box.querySelectorAll('.grade-option')).filter(
    (o) => o.dataset.value !== 'NO_GRADE'
  );
  return (
    opts.find((o) => o.dataset.value === typeBuffer) ||
    opts.find((o) => o.dataset.value.startsWith(typeBuffer)) ||
    null
  );
}

function closeDropdown() {
  if (!openDropdown) return;
  const box = openDropdown.querySelector('.grade-listbox');
  const trigger = openDropdown.querySelector('.course-grade-select');
  box.hidden = true;
  trigger.setAttribute('aria-expanded', 'false');
  trigger.removeAttribute('aria-activedescendant');
  box.querySelectorAll('.grade-nav-item.active').forEach((o) => o.classList.remove('active'));
  openDropdown = null;
}

function setActiveOption(box, option) {
  if (!option) return;
  box.querySelectorAll('.grade-nav-item.active').forEach((o) => o.classList.remove('active'));
  option.classList.add('active');
  option.scrollIntoView({ block: 'nearest' });
  const trigger = box.closest('.grade-select').querySelector('.course-grade-select');
  if (option.id) trigger.setAttribute('aria-activedescendant', option.id);
  else trigger.removeAttribute('aria-activedescendant');
}

function navItems(box) {
  return Array.from(box.querySelectorAll('.grade-nav-item')).filter(
    (el) => !el.closest('[hidden]')
  );
}

function selectGrade(wrapper, value) {
  const c = findCourse(wrapper.dataset.semesterId, wrapper.dataset.courseId);
  if (!c) return;
  if (c.grade !== value) {
    pushHistory();
  }
  c.grade = value;
  save();
  const trigger = wrapper.querySelector('.course-grade-select');
  trigger.querySelector('.grade-value').textContent = gradeLabel(value);
  trigger.classList.toggle('no-grade-text', value === 'NO_GRADE');
  const row = wrapper.closest('.course-row');
  if (row) {
    const factor = factorStatus(value);
    row.classList.remove('is-factored', 'is-unfactored', 'is-ungraded');
    row.classList.add(`is-${factor.key}`);
    markChanged();
    const nameInput = row.querySelector('.course-name-input');
    trigger.setAttribute(
      'aria-label',
      `Grade for ${(nameInput && nameInput.value) || 'this course'}: ${gradeLabel(value)}`
    );
  }
  wrapper.querySelectorAll('.grade-option').forEach((o) => {
    o.setAttribute('aria-selected', o.dataset.value === value);
  });
  updateComputedUI();
  closeDropdown();
  trigger.focus();
}

listEl.addEventListener('click', (e) => {
  const opt = e.target.closest('.grade-option');
  if (opt) {
    const wrapper = opt.closest('.grade-select');
    selectGrade(wrapper, opt.dataset.value);
  }
});

listEl.addEventListener('keydown', (e) => {
  const trigger = e.target.closest('.course-grade-select');
  const typed = /^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey;
  if (trigger && !openDropdown) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      toggleDropdown(trigger.closest('.grade-select'));
    } else if (typed) {
      // Like a native select: typing a grade picks it without opening the menu.
      e.preventDefault();
      const wrapper = trigger.closest('.grade-select');
      const match = typeaheadMatch(wrapper.querySelector('.grade-listbox'), e.key);
      if (match) selectGrade(wrapper, match.dataset.value);
    }
    return;
  }
  if (!openDropdown) return;
  const box = openDropdown.querySelector('.grade-listbox');
  const options = navItems(box);
  const current = box.querySelector('.grade-nav-item.active');
  let idx = options.indexOf(current);

  if (typed) {
    e.preventDefault();
    const match = typeaheadMatch(box, e.key);
    if (match) setActiveOption(box, match);
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    // Move between the Factored and Not factored columns at the same row.
    e.preventDefault();
    const cols = Array.from(box.querySelectorAll('.grade-col'));
    const col = current && current.closest('.grade-col');
    const ci = cols.indexOf(col);
    const target = cols[ci + (e.key === 'ArrowRight' ? 1 : -1)];
    if (ci !== -1 && target) {
      const row = Array.from(col.querySelectorAll('.grade-option')).indexOf(current);
      const opts = target.querySelectorAll('.grade-option');
      setActiveOption(box, opts[Math.min(row, opts.length - 1)]);
    }
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    setActiveOption(box, options[Math.min(idx + 1, options.length - 1)]);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    setActiveOption(box, options[Math.max(idx - 1, 0)]);
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    if (!current) return;
    selectGrade(openDropdown, current.dataset.value);
  } else if (e.key === 'Home' || e.key === 'End') {
    e.preventDefault();
    setActiveOption(box, e.key === 'Home' ? options[0] : options[options.length - 1]);
  } else if (e.key === 'Escape') {
    e.preventDefault();
    const trig = openDropdown.querySelector('.course-grade-select');
    closeDropdown();
    trig.focus();
  } else if (e.key === 'Tab') {
    closeDropdown();
  }
});

document.addEventListener('click', (e) => {
  if (openDropdown && !e.target.closest('.grade-select')) closeDropdown();
});
// A scrolled-away trigger would leave the menu floating under the sticky band.
for (const target of [window, scrollArea]) {
  if (!target) continue;
  target.addEventListener(
    'scroll',
    () => {
      if (openDropdown) closeDropdown();
    },
    { passive: true }
  );
}

function commitSemesterOrder() {
  const ids = Array.from(listEl.querySelectorAll(':scope > .semester-card')).map(
    (el) => el.dataset.semesterId
  );
  const changed = semesters.some((s, i) => s.id !== ids[i]);
  if (changed) {
    pushHistory();
  }
  semesters.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  save();
}

function commitCourseOrder(semesterId, tbody) {
  const s = findSemester(semesterId);
  if (!s) return;
  const ids = Array.from(tbody.querySelectorAll(':scope > .course-row')).map(
    (el) => el.dataset.courseId
  );
  const changed = s.courses.some((c, i) => c.id !== ids[i]);
  if (changed) {
    pushHistory();
  }
  s.courses.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  save();
}

let dragState = null;

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function siblingItems(container, isCourse, exclude) {
  const sel = isCourse ? ':scope > .course-row' : ':scope > .semester-card';
  return Array.from(container.querySelectorAll(sel)).filter((el) => el !== exclude);
}

function syncClonedInputs(src, clone) {
  const s = src.querySelectorAll('input');
  const c = clone.querySelectorAll('input');
  s.forEach((el, i) => {
    if (c[i]) c[i].value = el.value;
  });
}

function buildFloating(item, rect, isCourse) {
  let floating;
  if (isCourse) {
    floating = document.createElement('table');
    floating.className = 'course-table drag-floating drag-float-table';
    const tbody = document.createElement('tbody');
    const clone = item.cloneNode(true);
    const srcCells = item.children;
    const cloneCells = clone.children;
    for (let i = 0; i < srcCells.length; i++) {
      if (cloneCells[i]) {
        cloneCells[i].style.width = srcCells[i].getBoundingClientRect().width + 'px';
      }
    }
    syncClonedInputs(item, clone);
    tbody.appendChild(clone);
    floating.appendChild(tbody);
  } else {
    floating = item.cloneNode(true);
    floating.classList.add('drag-floating');
    syncClonedInputs(item, floating);
  }
  floating.setAttribute('aria-hidden', 'true');
  floating.style.top = rect.top + 'px';
  floating.style.left = rect.left + 'px';
  floating.style.width = rect.width + 'px';
  return floating;
}

function onHandlePointerDown(e) {
  const handle = e.target.closest('.drag-handle');
  if (!handle) return;
  if (e.button !== undefined && e.button !== 0) return;

  const isCourse = handle.dataset.action === 'drag-course';
  const item = handle.closest(isCourse ? '.course-row' : '.semester-card');
  if (!item) return;
  const container = isCourse ? item.parentElement : listEl;

  e.preventDefault();
  handle.setPointerCapture(e.pointerId);

  const reduced = prefersReducedMotion();
  const rect = item.getBoundingClientRect();

  let floating = null;
  if (reduced) {
    item.classList.add('dragging');
  } else {
    floating = buildFloating(item, rect, isCourse);
    document.body.appendChild(floating);
    item.classList.add('drag-origin');
  }

  dragState = {
    handle,
    item,
    container,
    isCourse,
    floating,
    reduced,
    pointerId: e.pointerId,
    grabOffsetY: e.clientY - rect.top,
    left: rect.left,
    lastClientY: e.clientY,
    autoScrollRaf: 0,
    moved: false,
  };
  document.body.classList.add('is-dragging');
  startAutoScroll();

  // Listen on window: reordering moves the handle in the DOM and drops pointer capture
  window.addEventListener('pointermove', onHandlePointerMove);
  window.addEventListener('pointerup', onHandlePointerUp);
  window.addEventListener('pointercancel', onHandlePointerUp);
}

function onHandlePointerMove(e) {
  if (!dragState) return;
  dragState.moved = true;
  dragState.lastClientY = e.clientY;

  if (dragState.floating) {
    dragState.floating.style.top = e.clientY - dragState.grabOffsetY + 'px';
    dragState.floating.style.left = dragState.left + 'px';
  }

  updateInsertion(e.clientY);
}

function updateInsertion(clientY) {
  if (!dragState) return;
  const { item, container, isCourse, reduced } = dragState;

  const siblings = siblingItems(container, isCourse, item);
  let ref = null;
  for (const sib of siblings) {
    const r = sib.getBoundingClientRect();
    if (clientY < r.top + r.height / 2) {
      ref = sib;
      break;
    }
  }

  if (ref === item.nextElementSibling || ref === item) return;

  if (reduced) {
    container.insertBefore(item, ref);
    return;
  }

  // FLIP: measure, reorder, then invert + play so siblings animate
  const first = siblings.map((el) => el.getBoundingClientRect().top);
  container.insertBefore(item, ref);
  siblings.forEach((el, i) => {
    const dy = first[i] - el.getBoundingClientRect().top;
    if (!dy) return;
    el.classList.add('drag-flip');
    el.style.transition = 'none';
    el.style.transform = `translateY(${dy}px)`;
    requestAnimationFrame(() => {
      el.style.transition = '';
      el.style.transform = '';
    });
  });
}

const AUTOSCROLL_EDGE = 48;
const AUTOSCROLL_MAX = 14;

function startAutoScroll() {
  if (!scrollArea) return;
  const step = () => {
    if (!dragState) return;
    const rect = scrollArea.getBoundingClientRect();
    const y = dragState.lastClientY;
    const maxScroll = scrollArea.scrollHeight - scrollArea.clientHeight;
    let delta = 0;
    if (maxScroll > 0) {
      const topGap = y - rect.top;
      const bottomGap = rect.bottom - y;
      if (topGap < AUTOSCROLL_EDGE && scrollArea.scrollTop > 0) {
        delta = -Math.ceil(Math.min(1, (AUTOSCROLL_EDGE - topGap) / AUTOSCROLL_EDGE) * AUTOSCROLL_MAX);
      } else if (bottomGap < AUTOSCROLL_EDGE && scrollArea.scrollTop < maxScroll) {
        delta = Math.ceil(Math.min(1, (AUTOSCROLL_EDGE - bottomGap) / AUTOSCROLL_EDGE) * AUTOSCROLL_MAX);
      }
    }
    // On phones the list doesn't scroll on its own; the page does, under the
    // pinned QPA header.
    let scrollPage = false;
    if (maxScroll <= 0) {
      const top = bandEl ? bandEl.getBoundingClientRect().bottom : 0;
      const pageMax = document.documentElement.scrollHeight - window.innerHeight;
      const topGap = y - top;
      const bottomGap = window.innerHeight - y;
      if (topGap < AUTOSCROLL_EDGE && window.scrollY > 0) {
        delta = -Math.ceil(Math.min(1, (AUTOSCROLL_EDGE - topGap) / AUTOSCROLL_EDGE) * AUTOSCROLL_MAX);
      } else if (bottomGap < AUTOSCROLL_EDGE && window.scrollY < pageMax) {
        delta = Math.ceil(Math.min(1, (AUTOSCROLL_EDGE - bottomGap) / AUTOSCROLL_EDGE) * AUTOSCROLL_MAX);
      }
      scrollPage = true;
    }
    if (delta !== 0) {
      if (scrollPage) window.scrollBy(0, delta);
      else scrollArea.scrollTop += delta;
      updateInsertion(y);
      if (dragState.floating) {
        dragState.floating.style.top = y - dragState.grabOffsetY + 'px';
      }
    }
    dragState.autoScrollRaf = requestAnimationFrame(step);
  };
  dragState.autoScrollRaf = requestAnimationFrame(step);
}

function stopAutoScroll() {
  if (dragState && dragState.autoScrollRaf) {
    cancelAnimationFrame(dragState.autoScrollRaf);
    dragState.autoScrollRaf = 0;
  }
}

function onHandlePointerUp() {
  if (!dragState || dragState.ending) return;
  dragState.ending = true;
  const { handle, item, container, isCourse, floating, moved, reduced } = dragState;
  window.removeEventListener('pointermove', onHandlePointerMove);
  window.removeEventListener('pointerup', onHandlePointerUp);
  window.removeEventListener('pointercancel', onHandlePointerUp);
  stopAutoScroll();
  document.body.classList.remove('is-dragging');

  const finish = () => {
    if (floating) floating.remove();
    item.classList.remove('drag-origin', 'dragging');
    container
      .querySelectorAll('.drag-flip')
      .forEach((el) => el.classList.remove('drag-flip'));
    if (moved) {
      if (isCourse) commitCourseOrder(item.dataset.semesterId, container);
      else commitSemesterOrder();
      updateComputedUI();
    }
    const sel = isCourse
      ? `.course-drag-handle[data-course-id="${cssId(item.dataset.courseId)}"]`
      : `.semester-drag-handle[data-semester-id="${cssId(item.dataset.semesterId)}"]`;
    focusHandle(sel);
    dragState = null;
  };

  if (floating && !reduced) {
    const dest = item.getBoundingClientRect();
    floating.classList.add('settling');
    floating.style.top = dest.top + 'px';
    floating.style.left = dest.left + 'px';
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      finish();
    };
    floating.addEventListener('transitionend', end, { once: true });
    setTimeout(end, 240);
  } else {
    finish();
  }
}

listEl.addEventListener('pointerdown', onHandlePointerDown);

function moveItemInArray(arr, from, to) {
  if (to < 0 || to >= arr.length) return false;
  const [it] = arr.splice(from, 1);
  arr.splice(to, 0, it);
  return true;
}

listEl.addEventListener('keydown', (e) => {
  const handle = e.target.closest('.drag-handle');
  if (!handle) return;
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
  e.preventDefault();
  const dir = e.key === 'ArrowUp' ? -1 : 1;

  if (handle.dataset.action === 'drag-semester') {
    const idx = semesters.findIndex((s) => s.id === handle.dataset.semesterId);
    if (idx === -1 || idx + dir < 0 || idx + dir >= semesters.length) return;
    pushHistory();
    moveItemInArray(semesters, idx, idx + dir);
    save();
    render();
    focusHandle(`.semester-drag-handle[data-semester-id="${cssId(handle.dataset.semesterId)}"]`);
  } else {
    const s = findSemester(handle.dataset.semesterId);
    if (!s) return;
    const idx = s.courses.findIndex((c) => c.id === handle.dataset.courseId);
    if (idx === -1 || idx + dir < 0 || idx + dir >= s.courses.length) return;
    pushHistory();
    moveItemInArray(s.courses, idx, idx + dir);
    save();
    render();
    focusHandle(`.course-drag-handle[data-course-id="${cssId(handle.dataset.courseId)}"]`);
  }
});

function focusHandle(selector) {
  const el = listEl.querySelector(selector);
  if (el) el.focus();
}

function confirmViaDialog(dialogId, cancelId, confirmId, fallbackMessage) {
  const dlg = document.getElementById(dialogId);
  if (!dlg || typeof dlg.showModal !== 'function') {
    return Promise.resolve(confirm(fallbackMessage));
  }
  return new Promise((resolve) => {
    const cancelBtn = document.getElementById(cancelId);
    const confirmBtn = document.getElementById(confirmId);
    const onCancel = () => finish(false);
    const onConfirm = () => finish(true);
    const onClose = () => finish(false);
    function finish(result) {
      dlg.removeEventListener('close', onClose);
      cancelBtn.removeEventListener('click', onCancel);
      confirmBtn.removeEventListener('click', onConfirm);
      dlg.close();
      resolve(result);
    }
    dlg.addEventListener('close', onClose);
    cancelBtn.addEventListener('click', onCancel);
    confirmBtn.addEventListener('click', onConfirm);
    dlg.showModal();
  });
}

function confirmOverwrite() {
  return confirmViaDialog(
    'import-dialog',
    'import-cancel',
    'import-confirm',
    'Importing replaces your current semesters and courses. Continue?'
  );
}

const toastRegion = document.getElementById('toast-region');

function toast({ title, description, variant, action }) {
  const el = document.createElement('div');
  const destructive = variant === 'destructive';
  el.className = 'toast' + (destructive ? ' destructive' : '');
  el.setAttribute('role', destructive ? 'alert' : 'status');

  const body = document.createElement('div');
  body.className = 'toast-body';
  body.innerHTML = `
    ${title ? `<p class="toast-title">${escapeHtml(title)}</p>` : ''}
    ${description ? `<p class="toast-description">${escapeHtml(description)}</p>` : ''}`;
  el.appendChild(body);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    if (!reduceMotion) {
      el.style.transition = 'opacity 0.2s';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 200);
    } else {
      el.remove();
    }
  };

  if (action && typeof action.onClick === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-action';
    btn.textContent = action.label || 'Undo';
    btn.addEventListener('click', () => {
      action.onClick();
      dismissed = true;
      el.remove();
    });
    el.appendChild(btn);
  }

  toastRegion.appendChild(el);
  setTimeout(dismiss, action ? 8000 : 5000);
}

document.getElementById('add-semester-btn').addEventListener('click', addSemester);

const undoBtn = document.getElementById('undo-btn');
const redoBtn = document.getElementById('redo-btn');
if (undoBtn) undoBtn.addEventListener('click', undo);
if (redoBtn) redoBtn.addEventListener('click', redo);

const clearAllBtn = document.getElementById('clear-all-btn');
if (clearAllBtn) {
  clearAllBtn.addEventListener('click', async () => {
    if (semesters.length === 0) return;
    const proceed = await confirmViaDialog(
      'clear-dialog',
      'clear-cancel',
      'clear-confirm',
      'Delete all semesters and courses? You can undo this afterward.'
    );
    if (!proceed) return;
    markChanged();
    mutate(() => {
      semesters = [];
    });
    toast({
      title: 'All cleared',
      description: 'Every semester and course has been removed.',
      action: { label: 'Undo', onClick: undo },
    });
    listEl.focus({ preventScroll: true });
  });
}

const fileInput = document.getElementById('file-input');
const importBtn = document.getElementById('import-btn');
importBtn.addEventListener('click', () => fileInput.click());

function hasExistingCourses() {
  return semesters.some((s) => s.courses.length > 0);
}

function setImporting(isImporting, progressText) {
  const buttons = [importBtn, listEl.querySelector('[data-action="empty-import"]')].filter(
    Boolean
  );
  for (const btn of buttons) {
    btn.disabled = isImporting;
    btn.setAttribute('aria-busy', String(isImporting));
    const label = btn.querySelector('.btn-label');
    if (!label) continue;
    if (!label.dataset.idle) label.dataset.idle = label.textContent;
    label.textContent = isImporting ? progressText || 'Reading…' : label.dataset.idle;
  }
}

fileInput.addEventListener('change', async (event) => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  if (hasExistingCourses()) {
    const proceed = await confirmOverwrite();
    if (!proceed) {
      fileInput.value = '';
      return;
    }
  }

  setImporting(true);
  try {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      throw new Error('That file isn’t a PDF.');
    }
    const { parseCMUTranscript } = await import('./transcript.js');
    const parsed = await parseCMUTranscript(file, (page, total) => {
      setImporting(true, total > 1 ? `Reading page ${page} of ${total}…` : 'Reading…');
    });
    if (parsed.length === 0) {
      throw new Error('No courses found in that PDF.');
    }
    const newSemesters = parsed.map((sem, i) => ({
      id: crypto.randomUUID(),
      name: sem.name,
      collapsed: i !== parsed.length - 1,
      courses: sem.courses.map((course) => ({
        id: crypto.randomUUID(),
        name: course.name,
        units: course.units,
        grade: course.grade,
      })),
    }));
    if (newSemesters.some((sem) => sem.courses.length === 0)) {
      throw new Error('Some semesters came through empty.');
    }
    markChanged();
    mutate(() => {
      semesters = newSemesters;
    });
    const courseCount = newSemesters.reduce((acc, sem) => acc + sem.courses.length, 0);
    const needGrade = newSemesters.reduce(
      (acc, sem) => acc + sem.courses.filter((c) => c.grade === 'NO_GRADE').length,
      0
    );
    const duplicates = newSemesters.reduce((acc, sem) => {
      const seen = new Set();
      let dupes = 0;
      for (const c of sem.courses) {
        const key = c.name.split(':')[0].trim().toLowerCase();
        if (!key) continue;
        if (seen.has(key)) dupes += 1;
        else seen.add(key);
      }
      return acc + dupes;
    }, 0);
    let description = `Loaded ${newSemesters.length} semesters, ${courseCount} courses.`;
    if (needGrade > 0) {
      description += ` ${needGrade} ${
        needGrade === 1 ? 'needs' : 'need'
      } a grade.`;
    }
    if (duplicates > 0) {
      description += ` ${duplicates} possible ${
        duplicates === 1 ? 'duplicate' : 'duplicates'
      } — please review.`;
    }
    toast({
      title: 'Import complete',
      description,
      action: { label: 'Undo', onClick: undo },
    });
  } catch (error) {
    console.error('Error parsing PDF:', error);
    toast({
      title: 'Import failed',
      description: (() => {
        const message =
          error instanceof Error ? error.message : 'Couldn’t read that PDF.';
        const hint =
          'Use the Unofficial Academic Record PDF from SIO.';
        if (/No semesters|No courses/.test(message)) {
          return `That PDF doesn’t look like a CMU academic record. ${hint}`;
        }
        return `${message} ${hint}`;
      })(),
      variant: 'destructive',
      action: { label: 'How it works', onClick: () => setHelp(true) },
    });
  } finally {
    setImporting(false);
    fileInput.value = '';
  }
});

const helpPanel = document.getElementById('help-panel');
const helpToggle = document.getElementById('help-toggle');

function setHelp(open) {
  helpPanel.hidden = !open;
  helpToggle.setAttribute('aria-expanded', String(open));
  if (open) {
    helpPanel.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    document.getElementById('help-title').setAttribute('tabindex', '-1');
    document.getElementById('help-title').focus({ preventScroll: true });
  }
}

helpToggle.addEventListener('click', () => setHelp(helpPanel.hidden));
document.getElementById('help-close').addEventListener('click', () => {
  setHelp(false);
  helpToggle.focus();
});
helpPanel.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    setHelp(false);
    helpToggle.focus();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key !== '?' || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target;
  if (t.closest && t.closest('input, textarea, [contenteditable="true"], dialog[open]')) return;
  e.preventDefault();
  const opening = helpPanel.hidden;
  setHelp(opening);
  if (!opening) helpToggle.focus();
});

document.addEventListener('keydown', (e) => {
  if (!(e.ctrlKey || e.metaKey)) return;
  const key = e.key.toLowerCase();
  if (key !== 'z' && key !== 'y') return;

  const el = document.activeElement;
  const inTextField =
    el &&
    el.tagName === 'INPUT' &&
    ['course-name', 'course-units', 'rename-input'].includes(el.dataset.action);
  // In text fields, defer to the browser's native undo
  if (inTextField) return;

  if (key === 'y' || (key === 'z' && e.shiftKey)) {
    e.preventDefault();
    redo();
  } else if (key === 'z') {
    e.preventDefault();
    undo();
  }
});

document.getElementById('copyright').textContent = `Copyright © ${new Date().getFullYear()}`;
load();
render();
