"use client";

import { useEffect, useState, type MouseEventHandler, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ProgressIndicator,
  SegmentedControl,
  SegmentedControlItem,
} from "@montage-ui/core";
import {
  IconLogoFacebookColor,
  IconLogoInstagramColor,
  IconLogoX,
  IconLogoYoutubeColor,
} from "@montage-ui/icon";
import { CalendarDays, Gamepad2, Twitch } from "lucide-react";
import type { Locale } from "../landing-copy";
import { campaignTimeZone, closingLabel } from "../../../lib/campaign-deadline";
import styles from "./campaign-card.module.css";

const columnOptions = [3, 4, 5] as const;
export type CampaignColumns = (typeof columnOptions)[number];

export function CampaignColumnPicker({
  columns,
  onChange,
  locale,
}: {
  columns: CampaignColumns;
  onChange: (columns: CampaignColumns) => void;
  locale: Locale;
}) {
  return (
    <div className={styles.picker}>
      <SegmentedControl
        size="small"
        value={String(columns)}
        aria-label={
          { ko: "캠페인 열 수", en: "Campaign grid columns", zh: "活动列数" }[
            locale
          ]
        }
        onValueChange={(value) => {
          const count = columnOptions.find(
            (option) => String(option) === value,
          );
          if (count) onChange(count);
        }}
      >
        {columnOptions.map((count) => (
          <SegmentedControlItem key={count} value={String(count)}>
            {
              { ko: `${count}열`, en: `${count} columns`, zh: `${count} 列` }[
                locale
              ]
            }
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
}

export function CampaignGrid({
  columns,
  children,
}: {
  columns: CampaignColumns;
  children: ReactNode;
}) {
  return (
    <div className={styles.grid} data-columns={columns}>
      {children}
    </div>
  );
}

function channelImage(src: string) {
  return <Image src={src} alt="" width={19} height={19} unoptimized />;
}

export const platformOptions = [
  {
    value: "chzzk",
    label: "치지직",
    icon: channelImage("/platform-icons/chzzk.png"),
  },
  {
    value: "soop",
    label: "SOOP",
    icon: channelImage("/platform-icons/soop.png"),
  },
  { value: "youtube", label: "YouTube", icon: <IconLogoYoutubeColor /> },
  {
    value: "tiktok",
    label: "TikTok",
    icon: channelImage("/platform-icons/tiktok.svg"),
  },
  { value: "instagram", label: "Instagram", icon: <IconLogoInstagramColor /> },
  { value: "twitch", label: "Twitch", icon: <Twitch /> },
  { value: "x", label: "X", icon: <IconLogoX /> },
  { value: "facebook", label: "Facebook", icon: <IconLogoFacebookColor /> },
];

export function CampaignPlatforms({ platforms }: { platforms: string[] }) {
  return (
    <span className={styles.channels}>
      {platforms.map((value) => {
        const channel = platformOptions.find(
          (option) => option.value === value.toLowerCase(),
        );
        return channel ? (
          <span
            key={value}
            role="img"
            aria-label={channel.label}
            title={channel.label}
          >
            {channel.icon}
          </span>
        ) : (
          <span key={value}>{value}</span>
        );
      })}
    </span>
  );
}

export function useCampaignClock() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = window.setInterval(update, 30_000);
    window.addEventListener("focus", update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);
  return now;
}

export function CampaignDeadline({
  value,
  now,
  locale,
  label,
  children,
}: {
  value: string;
  now: number;
  locale: Locale;
  label?: string;
  children?: ReactNode;
}) {
  const expired = Date.parse(value) <= now;
  const exactDate = new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: campaignTimeZone,
  }).format(new Date(value));
  const dateLabel = expired
    ? { ko: "마감됨", en: "Closed", zh: "已截止" }[locale]
    : (label ?? { ko: "마감", en: "Deadline", zh: "截止" }[locale]);
  return (
    <time
      className={styles.deadline}
      dateTime={value}
      title={exactDate}
      data-expired={expired}
    >
      <CalendarDays size={14} aria-hidden />
      {children ? (
        <span>
          {dateLabel} {children}
        </span>
      ) : (
        closingLabel(value, now, locale)
      )}
    </time>
  );
}

export function ContentApprovalProgress({
  completed,
  total,
  locale,
}: {
  completed: number;
  total: number;
  locale: Locale;
}) {
  const count = `${completed}/${total}`;
  const label = {
    ko: `콘텐츠 ${count}건 승인`,
    en: `${count} content items approved`,
    zh: `内容已批准 ${count} 项`,
  }[locale];
  return <CampaignProgress completed={completed} total={total} label={label} />;
}

export function RecruitmentProgress({
  recruitedCount,
  recruitmentTarget,
  locale,
}: {
  recruitedCount: number;
  recruitmentTarget: number | null;
  locale: Locale;
}) {
  if (recruitmentTarget === null) {
    return (
      <span className={styles.progress}>
        {
          { ko: "모집 인원 미정", en: "Target pending", zh: "招募人数待定" }[
            locale
          ]
        }
      </span>
    );
  }
  const count = `${recruitedCount}/${recruitmentTarget}`;
  const label = {
    ko: `${count}명 모집`,
    en: `${count} recruited`,
    zh: `已招募 ${count} 人`,
  }[locale];
  const ariaLabel = {
    ko: "크리에이터 모집 진행률",
    en: "Creator recruitment",
    zh: "创作者招募进度",
  }[locale];
  return (
    <CampaignProgress
      completed={recruitedCount}
      total={recruitmentTarget}
      label={label}
      ariaLabel={ariaLabel}
    />
  );
}

function CampaignProgress({
  completed,
  total,
  label,
  ariaLabel = label,
}: {
  completed: number;
  total: number;
  label: string;
  ariaLabel?: string;
}) {
  if (total <= 0) return null;
  return (
    <span className={styles.progress}>
      {label}
      <ProgressIndicator
        aria-label={ariaLabel}
        aria-valuetext={label}
        percent={Math.min(100, Math.max(0, (completed / total) * 100))}
      />
    </span>
  );
}

type CardAction =
  { href: string; onOpen?: never } | { onOpen: MouseEventHandler<HTMLButtonElement>; href?: never };

type CardProps = CardAction & {
  title: string;
  artwork: string | null;
  icon?: string | null;
  demo?: boolean;
  status: ReactNode;
  platforms: string[];
  meta?: ReactNode;
  columns: CampaignColumns;
  index: number;
  children: ReactNode;
};

export function CampaignCard({
  title,
  artwork,
  icon,
  demo,
  status,
  platforms,
  meta,
  columns,
  index,
  href,
  onOpen,
  children,
}: CardProps) {
  const name = demo ? title.replace(/^\[Demo\]\s*/i, "") : title;
  return (
    <article className={styles.card}>
      <div className={styles.art}>
        {artwork ? (
          <Image
            alt=""
            fill
            src={artwork}
            className={styles.cover}
            loading={index < columns ? "eager" : "lazy"}
            sizes={`(max-width: 640px) 100vw, (max-width: 1023px) 50vw, ${Math.floor(100 / columns)}vw`}
          />
        ) : icon && icon !== "/games/placeholder.svg" ? (
          <Image
            alt=""
            src={icon}
            width={72}
            height={72}
            unoptimized
            referrerPolicy="no-referrer"
            className={styles.gameIcon}
          />
        ) : (
          <Gamepad2 aria-hidden className={styles.placeholder} />
        )}
        <div className={styles.badges}>
          <span className={styles.status}>{status}</span>
          {demo && <span className={styles.demo}>DEMO</span>}
        </div>
      </div>
      <div className={styles.body}>
        {(platforms.length > 0 || meta) && (
          <div className={styles.facts}>
            {platforms.length > 0 && (
              <CampaignPlatforms platforms={platforms} />
            )}
            {meta && <div className={styles.meta}>{meta}</div>}
          </div>
        )}
        <h3 className={styles.heading}>
          {href !== undefined ? (
            <Link href={href} className={styles.title}>
              {name}
            </Link>
          ) : (
            <button type="button" onClick={onOpen} className={styles.title}>
              {name}
            </button>
          )}
        </h3>
        <div className={styles.details}>{children}</div>
      </div>
    </article>
  );
}
