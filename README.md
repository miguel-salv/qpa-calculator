<div align="center">

# QPA-Calculator

**A Quality Point Average calculator for Carnegie Mellon University students.**

[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

</div>

Import your courses from a CMU academic-record PDF or enter them by hand, then
change a grade or add a future semester and watch your QPA move. Everything runs
in your browser, and nothing is ever uploaded.

An independent tool, not affiliated with or endorsed by Carnegie Mellon University.

## Features

- Import courses from the Unofficial Academic Record PDF in SIO
- Add multiple semesters and courses manually
- Cumulative QPA pinned to the top of the screen, with a before/after for every edit
- Factored vs not-factored grades marked on every course
- Undo/redo for every change, with confirmation before deleting a semester
- Built-in help: import steps and CMU QPA rules
- Data stays in your browser, nothing is uploaded to a server
- Responsive layout for phones and desktops

## Built With

Plain HTML5, vanilla JavaScript (ES modules), and CSS custom properties. The only
third-party library is [PDF.js](https://mozilla.github.io/pdf.js/), self-hosted in
`vendor/` to parse academic-record PDFs. Fonts (Geist and Geist Mono) are self-hosted in `fonts/`.

## Tests

There is no build step. Tests use Node's built-in test runner (Node 20+), with no
dependencies:

```
npm test
```

`tests/grades.test.js` covers the QPA math; `tests/transcript.test.js` covers
academic-record parsing (with PDF.js stubbed, since the vendored build is
browser-only).

## Project Structure

```
index.html          Markup, metadata, SEO/JSON-LD, loads CSS + JS
css/styles.css      All styles (theme tokens + components)
js/grades.js        CMU grade model and QPA math
js/transcript.js    CMU academic-record PDF parsing (uses PDF.js)
js/app.js           App state, rendering, dropdown, dialog, toasts
fonts/              Self-hosted Geist fonts + license
tests/              Node test runner tests for grades.js and transcript.js
vendor/             Self-hosted PDF.js (pdf.mjs + pdf.worker.mjs)
```

## License

Licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Contact

Miguel Salvacion - msalvacion@cmu.edu
