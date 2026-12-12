import type { BrandReportingItem, ReportingMetrics, ReportingSnapshot } from "@futures-medialab/database/reporting-types";

export const reportingMetricKeys = ["views", "impressions", "reach", "likes", "comments", "shares", "saves", "clicks"] as const;
export const reportingTotalKeys = ["views", "likes", "comments", "clicks"] as const;

/** Older demo titles included the metric scenario number, which can differ from the published version. */
export function reportSnapshotTitle(title: string) {
  return title.startsWith("[시연] ") ? title.replace(/( · 성과 보고) v\d+$/, "$1") : title;
}

export function reportMetricsPending(snapshot: Pick<ReportingSnapshot, "metrics" | "metricsAsOf">) {
  return !snapshot.metricsAsOf && reportingMetricKeys.every(key => snapshot.metrics[key] === null);
}

/** Forms label KST explicitly so a reviewer's device timezone cannot shift it. */
export function reportingLocalDate(value: string | null | undefined) {
  if (!value || !Number.isFinite(Date.parse(value))) return "";
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(value)).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}
export function reportingIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+09:00`);
  return Number.isFinite(date.getTime()) && reportingLocalDate(date.toISOString()) === value ? date.toISOString() : null;
}
export type PublishedMetricTotals<Value extends bigint | string = bigint | string> = Record<
  (typeof reportingTotalKeys)[number],
  { known: number; value: Value | null }
>;

export function hasPublishedMetrics(totals: PublishedMetricTotals) {
  return reportingTotalKeys.some(key => totals[key].known > 0);
}

/** Agency releases are stored as JSON. Accept only measured counts for additive metrics. */
export function publishedMetricTotals(measurements: unknown[]) {
  return Object.fromEntries(reportingTotalKeys.map(key => {
    let known = 0;
    let sum = 0n;
    for (const metrics of measurements) {
      if (!metrics || typeof metrics !== "object") continue;
      const value = (metrics as Record<string, unknown>)[key];
      if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) continue;
      known++;
      sum += BigInt(value);
    }
    return [key, { known, value: known ? sum : null }];
  })) as PublishedMetricTotals<bigint>;
}

export function serializedMetricTotals(measurements: unknown[]) {
  const totals = publishedMetricTotals(measurements);
  return Object.fromEntries(reportingTotalKeys.map(key => [
    key,
    { known: totals[key].known, value: totals[key].value?.toString() ?? null },
  ])) as PublishedMetricTotals<string>;
}

export function summarizePublishedReports(items: BrandReportingItem[]) {
  const snapshots = [...new Map(items.filter(item => item.isCurrent && item.latestSubmission).map(item => [item.productionItemId, item.latestSubmission!])).values()];
  const totals = publishedMetricTotals(snapshots.map(snapshot => snapshot.metrics));
  const measurementTimes = new Set(snapshots.map(snapshot => snapshot.metricsAsOf));
  return {
    count: snapshots.length,
    totals,
    allPending: snapshots.every(reportMetricsPending),
    commonMetricsAsOf: measurementTimes.size === 1 ? snapshots[0]?.metricsAsOf ?? null : null,
  };
}
export function reportingInputMetrics(values: Record<keyof ReportingMetrics, string>): ReportingMetrics | null {
  const metrics = {} as ReportingMetrics;
  for (const key of reportingMetricKeys) {
    const value = values[key].trim();
    if (value && (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)))) return null;
    metrics[key] = value ? Number(value) : null;
  }
  return metrics;
}
