# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are Carnegie Mellon University students who already have (or can type) their courses and want to **plan what-if scenarios**: change a grade or unit load, add a future semester, and see how cumulative QPA moves.

Other audiences (advisors, parents, alumni) are not a confirmed job.

## Product Purpose

CMU QPA Calculator lets a student turn their academic record into an editable sandbox and immediately see Quality Point Average under CMU rules. Success is: after a few edits, they trust the projected QPA enough to decide what to take, drop, or aim for.

Importing a CMU academic-record PDF (or entering courses by hand) exists to bootstrap that sandbox, not as the end of the session.

## Positioning

Delegated by the product owner; derived from the confirmed job and constraints, not a chosen slogan.

A generic GPA calculator cannot truthfully copy this: **CMU QPA (not GPA)** — Carnegie Mellon grade letters, units, and factored vs non-factored grades — applied to an **in-browser academic-record import that becomes an editable what-if model**, with the PDF and grades never leaving the device.

## Operating Context

- Students arrive with a CMU academic-record PDF and/or a list of courses, units, and letter grades.
- They use it on phones and desktops; data persists in this browser’s local storage on this device only.
- Exploratory edits are first-class: undo/redo after import, clear, and course changes.
- The live site is a static app on Cloudflare Pages (`https://cmu-qpa.pages.dev`). There is no account, no backend for grades, and no build step: plain HTML, CSS, and JS at the repo root.
- Academic-record PDFs are parsed locally with self-hosted PDF.js.

## Capabilities and Constraints

**Capabilities (shipped):**

- Import a CMU academic-record PDF; import replaces the current course list (undoable).
- Add, rename, collapse, and remove semesters; add, edit, reorder, and remove courses (name, units, grade).
- Real-time cumulative QPA and factorable units; per-semester totals.
- CMU grade model: A/B/C/D/R factor into QPA; P, S, N, W, I, AD, O do not (`js/grades.js`).
- Undo/redo, Clear All, toast confirmations, privacy policy page, PWA install metadata.

**Hard constraints:**

- Never add accounts, analytics, ads, or any server that receives grades or transcripts.
- Always show that this is an independent tool, not affiliated with or endorsed by Carnegie Mellon University.
- QPA math must stay aligned with CMU policy (units; factored vs non-factored grades).
- Fonts and PDF.js stay self-hosted.
- Privacy policy states the calculator does not use AI; do not add AI features that process academic records without an explicit product change.

**Terminology:** QPA (Quality Point Average), not GPA; *units* not credits; *academic record* for the import PDF; *factored* grades count in the QPA denominator.

**Undecided:** whether advisors or other non-student roles ever become a first-class audience.

## Brand Commitments

- Product name: **CMU QPA Calculator** (repo: QPA-Calculator; GitHub: `miguel-salv/qpa-calculator`).
- Creator: Miguel Salvacion (`msalvacion@cmu.edu`).
- Voice in existing copy: short, direct, privacy-first; no official-university tone.
- MIT License.
- Existing icons/favicons and web manifest are product assets, not a license to look official.

## Evidence on Hand

- Grade policy encoding: `js/grades.js`.
- Academic-record parser: `js/transcript.js` (expects CMU semester headers and 5-digit course numbers).
- Privacy and affiliation copy: `index.html`, `privacy.html`.
- No testimonials, usage stats, official CMU endorsement, or third-party reviews. Future work must not fabricate affiliation, official status, accuracy guarantees against the Registrar, or social proof.

## Product Principles

1. **The transcript stays on the device.** Grades and PDFs are local; convenience never justifies an upload.
2. **QPA is a CMU-specific number.** Do not drift toward generic GPA calculators.
3. **The record is a sandbox.** Import is a starting point; editing, adding future semesters, and undo are the product.
4. **Stay clearly unofficial.** Independence from CMU is a legal and trust requirement, not footer filler.
5. **Anyone who can take CMU courses should be able to use this.** Accessibility is a product requirement, not polish.

## Accessibility & Inclusion

WCAG 2.2 AA is a required standard. The UI already includes a skip link, control labels, and live regions; those are a floor, not the target.
