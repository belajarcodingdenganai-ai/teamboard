# TODO - Code Improvement

- [ ] Refactor and harden `components/Board.js`
  - [ ] Improve `loadData` callback dependencies and remove debug logging
  - [ ] Convert vulnerable state updates to functional updates where needed
  - [ ] Replace deprecated `onKeyPress` with `onKeyDown`
  - [ ] Fix loose equality in card query handling
  - [ ] Remove unnecessary eslint-disable comments if possible
  - [ ] Add minor defensive checks for file upload/checklist handling
- [ ] Clean up `pages/login.js`
  - [ ] Remove unused imports
  - [ ] Remove/adjust unused catch parameter
- [ ] Run lint check
- [ ] Update TODO completion status
