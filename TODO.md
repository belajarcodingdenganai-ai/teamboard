# TODO - Code Improvement

- [x] Refactor and harden `components/Board.js`
  - [x] Improve `loadData` callback dependencies and remove debug logging
  - [x] Convert vulnerable state updates to functional updates where needed
  - [x] Replace deprecated `onKeyPress` with `onKeyDown`
  - [x] Fix loose equality in card query handling
  - [x] Remove unnecessary eslint-disable comments if possible
  - [x] Add minor defensive checks for file upload/checklist handling
- [x] Clean up `pages/login.js`
  - [x] Remove unused imports
  - [x] Remove/adjust unused catch parameter
- [x] Run lint check
- [x] Improve UI typography and list spacing
  - [x] Set professional global font stack in `styles/globals.css`
  - [x] Increase spacing between list columns in `components/Board.js`
- [x] Update TODO completion status
