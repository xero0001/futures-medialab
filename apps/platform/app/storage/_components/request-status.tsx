import type { Locale } from "../../_components/landing-copy";
import {
  StatusBadge,
  type StatusTone,
} from "../../_components/workspace/status-badge";

export const statuses = [
  "REQUESTED",
  "IN_PROGRESS",
  "WAITING_BRAND",
  "RESOLVED",
  "CLOSED",
] as const;
export type RequestStatus = (typeof statuses)[number];
export type Text = (en: string, ko: string, zh: string) => string;

export function statusLabel(status: string, t: Text, invitation = false) {
  const labels: Record<string, string> = {
    REQUESTED: invitation
      ? t("Awaiting reply", "회신 대기", "待回复")
      : t("Received", "접수됨", "已收到"),
    IN_PROGRESS: t("In progress", "처리 중", "处理中"),
    WAITING_BRAND: t("Your reply needed", "답변 필요", "等待您的回复"),
    RESOLVED: t("Resolved", "처리 완료", "已解决"),
    CLOSED: t("Closed", "종료", "已关闭"),
  };
  return labels[status] ?? status;
}

export function displayDate(value: string, locale: Locale, withTime = false) {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...(withTime
      ? { hour: "2-digit" as const, minute: "2-digit" as const }
      : {}),
  }).format(new Date(value));
}

export function Status({
  value,
  t,
  invitation = false,
}: {
  value: string;
  t: Text;
  invitation?: boolean;
}) {
  const tones: Record<string, StatusTone> = {
    REQUESTED: invitation ? "amber" : "neutral",
    IN_PROGRESS: "blue",
    WAITING_BRAND: "amber",
    RESOLVED: "green",
    CLOSED: "neutral",
  };
  return (
    <StatusBadge tone={tones[value] ?? "neutral"}>
      {statusLabel(value, t, invitation)}
    </StatusBadge>
  );
}
