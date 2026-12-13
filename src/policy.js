export const MS_PER_HOUR = 3600000;
export const OVERDUE_AFTER_HOURS = 24;

export const HIGH_PRIORITY_AFTER_HOURS = 72;
export const MEDIUM_PRIORITY_AFTER_HOURS = 24;

export const IMPACT = {
  HIGH: "high",
  MEDIUM: "medium",
};

export const PRIORITY = {
  HIGH: "HIGH",
  MEDIUM: "MEDIUM",
  LOW: "LOW",
};

export const PRIORITY_RANK = {
  [PRIORITY.HIGH]: 3,
  [PRIORITY.MEDIUM]: 2,
  [PRIORITY.LOW]: 1,
};

export const STATUS_RANK = {
  open: 1,
  "in-progress": 2,
  blocked: 3,
  review: 4,
  done: 5,
};

export const REPORT_STATUS_ORDER = [
  "open",
  "in-progress",
  "blocked",
  "review",
  "done",
];

export const DEFAULT_STATUS_LABEL = "Open";

export const STATUS_LABELS = new Map([
  ["open", "Open"],
  ["in-progress", "In progress"],
  ["blocked", "Blocked"],
  ["review", "Review"],
  ["done", "Done"],
]);