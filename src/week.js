import { hoursSince } from "./format.js";
import { OVERDUE_AFTER_HOURS } from "./policy.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === "done") {
    return false;
  }

  return hoursSince(createdAt, nowText) >= OVERDUE_AFTER_HOURS;
}