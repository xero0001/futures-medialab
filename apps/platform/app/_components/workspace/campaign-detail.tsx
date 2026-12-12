"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  Modal,
  ModalContainer,
  ModalContent,
  ModalNavigation,
  ModalNavigationButton,
  ModalTrigger,
  Typography,
} from "@montage-ui/core";
import { ArrowLeft, Gamepad2 } from "lucide-react";
import { ActionButton } from "@futures-medialab/ui/action-button";
import type { CampaignArtwork } from "../../../lib/campaign-artwork";
import type { Locale } from "../landing-copy";
import type { CampaignSection } from "./campaign-navigation";
import {
  hasPublishedMetrics,
  reportingTotalKeys,
  type PublishedMetricTotals,
} from "../../../lib/reporting-display";
import { metricLabel } from "./reporting-shared";
import { productionText } from "./production-shared";
import styles from "./campaign-detail.module.css";

export function campaignDesign(value: string | null) {
  return value === "document" || value === "results" ? value : "cover";
}

export function dateLabel(value: string | null, locale: Locale) {
  if (!value || !Number.isFinite(Date.parse(value))) return "—";
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(value));
}

export function CampaignHeader({
  campaign,
  locale,
  status,
  design,
  backHref,
  backLabel,
  children,
}: {
  campaign: CampaignArtwork & {
    title: string;
    isDemo: boolean;
    type: "MANAGED" | "OPEN_BIDDING";
    updatedAt: string;
  };
  locale: Locale;
  status: ReactNode;
  design: ReturnType<typeof campaignDesign>;
  backHref: string;
  backLabel: string;
  children?: ReactNode;
}) {
  const t = productionText(locale);
  const [coverFailed, setCoverFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);
  const cover = !coverFailed && campaign.coverImageUrl;
  const icon = !iconFailed && campaign.gameIconUrl !== "/games/placeholder.svg" && campaign.gameIconUrl;
  const game = campaign.gameName;
  const title = campaign.isDemo ? campaign.title.replace(/^\[(Demo|시연)\]\s*/i, "") : campaign.title;

  return (
    <header className={styles.header}>
      <div className={styles.toolbar}>
        <Link className={styles.back} href={backHref}>
          <ArrowLeft size={17} aria-hidden />
          {backLabel}
        </Link>
        {children}
      </div>
      <div className={styles.hero} data-cover={Boolean(cover)}>
        {cover && (
          <div className={styles.art}>
            <Image
              src={cover}
              alt=""
              fill
              loading="eager"
              sizes={design === "document" ? "320px" : "(max-width: 700px) 100vw, 1200px"}
              onError={() => setCoverFailed(true)}
            />
            {cover === "/demo/nte/city-key-art.jpg" && <small>© Hotta Studio / Perfect World</small>}
          </div>
        )}
        <div className={styles.identity}>
          <div className={styles.game}>
            <span className={styles.icon}>
              {icon ? (
                <Image
                  src={icon}
                  alt=""
                  width={48}
                  height={48}
                  referrerPolicy="no-referrer"
                  unoptimized
                  onError={() => setIconFailed(true)}
                />
              ) : (
                <Gamepad2 size={26} aria-hidden />
              )}
            </span>
            <div>
              {campaign.gameSourceUrl ? (
                <a href={campaign.gameSourceUrl} target="_blank" rel="noopener noreferrer">
                  {game || t("공식 사이트", "Official website", "官方网站")}
                </a>
              ) : (
                game
              )}
            </div>
          </div>
          <Typography as="h1" variant={design === "cover" ? "title2" : "title3"} weight="bold">
            {title || campaign.title}
          </Typography>
          <div className={styles.meta}>
            <span className={styles.status}>{status}</span>
            <span>
              {campaign.type === "MANAGED" ? "Managed" : "Open"}
              {campaign.isDemo && t(" · 데모", " · Demo", " · 演示")}
            </span>
            <time dateTime={campaign.updatedAt}>
              {t("최종 업데이트", "Last updated", "最后更新")} {dateLabel(campaign.updatedAt, locale)}
            </time>
          </div>
        </div>
      </div>
    </header>
  );
}

export function Section({
  id,
  locale,
  title,
  action,
  badge,
  children,
  panel,
  defaultOpen,
}: {
  id: Exclude<CampaignSection, "documents">;
  locale: Locale;
  title: string;
  action?: string;
  badge?: ReactNode;
  children: ReactNode;
  panel?: ReactNode;
  defaultOpen?: boolean;
}) {
  const t = productionText(locale);
  return (
    <section tabIndex={-1} className={styles.section} id={id} aria-labelledby={`${id}-title`}>
      <Modal
        defaultOpen={defaultOpen}
        onOpenChange={(open) => {
          if (open || defaultOpen === undefined) return;
          const url = new URL(window.location.href);
          if (url.searchParams.has("item")) {
            url.searchParams.delete("item");
            window.history.replaceState(null, "", url);
          }
        }}
      >
        <div className={styles.heading}>
          <div>
            <Typography as="h2" id={`${id}-title`} variant="heading1" weight="bold">
              {title}
            </Typography>
            {badge}
          </div>
          {panel && (
            <ModalTrigger>
              <ActionButton intent="text" size="small" aria-label={`${title} ${action}`}>
                {action}
              </ActionButton>
            </ModalTrigger>
          )}
        </div>
        {children}
        {panel && (
          <ModalContainer
            variant="popup"
            size="xlarge"
            xs={{ variant: "full" }}
            sm={{ variant: "popup" }}
            className={styles.dialog}
            lang={locale}
            style={{ width: id === "overview" ? 860 : 1060, minWidth: 0 }}
          >
            <ModalNavigation
              trailingContent={
                <ModalNavigationButton variant="close-button" aria-label={t("닫기", "Close", "关闭")} />
              }
            >
              {title}
            </ModalNavigation>
            <ModalContent verticalPadding="bottom-only">{panel}</ModalContent>
          </ModalContainer>
        )}
      </Modal>
    </section>
  );
}

export function Facts({ entries }: { entries: [string, ReactNode][] }) {
  return (
    <dl className={styles.facts}>
      {entries.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CampaignHighlights({
  count,
  totals,
  locale,
}: {
  count: number;
  totals?: PublishedMetricTotals;
  locale: Locale;
}) {
  if (!count || !totals || !hasPublishedMetrics(totals)) return null;
  const t = productionText(locale);
  const total = count.toLocaleString(locale);
  return (
    <section className={styles.highlights} aria-label={t("공개 성과 요약", "Published results", "已发布成效")}>
      <Facts
        entries={reportingTotalKeys.map((key) => {
          const { value, known } = totals[key];
          return [
            metricLabel(key, locale),
            <>
              {value === null ? t("미제공", "Not reported", "未提供") : BigInt(value).toLocaleString(locale)}
              {known > 0 && known < count && (
                <small>
                  {known.toLocaleString(locale)}/{total} {t("집계", "measured", "已统计")}
                </small>
              )}
            </>,
          ];
        })}
      />
      {count > 1 && (
        <p className={styles.totalNote}>
          {t(`공개 콘텐츠 ${total}건 합계`, `Totals across ${total} published items`, `${total} 项已发布内容的合计`)}
        </p>
      )}
    </section>
  );
}
