import { formatAge, hoursSince } from "./format.js";
import { isOverdueFor } from "./week.js";
import {
  DEFAULT_STATUS_LABEL,
  HIGH_PRIORITY_AFTER_HOURS,
  IMPACT,
  MEDIUM_PRIORITY_AFTER_HOURS,
  PRIORITY,
  PRIORITY_RANK,
  STATUS_LABELS,
  STATUS_RANK,
} from "./policy.js";

function statusLabel(status) {
  return STATUS_LABELS.get(status) ?? DEFAULT_STATUS_LABEL;
}

function isHighPriority(request, ageHours) {
  return (
    request.impact === IMPACT.HIGH || ageHours >= HIGH_PRIORITY_AFTER_HOURS
  );
}

function isMediumPriority(request, ageHours) {
  return (
    request.impact === IMPACT.MEDIUM || ageHours >= MEDIUM_PRIORITY_AFTER_HOURS
  );
}

function priorityFor(request, ageHours) {
  if (isHighPriority(request, ageHours)) {
    return PRIORITY.HIGH;
  }
  if (isMediumPriority(request, ageHours)) {
    return PRIORITY.MEDIUM;
  }
  return PRIORITY.LOW;
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const reportRows = [];
  let totalCount = 0;
  let open = 0;
  let inProgress = 0;
  let blocked = 0;
  let review = 0;
  let done = 0;
  let overdue = 0;

  for (const item of requests) {
    const age = hoursSince(item.createdAt, nowText);
    if (Number.isNaN(age)) {
      throw new Error(`Invalid date in request ${item.id}`);
    }

    totalCount += 1;
    if (item.status === "open") {
      open += 1;
    } else if (item.status === "in-progress") {
      inProgress += 1;
    } else if (item.status === "blocked") {
      blocked += 1;
    } else if (item.status === "review") {
      review += 1;
    } else if (item.status === "done") {
      done += 1;
    }

    if (isOverdueFor(item.createdAt, nowText, item.status)) {
      overdue += 1;
    }

    const priority = priorityFor(item, age);

    reportRows.push({
      id: item.id,
      priority,
      priorityRank: PRIORITY_RANK[priority],
      age,
      status: item.status,
      title: item.title,
    });
  }

  reportRows.sort((left, right) => {
    if (left.priorityRank !== right.priorityRank) {
      return right.priorityRank - left.priorityRank;
    }
    if (left.age !== right.age) {
      return right.age - left.age;
    }
    return STATUS_RANK[left.status] - STATUS_RANK[right.status];
  });

  let reportText = "MAINTENANCE REPORT\n";
  reportText += `Total: ${totalCount}\n`;
  reportText += `Open: ${open}\n`;
  reportText += `In progress: ${inProgress}\n`;
  reportText += `Blocked: ${blocked}\n`;
  reportText += `Review: ${review}\n`;
  reportText += `Done: ${done}\n`;
  reportText += `Overdue: ${overdue}\n`;
  reportText += "--\n";

  for (const item of reportRows) {
    reportText += [
      item.id,
      item.priority,
      statusLabel(item.status),
      formatAge(item.age),
      item.title,
    ].join(" | ");
    reportText += "\n";
  }

  return reportText.trimEnd();
}