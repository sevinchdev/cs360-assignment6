# Refactoring Notes

## Diagnosis (original starter code, evidence: evidence/lint-before.txt)

| # | Smell | Location | ESLint evidence |
|---|-------|----------|-----------------|
| 1 | Duplicated date logic | src/format.js:2-3,5,9; src/week.js:6-7,9,13 | no-magic-numbers (format.js 9:68, week.js 13:40) |
| 2 | Long function | src/report.js:28-118 buildMaintenanceReport | max-lines-per-function (81), max-statements (44), complexity (17) |
| 3 | Hard-coded policy values | src/report.js:4-10,12-26,68,70,79; src/format.js:9; src/week.js:13 | no-magic-numbers: 72, 24, 3, 3600000 |
| 4 | Unclear names | src/report.js:12,33,34,65; src/week.js:6-7 | (found by reading the code) |


## Refactors

### RF-01: Remove duplicated date logic
- **Smell:** `isOverdueFor` (src/week.js) repeated the date parsing, `NaN` check, and ms-to-hours conversion already done by `hoursSince` (src/format.js).
- **Refactor:** `isOverdueFor` now calls `hoursSince` and compares the result with the overdue threshold. Date logic now lives in one place.
- **Benefit:** a bug fix or rule change to date handling is made once. `week.js` shrank, and lint warnings dropped from 9 to 8.
- **Behavior preserved:** an invalid date still gives `false` (`NaN >= 24` is `false`), and rounding down does not change a "at least 24 hours" check. Tests pass and the CLI output matches the baseline.

### RF-03: Move policy values into src/policy.js
- **Smell:** hard-coded policy values (`3600000`, `24`, `72`, priority ranks `3/2/1`, `statusRank`, status labels) were buried inside the logic in report.js, format.js, and week.js. `24` appeared in two files with two different meanings.
- **Refactor:** created `src/policy.js` with named constants: `MS_PER_HOUR`, `OVERDUE_AFTER_HOURS`, `HIGH_PRIORITY_AFTER_HOURS`, `MEDIUM_PRIORITY_AFTER_HOURS`, `PRIORITY`, `PRIORITY_RANK`, `STATUS_RANK`, `STATUS_LABELS`, `DEFAULT_STATUS_LABEL`, and later `IMPACT` and `REPORT_STATUS_ORDER`. Done in two commits: time constants first, then priority thresholds, ranks, and labels.
- **Benefit:** every business rule lives in one file with a name that explains it. Changing "high priority after 72 hours" is a one-line edit. All `no-magic-numbers` warnings are gone.
- **Behavior preserved:** only literals were replaced by constants with the same values. Tests pass and the CLI output is identical.

### RF-04: Clear names and named priority predicates
- **Smell:** unclear names (`d`, `n`, `x`, `st`) and a nested `if / else if` chain with repeated `"HIGH"` branches for priority.
- **Refactor:** `d` became `reportRows`, `n` became `totalCount`, `x` became `priority`, and `st` became `status`. The priority chain became `isHighPriority`, `isMediumPriority`, and `priorityFor`. The `"high"` and `"medium"` strings became `IMPACT.HIGH` and `IMPACT.MEDIUM`.
- **Benefit:** the code reads like the business rule ("high impact OR older than 72 hours"). The duplicated `"HIGH"` branch is merged into one condition.
- **Behavior preserved:** same conditions, same order of evaluation. Tests pass and the CLI output is identical.

### RF-02: Split buildMaintenanceReport
- **Smell:** one 81-line function (44 statements, complexity 17) that built rows, counted, sorted, and formatted.
- **Refactor:** four small functions, each in its own commit:
  1. `toReportRow` builds one report row, including its priority and overdue flag.
  2. `countRows` counts requests by status using the status list in `policy.js` instead of an `if / else if` chain.
  3. `sortByUrgency` (with `compareByUrgency`) sorts by priority, then age, then status.
  4. `formatReport` (with `formatSummary` and `formatRow`) builds the text.
  `buildMaintenanceReport` now only calls these four steps in order.
- **Benefit:** each function does one job, is short, and can be tested on its own. All three function-size lint warnings (lines, statements, complexity) are gone.
- **Behavior preserved:** the sample report is byte-for-byte identical.

## Results

| Check | Before | After |
|-------|--------|-------|
| ESLint warnings | 9 | 0 |
| Tests | 4 passing | 4 passing |
| Sample report (`npm start`) | baseline | identical |

Evidence files are in `evidence/`: `lint-before.txt`, `lint-after.txt`, `test-before.txt`, `test-after.txt`, `output-before.txt`, `output-after.txt`.