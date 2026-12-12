"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Button,
  Modal,
  ModalContainer,
  ModalContent,
  ModalNavigation,
  ModalNavigationButton,
  ModalTrigger,
  Typography,
} from "@montage-ui/core";
import { ArrowLeft, Gamepad2, MessageSquarePlus } from "lucide-react";
import { ActionButton } from "@futures-medialab/ui/action-button";
import type { Locale } from "../../_components/landing-copy";
import { platformOptions } from "../../_components/workspace/campaign-card";
import { CampaignSteps } from "../../_components/workspace/campaign-steps";
import { ProductionBadge, productionText } from "../../_components/workspace/production-shared";
import { metricLabel } from "../../_components/workspace/reporting-shared";
import { SettlementBadge } from "../../_components/workspace/settlement-shared";
import type { BrandProgressStage } from "../../../lib/brand-progress";
import { requestDraftPath } from "../../../lib/brand-request-draft";
import type { BrandCampaign, BrandCampaignDetail } from "../../../lib/brand-workspace-types";
import { splitDeliverable } from "../../../lib/campaign-copy";
import { reportingTotalKeys, summarizePublishedReports } from "../../../lib/reporting-display";
import { campaignMoney } from "../../../lib/settlement-display";
import { BrandBillingPanel } from "./brand-billing-panel";
import {
  CampaignNavigation,
  campaignSectionLabels,
  type CampaignSection,
} from "./brand-campaign-navigation";
import { BrandCampaignFacts, BrandCampaignProgress, useBrandProgress } from "./brand-campaign-progress";
import { BrandDocumentsPanel } from "./brand-documents-panel";
import { BrandProductionPanel } from "./brand-production-panel";
import { BrandProposalStatusBadge } from "./brand-proposal-status-badge";
import { BrandReportingPanel } from "./brand-reporting-panel";
import { OfficialProposalPanel } from "./official-proposal-panel";
import { ProposalChannelAvatar } from "./proposal-channel-avatar";
import styles from "./brand-campaign-detail.module.css";

type Design = "cover" | "document" | "results";

type DetailProps = {
  detail: BrandCampaignDetail;
  locale: Locale;
  canManage: boolean;
  requestHref: string;
  status: ReactNode;
  onRefresh: () => void;
};

function dateLabel(value: string | null, locale: Locale) {
  if (!value || !Number.isFinite(Date.parse(value))) return "—";
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(value));
}

function CampaignHeader({
  campaign,
  locale,
  canManage,
  status,
  requestHref,
  design,
}: Omit<DetailProps, "detail" | "onRefresh"> & { campaign: BrandCampaign; design: Design }) {
  const t = productionText(locale);
  const [coverFailed, setCoverFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);
  const cover = !coverFailed && campaign.coverImageUrl;
  const icon = !iconFailed && campaign.gameIconUrl !== "/games/placeholder.svg" && campaign.gameIconUrl;
  const game = campaign.gameName || campaign.brief?.gameName;
  const title = campaign.isDemo ? campaign.title.replace(/^\[(Demo|시연)\]\s*/i, "") : campaign.title;

  return (
    <header className={styles.header}>
      <div className={styles.toolbar}>
        <Link className={styles.back} href={`/advertiser/campaign?lang=${locale}`}>
          <ArrowLeft size={17} aria-hidden />
          {t("캠페인 목록", "All campaigns", "活动列表")}
        </Link>
        {campaign.status === "DRAFT" && canManage ? (
          <Button as={Link} size="small" href={`${requestDraftPath(campaign)}&lang=${locale}`}>
            {t("브리프 이어 쓰기", "Continue brief", "继续填写简报")}
          </Button>
        ) : (
          <Button
            as={Link}
            size="small"
            href={requestHref}
            variant="outlined"
            color="assistive"
            leadingContent={<MessageSquarePlus size={16} />}
          >
            {t("관련 요청하기", "Send a request", "提交相关请求")}
          </Button>
        )}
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

function Section({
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
  action: string;
  badge?: ReactNode;
  children: ReactNode;
  panel: ReactNode;
  defaultOpen?: boolean;
}) {
  const t = productionText(locale);
  return (
    <section tabIndex={-1} className={styles.section} id={id} aria-labelledby={`${id}-title`}>
      <Modal
        defaultOpen={defaultOpen}
        onOpenChange={(open) => {
          if (open || id !== "production") return;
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
          <ModalTrigger>
            <ActionButton intent="text" size="small" aria-label={`${title} ${action}`}>
              {action}
            </ActionButton>
          </ModalTrigger>
        </div>
        {children}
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
      </Modal>
    </section>
  );
}

function Facts({ entries }: { entries: [string, ReactNode][] }) {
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

export function BrandCampaignPage({
  detail,
  locale,
  status,
  requestHref,
  canManage,
  onRefresh,
}: DetailProps) {
  const t = productionText(locale);
  const params = useSearchParams();
  const variant = params.get("design");
  const design: Design = variant === "document" || variant === "results" ? variant : "cover";
  const labels = campaignSectionLabels(locale);
  const { campaign, proposals, deliverables, performance, invoices } = detail;
  const summary = useBrandProgress(detail, locale);
  const proposal = proposals.find((item) => item.isLatest) ?? proposals[0];
  const approved = proposal?.items.filter((row) => row.status === "APPROVED").length ?? 0;
  const creators = new Set(proposal?.items.map((row) => row.creatorName));
  const info = t("안내 보기", "Learn more", "查看说明");
  const item = deliverables.find((row) => row.status === "BRAND_REVIEW") ?? deliverables[0];
  const report = summarizePublishedReports(performance.items);
  const leadWithResults = design === "results" && report.count > 0;
  const metrics = (
    <Facts
      entries={reportingTotalKeys.map((key) => {
        const { value, known } = report.totals[key];
        const missing = report.allPending
          ? t("집계 중", "Pending", "统计中")
          : t("미제공", "Not reported", "未提供");
        return [
          metricLabel(key, locale),
          <>
            {value === null ? missing : value.toLocaleString(locale)}
            {known > 0 && known < report.count && (
              <small>
                {known}/{report.count} {t("집계", "measured", "已统计")}
              </small>
            )}
          </>,
        ];
      })}
    />
  );
  const [invoice] = invoices;
  const brief = campaign.brief;
  const budget =
    campaign.budgetAmount === null
      ? t("미입력", "Not entered", "未填写")
      : campaignMoney(campaign.budgetAmount, campaign.currency, locale);
  const platformLabel = (value: string) =>
    platformOptions.find((option) => option.value === value.toLowerCase())?.label ?? value;
  const platforms = campaign.platforms.map(platformLabel).join(", ");
  const creatorCount = brief?.creatorCount || campaign.recruitmentTarget;
  const people = creatorCount ? t(`${creatorCount}명`, String(creatorCount), `${creatorCount} 人`) : "—";
  const panelProps = { locale, requestHref, canManage, onRefresh };

  return (
    <div className={styles.page} data-design={design}>
      <CampaignHeader
        design={design}
        campaign={campaign}
        locale={locale}
        status={status}
        requestHref={requestHref}
        canManage={canManage}
      />
      {leadWithResults && (
        <section
          className={styles.highlights}
          aria-label={t("공개 성과 요약", "Published results", "已发布成效")}
        >
          {metrics}
        </section>
      )}
      <div className={styles.layout}>
        <CampaignNavigation locale={locale} />
        <div className={styles.main}>
          <Section
            id="overview"
            locale={locale}
            title={labels.overview}
            action={t("상세 보기", "View details", "查看详情")}
            panel={
              <Brief
                detail={detail}
                locale={locale}
                summary={summary}
                budget={budget}
                people={people}
                platforms={platforms}
              />
            }
          >
            <BrandCampaignProgress detail={detail} locale={locale} summary={summary} design={design} />
            {(brief?.goal || campaign.summary) && (
              <p className={styles.goal}>{brief?.goal || campaign.summary}</p>
            )}
            <Facts
              entries={[
                [t("요청 예산", "Requested budget", "请求预算"), budget],
                [t("플랫폼", "Platforms", "平台"), platforms || "—"],
                [t("희망 인원", "Requested creators", "期望人数"), people],
                [
                  t("콘텐츠 마감", "Content deadline", "内容截止日"),
                  dateLabel(campaign.contentDeadline ?? brief?.desiredDate ?? null, locale),
                ],
              ]}
            />
          </Section>

          <Section
            id="proposal"
            locale={locale}
            title={labels.proposal}
            badge={proposal && <BrandProposalStatusBadge status={proposal.status} locale={locale} />}
            action={proposal ? t("제안서 보기", "View proposal", "查看提案") : info}
            panel={<OfficialProposalPanel {...panelProps} proposals={proposals} />}
          >
            {proposal ? (
              <Facts
                entries={[
                  [
                    t("제안 총액", "Proposal total", "提案总额"),
                    campaignMoney(proposal.totalAmount, proposal.currency, locale),
                  ],
                  [
                    t("크리에이터", "Creators", "达人"),
                    t(`${creators.size}명`, String(creators.size), `${creators.size} 人`),
                  ],
                  [
                    t("승인된 구성", "Items approved", "已批准项目"),
                    `${approved} / ${proposal.items.length}`,
                  ],
                  [t("발행일", "Issued", "发出日期"), dateLabel(proposal.publishedAt, locale)],
                ]}
              />
            ) : (
              <p className={styles.empty}>
                {t(
                  "아직 공유된 공식 제안이 없습니다.",
                  "No proposal has been shared yet.",
                  "暂无已共享的正式提案。",
                )}
              </p>
            )}
          </Section>

          <Section
            id="production"
            locale={locale}
            title={labels.production}
            badge={
              item &&
              deliverables.length === 1 && <ProductionBadge status={item.status} locale={locale} />
            }
            action={item ? t("제작물 보기", "View content", "查看制作内容") : info}
            defaultOpen={deliverables.some((row) => row.id === params.get("item"))}
            panel={<BrandProductionPanel {...panelProps} items={deliverables} artwork={campaign} />}
          >
            {item ? (
              <div className={styles.production}>
                <ProposalChannelAvatar
                  name={item.creatorName}
                  channelUrl={item.channelUrl}
                  thumbnailUrl={
                    proposal?.items.find((row) => row.id === item.proposalItemId)?.channelThumbnailUrl
                  }
                  alt=""
                />
                <div>
                  <strong>{splitDeliverable(item.deliverables).title || item.creatorName}</strong>
                  <p>
                    {item.creatorName} · {platformLabel(item.platform)}
                  </p>
                </div>
                {deliverables.length > 1 && (
                  <span>
                    {t("승인 완료", "Approved", "已批准")}{" "}
                    {deliverables.filter((row) => row.status === "APPROVED").length} /{" "}
                    {deliverables.length}
                  </span>
                )}
              </div>
            ) : (
              <p className={styles.empty}>
                {t("아직 등록된 제작물이 없습니다.", "No content has been added yet.", "暂无制作内容。")}
              </p>
            )}
          </Section>

          <Section
            id="performance"
            locale={locale}
            title={labels.performance}
            action={performance.items.length ? t("보고서 보기", "View report", "查看报告") : info}
            panel={
              <BrandReportingPanel items={performance.items} locale={locale} requestHref={requestHref} />
            }
          >
            {report.count ? (
              leadWithResults ? (
                <Facts
                  entries={[
                    [t("공개 콘텐츠", "Published items", "已发布内容"), report.count],
                    [
                      t("집계 기준일", "Measured", "统计日期"),
                      report.commonMetricsAsOf
                        ? dateLabel(report.commonMetricsAsOf, locale)
                        : report.allPending
                          ? t("집계 중", "Pending", "统计中")
                          : t("보고서별 상이", "Varies by report", "按报告区分"),
                    ],
                  ]}
                />
              ) : (
                metrics
              )
            ) : (
              <p className={styles.empty}>
                {t(
                  "아직 공개된 성과 보고서가 없습니다.",
                  "No performance reports have been published yet.",
                  "暂无公开的成效报告。",
                )}
              </p>
            )}
          </Section>

          <Section
            id="settlement"
            locale={locale}
            title={labels.settlement}
            badge={
              invoice &&
              invoices.length === 1 && (
                <SettlementBadge status={invoice.status} viewer="brand" locale={locale} />
              )
            }
            action={invoice ? t("청구 내역 보기", "View invoices", "查看账单") : info}
            panel={<BrandBillingPanel invoices={invoices} locale={locale} scope="campaign" />}
          >
            {invoice ? (
              invoices.map((row) => (
                <Facts
                  key={row.id}
                  entries={[
                    [
                      t("청구 금액", "Amount", "账单金额"),
                      campaignMoney(row.amount, row.currency, locale),
                    ],
                    [t("발행일", "Issued", "出具日期"), dateLabel(row.issuedAt, locale)],
                    [t("납부 기한", "Payment due", "付款期限"), dateLabel(row.dueAt, locale)],
                    [
                      t("입금 확인일", "Payment confirmed", "收款日期"),
                      row.paidAt ? dateLabel(row.paidAt, locale) : t("확인 대기", "Pending", "待确认"),
                    ],
                  ]}
                />
              ))
            ) : (
              <p className={styles.empty}>
                {t(
                  "아직 발행된 청구서가 없습니다.",
                  "No invoices have been issued yet.",
                  "暂无已出具的账单。",
                )}
              </p>
            )}
          </Section>

          <div tabIndex={-1} className={styles.section} id="documents">
            <BrandDocumentsPanel
              locale={locale}
              campaignId={campaign.id}
              campaignTitle={campaign.title}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Brief({
  detail,
  locale,
  summary,
  budget,
  people,
  platforms,
}: Pick<DetailProps, "detail" | "locale"> & {
  summary: ReturnType<typeof useBrandProgress>;
  budget: string;
  people: string;
  platforms: string;
}) {
  const t = productionText(locale);
  const { campaign, requests } = detail;
  const { brief } = campaign;
  const stepLabels: Record<BrandProgressStage, string> = {
    brief: t("요청 작성", "Brief", "填写需求"),
    intake: t("접수 검토", "Intake", "受理审核"),
    sourcing:
      campaign.type === "MANAGED"
        ? t("크리에이터 섭외", "Creator sourcing", "达人邀约")
        : t("파트너 모집", "Partner recruitment", "合作方招募"),
    proposal: t("공식 제안", "Official proposal", "正式提案"),
    production: t("제작·검수", "Production & review", "制作与审核"),
    reporting: t("게시·성과", "Publication & results", "发布与成效"),
    completion: t("완료·청구", "Completion & billing", "完成与账单"),
  };
  const preferences = {
    balanced: t("균형 중심", "Balanced", "均衡"),
    reach: t("도달 중심", "Reach", "触达"),
    efficient: t("효율 중심", "Efficiency", "效率"),
  };
  return (
    <div className={styles.brief}>
      <CampaignSteps
        locale={locale}
        labels={Object.values(stepLabels)}
        step={
          campaign.status === "CANCELED"
            ? null
            : Object.keys(stepLabels).indexOf(summary.progress.stage) + 1
        }
        complete={summary.progress.state === "complete"}
        note={summary.current.title}
      />
      <BrandCampaignFacts detail={detail} locale={locale} />
      <h3>{t("캠페인 브리프", "Campaign brief", "活动简报")}</h3>
      <Facts
        entries={[
          [t("목표", "Goal", "目标"), brief?.goal || "—"],
          [t("요청 예산", "Requested budget", "请求预算"), budget],
          [t("게임명", "Game name", "游戏名称"), brief?.gameName || campaign.gameName || "—"],
          [t("장르명", "Genre", "游戏类型"), brief?.genre || campaign.categories.join(", ") || "—"],
          [t("타깃 지역", "Target regions", "目标地区"), campaign.regions.join(", ") || "—"],
          [t("플랫폼", "Platforms", "平台"), platforms || "—"],
          [t("콘텐츠 형식", "Content format", "内容形式"), brief?.contentFormat || "—"],
          [t("희망 인원", "Requested creators", "期望人数"), people],
          [
            t("희망 일정", "Preferred date", "期望日期"),
            dateLabel(brief?.desiredDate || campaign.contentDeadline, locale),
          ],
          [
            t("구성 선호", "Composition preference", "组合偏好"),
            brief?.compositionPreference ? preferences[brief.compositionPreference] : "—",
          ],
          [t("상세 요청", "Brief details", "详细需求"), brief?.note || campaign.summary || "—"],
        ]}
      />
      <h3>{t("연결된 요청", "Related requests", "相关请求")}</h3>
      {requests.length ? (
        requests.map((request) => (
          <Link
            className={styles.request}
            key={request.id}
            href={`/advertiser/requests?request=${encodeURIComponent(request.id)}&lang=${locale}`}
          >
            {request.title}
            <time dateTime={request.updatedAt}>{dateLabel(request.updatedAt, locale)}</time>
          </Link>
        ))
      ) : (
        <p className={styles.empty}>
          {t("연결된 요청이 없습니다.", "No related requests yet.", "暂无相关请求。")}
        </p>
      )}
    </div>
  );
}
