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

function toReportRow(request, nowText) {
  const age = hoursSince(request.createdAt, nowText);
  if (Number.isNaN(age)) {
    throw new Error(`Invalid date in request ${request.id}`);
  }

  const priority = priorityFor(request, age);

  return {
    id: request.id,
    priority,
    priorityRank: PRIORITY_RANK[priority],
    age,
    status: request.status,
    title: request.title,
    overdue: isOverdueFor(request.createdAt, nowText, request.status),
  };
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const reportRows = requests.map((request) => toReportRow(request, nowText));

  let totalCount = 0;
  let open = 0;
  let inProgress = 0;
  let blocked = 0;
  let review = 0;
  let done = 0;
  let overdue = 0;

  for (const row of reportRows) {
    totalCount += 1;
    if (row.status === "open") {
      open += 1;
    } else if (row.status === "in-progress") {
      inProgress += 1;
    } else if (row.status === "blocked") {
      blocked += 1;
    } else if (row.status === "review") {
      review += 1;
    } else if (row.status === "done") {
      done += 1;
    }

    if (row.overdue) {
      overdue += 1;
    }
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