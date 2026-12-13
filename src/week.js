import { hoursSince } from "./format.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === "done") {
    return false;
  }

  return hoursSince(createdAt, nowText) >= 24;
}