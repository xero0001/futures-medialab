import type { Locale } from "../app/_components/landing-copy";

export const campaignTimeZone = "Asia/Seoul";
const calendarDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: campaignTimeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function campaignDay(value: number | string) {
  return calendarDay.format(new Date(value));
}

export function closingLabel(deadline: string, now: number, locale: Locale) {
  if (Date.parse(deadline) <= now)
    return { ko: "신청 마감", en: "Closed", zh: "已截止" }[locale];
  const days =
    (Date.parse(campaignDay(deadline)) - Date.parse(campaignDay(now))) /
    86_400_000;
  if (days === 0)
    return { ko: "오늘 마감", en: "Closes today", zh: "今日截止" }[locale];
  return {
    ko: `마감 D-${days}`,
    en: `Closes in ${days} ${days === 1 ? "day" : "days"}`,
    zh: `距截止 ${days} 天`,
  }[locale];
}
