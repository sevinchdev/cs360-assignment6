# Refactoring Notes

## Diagnosis (original starter code, evidence: evidence/lint-before.txt)

| # | Smell | Location | ESLint evidence |
|---|-------|----------|-----------------|
| 1 | Duplicated date logic | src/format.js:2-3,5,9; src/week.js:6-7,9,13 | no-magic-numbers (format.js 9:68, week.js 13:40) |
| 2 | Long function | src/report.js:28-118 buildMaintenanceReport | max-lines-per-function (81), max-statements (44), complexity (17) |
| 3 | Hard-coded policy values | src/report.js:4-10,12-26,68,70,79; src/format.js:9; src/week.js:13 | no-magic-numbers: 72, 24, 3, 3600000 |
| 4 | Unclear names | src/report.js:12,33,34,65; src/week.js:6-7 | (found by reading the code) |