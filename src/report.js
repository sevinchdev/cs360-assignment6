import { formatAge, hoursSince } from "./format.js";
import { isOverdueFor } from "./week.js";
import {
  DEFAULT_STATUS_LABEL,
  HIGH_PRIORITY_AFTER_HOURS,
  IMPACT,
  MEDIUM_PRIORITY_AFTER_HOURS,
  PRIORITY,
  PRIORITY_RANK,
  REPORT_STATUS_ORDER,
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

function countRows(rows) {
  const counts = {
    total: rows.length,
    overdue: 0,
    byStatus: Object.fromEntries(
      REPORT_STATUS_ORDER.map((status) => [status, 0]),
    ),
  };

  for (const row of rows) {
    if (Object.hasOwn(counts.byStatus, row.status)) {
      counts.byStatus[row.status] += 1;
    }
    if (row.overdue) {
      counts.overdue += 1;
    }
  }

  return counts;
}

function compareByUrgency(left, right) {
  if (left.priorityRank !== right.priorityRank) {
    return right.priorityRank - left.priorityRank;
  }
  if (left.age !== right.age) {
    return right.age - left.age;
  }
  return STATUS_RANK[left.status] - STATUS_RANK[right.status];
}

function sortByUrgency(rows) {
  return [...rows].sort(compareByUrgency);
}

function formatSummary(counts) {
  const lines = ["MAINTENANCE REPORT", `Total: ${counts.total}`];
  for (const status of REPORT_STATUS_ORDER) {
    lines.push(`${statusLabel(status)}: ${counts.byStatus[status]}`);
  }
  lines.push(`Overdue: ${counts.overdue}`, "--");
  return lines;
}

function formatRow(row) {
  return [
    row.id,
    row.priority,
    statusLabel(row.status),
    formatAge(row.age),
    row.title,
  ].join(" | ");
}

function formatReport(counts, rows) {
  return [...formatSummary(counts), ...rows.map(formatRow)]
    .join("\n")
    .trimEnd();
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const reportRows = requests.map((request) => toReportRow(request, nowText));
  const counts = countRows(reportRows);
  const sortedRows = sortByUrgency(reportRows);

  return formatReport(counts, sortedRows);
}