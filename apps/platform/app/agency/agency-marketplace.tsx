"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  FileText,
  FolderOpen,
  Gamepad2,
  Twitch,
  RefreshCw,
  Search,
  Users,
  X,
} from "lucide-react";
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
import {
  campaignDay,
  campaignTimeZone,
  closingLabel,
} from "../../lib/campaign-deadline";
import type {
  AgencyApplication,
  AgencyCampaign,
} from "../../lib/campaign-marketplace-types";
import type { Locale } from "../_components/landing-copy";
import {
  WorkspaceTabs,
  WorkspaceSelect as ProfileSelect,
  WorkspaceButton,
  WorkspaceInput,
} from "../_components/workspace/workspace-controls";
import { ApplicationComposerModal } from "./agency-application-composer";
import { agencyCopy, agencyText } from "./agency-workspace-copy";
import "./agency-marketplace-design.css";

type MarketplaceData = {
  campaigns: AgencyCampaign[];
  applications: AgencyApplication[];
  account: { role: "OWNER" | "ADMIN" | "MEMBER"; status: "ACTIVE" | "PENDING" };
};
type MarketplaceProps = {
  locale: Locale;
  section: "offers" | "projects";
  status: "ACTIVE" | "PENDING";
  role: "OWNER" | "ADMIN" | "MEMBER";
  onExplore: () => void;
  onProjects: () => void;
};
type Mutation =
  | {
      action: "apply";
      campaignId: string;
      proposal: string;
      proposedAmount?: string;
    }
  | { action: "withdraw"; applicationId: string };
const columnOptions = [3, 4, 5] as const;
const defaultFilters = {
  query: "",
  platform: "",
  followers: "",
  start: "",
  end: "",
  sort: "newest",
};
const themes = ["violet", "cyan", "blue", "green", "rose"];

function channelImage(src: string) {
  return <Image src={src} alt="" width={19} height={19} unoptimized />;
}

const platformOptions = [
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

function CampaignPlatforms({ platforms }: { platforms: string[] }) {
  return (
    <span className="cwa-channel-icons">
      {platforms.map((value) => {
        const channel = platformOptions.find(
          (option) => option.value === value,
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

function RecruitmentProgress({
  campaign,
  locale,
}: {
  campaign: AgencyCampaign;
  locale: Locale;
}) {
  const { recruitedCount, recruitmentTarget } = campaign;
  if (recruitmentTarget === null)
    return (
      <span className="cwa-recruitment">
        {agencyText(locale, "Target pending", "모집 인원 미정", "招募人数待定")}
      </span>
    );
  const count = `${recruitedCount}/${recruitmentTarget}`;
  const label = agencyText(
    locale,
    `${count} recruited`,
    `${count}명 모집`,
    `已招募 ${count} 人`,
  );
  return (
    <span className="cwa-recruitment">
      {label}
      <ProgressIndicator
        aria-label={agencyText(
          locale,
          "Creator recruitment",
          "크리에이터 모집 진행률",
          "创作者招募进度",
        )}
        aria-valuetext={label}
        percent={Math.min(100, (recruitedCount / recruitmentTarget) * 100)}
      />
    </span>
  );
}

function date(value: string | null, locale: Locale) {
  return value
    ? new Intl.DateTimeFormat(locale, {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }).format(new Date(value))
    : "—";
}
function amount(value: string | null, currency: string, locale: Locale) {
  return value === null
    ? "—"
    : new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        currencyDisplay: "code",
        maximumFractionDigits: 2,
      }).format(Number(value));
}
function applicationLabel(status: string, locale: Locale) {
  const labels: Record<string, [string, string, string]> = {
    SUBMITTED: ["Application submitted", "신청 접수", "申请已提交"],
    SHORTLISTED: ["Shortlisted", "검토 대상", "入围"],
    ACCEPTED: ["Accepted", "선정됨", "已录用"],
    REJECTED: ["Not selected", "미선정", "未录用"],
    WITHDRAWN: ["Withdrawn", "신청 철회", "已撤回"],
  };
  return labels[status] ? agencyText(locale, ...labels[status]) : status;
}
function failureText(code: string, locale: Locale) {
  const messages: Record<string, [string, string, string]> = {
    UNAUTHORIZED: [
      "Your session expired. Please log in again.",
      "로그인이 만료되었습니다. 다시 로그인해 주세요.",
      "登录已过期，请重新登录。",
    ],
    APPROVAL_REQUIRED: [
      "Your organization needs approval before accessing live campaigns.",
      "조직 승인 후 실제 캠페인을 이용할 수 있습니다.",
      "组织获批后可访问真实活动。",
    ],
    FORBIDDEN: [
      "Your account does not have permission for this action.",
      "이 작업을 수행할 권한이 없습니다.",
      "您的账户没有操作权限。",
    ],
    ALREADY_APPLIED: [
      "Your organization has already applied. Refresh to view its application.",
      "이미 신청한 캠페인입니다. 새로고침하여 신청 내역을 확인하세요.",
      "组织已申请该活动，请刷新查看。",
    ],
    CAMPAIGN_CLOSED: [
      "This campaign is no longer accepting applications. Refresh to see current campaigns.",
      "신청이 종료된 캠페인입니다. 새로고침하여 현재 모집 중인 캠페인을 확인하세요.",
      "此活动已停止接受申请，请刷新查看正在招募的活动。",
    ],
    LIMIT_REACHED: [
      "Your organization has reached its application limit. Please contact the operations team.",
      "조직의 신청 한도에 도달했습니다. 운영팀에 문의해 주세요.",
      "组织已达到申请上限，请联系运营团队。",
    ],
    INVALID_STATE: [
      "This campaign or application has changed. Refresh and try again.",
      "캠페인 또는 신청 상태가 변경되었습니다. 새로고침 후 확인하세요.",
      "活动或申请状态已更改，请刷新重试。",
    ],
    CONFLICT: [
      "Another update was processed. Refresh before trying again.",
      "다른 변경이 처리되었습니다. 새로고침 후 다시 시도하세요.",
      "其他更新已处理，请刷新重试。",
    ],
    RATE_LIMITED: [
      "Too many requests. Please wait a minute and try again.",
      "요청이 많습니다. 잠시 후 다시 시도하세요.",
      "请求过多，请稍后重试。",
    ],
    INVALID_INPUT: [
      "Check the proposal and amount, then try again.",
      "제안 내용과 금액을 확인해 주세요.",
      "请检查提案内容和金额。",
    ],
  };
  return messages[code]
    ? agencyText(locale, ...messages[code])
    : agencyText(
        locale,
        "We could not complete the request. Please refresh and try again.",
        "요청을 처리하지 못했습니다. 새로고침 후 다시 시도하세요.",
        "无法完成请求，请刷新重试。",
      );
}

export function AgencyMarketplace({
  locale,
  section,
  status,
  role,
  onExplore,
  onProjects,
}: MarketplaceProps) {
  const copy = agencyCopy[locale];
  const t = (en: string, ko: string, zh: string) =>
    agencyText(locale, en, ko, zh);
  const [data, setData] = useState<MarketplaceData | null>(null);
  const [loading, setLoading] = useState(status === "ACTIVE");
  const [errorCode, setErrorCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<"applied" | "withdrawn" | "">("");
  const [columns, setColumns] = useState<(typeof columnOptions)[number]>(3);
  const [filters, setFilters] = useState(defaultFilters);
  const [applicationStatus, setApplicationStatus] = useState("");
  const [applicationQuery, setApplicationQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [composeCampaign, setComposeCampaign] = useState<AgencyCampaign | null>(
    null,
  );
  const request = useRef<AbortController | null>(null);
  const mutationInFlight = useRef(false);
  const [now, setNow] = useState<number | null>(null);

  const load = useCallback(() => {
    if (status !== "ACTIVE") return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    return fetch("/api/agency/campaigns", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok) {
          setErrorCode(
            typeof result.code === "string" ? result.code : "UNAVAILABLE",
          );
          setData(null);
        } else if (
          Array.isArray(result.campaigns) &&
          Array.isArray(result.applications) &&
          result.account
        ) {
          setErrorCode("");
          setData(result as MarketplaceData);
          setNow(Date.now());
        } else {
          setErrorCode("UNAVAILABLE");
          setData(null);
        }
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setErrorCode("UNAVAILABLE");
        setData(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
  }, [status]);

  function refresh() {
    setLoading(true);
    setErrorCode("");
    return load();
  }

  useEffect(() => {
    void load();
    const onFocus = () => {
      setNow(Date.now());
    };
    const changed = () => {
      void load();
    };
    window.addEventListener("agency:applications-changed", changed);
    window.addEventListener("focus", onFocus);
    const timer = window.setInterval(onFocus, 30_000);
    return () => {
      request.current?.abort();
      window.removeEventListener("agency:applications-changed", changed);
      window.removeEventListener("focus", onFocus);
      window.clearInterval(timer);
    };
  }, [load]);

  const canManage =
    status === "ACTIVE" &&
    role !== "MEMBER" &&
    data?.account.status === "ACTIVE" &&
    data.account.role !== "MEMBER";
  const campaigns = data?.campaigns ?? [];
  const selected =
    campaigns.find((campaign) => campaign.id === selectedId) ?? null;
  const compact = (value: number) =>
    new Intl.NumberFormat(locale, { notation: "compact" }).format(value);
  function audience({ followerMin, followerMax }: AgencyCampaign) {
    if (followerMax !== null)
      return `${compact(followerMin ?? 0)}–${compact(followerMax)}`;
    if (followerMin === null) return copy.anyFollowers;
    const minimum = compact(followerMin);
    return t(`${minimum}+`, `${minimum} 이상`, `${minimum} 以上`);
  }
  const invalidDates = Boolean(
    filters.start && filters.end && filters.start > filters.end,
  );
  const offers = campaigns
    .filter((campaign) => {
      const day = campaign.applicationDeadline
        ? campaignDay(campaign.applicationDeadline)
        : "";
      const followers = Number(filters.followers);
      return (
        !invalidDates &&
        (!filters.query ||
          `${campaign.title} ${campaign.summary}`
            .toLowerCase()
            .includes(filters.query.toLowerCase().trim())) &&
        (!filters.platform || campaign.platforms.includes(filters.platform)) &&
        (!filters.followers ||
          ((campaign.followerMin === null ||
            campaign.followerMin <= followers) &&
            (campaign.followerMax === null ||
              campaign.followerMax >= followers))) &&
        (!filters.start || Boolean(day && day >= filters.start)) &&
        (!filters.end || Boolean(day && day <= filters.end))
      );
    })
    .sort((a, b) =>
      filters.sort === "closing"
        ? (a.applicationDeadline ?? "9999").localeCompare(
            b.applicationDeadline ?? "9999",
          )
        : (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
    );
  const advancedFilterCount = [
    filters.followers,
    filters.start,
    filters.end,
  ].filter(Boolean).length;
  const hasFilters = Boolean(
    filters.query ||
    filters.platform ||
    advancedFilterCount ||
    filters.sort !== "newest",
  );
  const applications = (data?.applications ?? []).filter(
    (a) => !a.hasCreatorRows,
  );
  const filteredApplications = applications.filter(
    (application) =>
      (!applicationStatus || application.status === applicationStatus) &&
      (!applicationQuery.trim() ||
        `${application.campaignTitle} ${application.proposal}`
          .toLowerCase()
          .includes(applicationQuery.toLowerCase().trim())),
  );

  function updateFilter(key: keyof typeof defaultFilters, value: string) {
    setFilters((current) => ({
      ...current,
      [key]: value,
    }));
  }
  function select(
    key: keyof typeof defaultFilters,
    label: string,
    options: { value: string; label: string }[],
  ) {
    return (
      <ProfileSelect
        id={`agency-${key}`}
        label={label}
        placeholder={key === "platform" ? copy.allPlatforms : copy.any}
        value={filters[key]}
        onChange={(value) => updateFilter(key, value)}
        options={options}
      />
    );
  }
  async function mutate(input: Mutation) {
    if (!canManage || mutationInFlight.current) return false;
    mutationInFlight.current = true;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/agency/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          typeof result.code === "string" ? result.code : "UNAVAILABLE",
        );
      setNotice(input.action === "apply" ? "applied" : "withdrawn");
      await refresh();
      return true;
    } catch (error) {
      throw error instanceof Error ? error : new Error("UNAVAILABLE");
    } finally {
      mutationInFlight.current = false;
      setBusy(false);
    }
  }

  if (status === "PENDING")
    return (
      <section className="cwa-empty">
        <FolderOpen size={36} aria-hidden="true" />
        <h2>{copy.applyPending}</h2>
        <p>
          {t(
            "Published campaigns and applications become available when your organization is approved.",
            "조직이 승인되면 공개 캠페인과 신청 기능을 이용할 수 있습니다.",
            "组织获批后即可查看已发布活动并申请。",
          )}
        </p>
        <Link className="cwa-button" href={`/onboarding/agency?lang=${locale}`}>
          {copy.reviewProfile}
        </Link>
      </section>
    );

  return (
    <div className={`cwa-marketplace cwa-marketplace-${section}`}>
      <div className="cwa-catalog-toolbar">
        {section === "offers" ? (
          <SegmentedControl
            className="cwa-column-picker"
            size="small"
            aria-label={t("Campaign grid columns", "캠페인 열 수", "活动列数")}
            value={String(columns)}
            onValueChange={(value) =>
              setColumns(
                columnOptions.find((count) => count === Number(value)) ?? 3,
              )
            }
          >
            {columnOptions.map((count) => (
              <SegmentedControlItem key={count} value={String(count)}>
                {t(`${count} columns`, `${count}열`, `${count} 列`)}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        ) : (
          <p>
            {t(
              "View your organization's application history.",
              "우리 조직이 제출한 신청과 검토 상태를 확인하세요.",
              "查看组织提交的申请及审核状态。",
            )}
          </p>
        )}
        <div className="cwa-catalog-actions">
          <WorkspaceButton
            className="cwa-button"
            type="button"
            disabled={loading || busy}
            aria-label={t("Refresh", "새로고침", "刷新")}
            onClick={() => void refresh()}
          >
            <RefreshCw size={16} aria-hidden="true" />
            <span className="cwa-refresh-label">
              {t("Refresh", "새로고침", "刷新")}
            </span>
          </WorkspaceButton>
          {section === "offers" && (
            <WorkspaceButton
              type="button"
              className="cwa-button cwa-button-primary"
              onClick={onProjects}
            >
              <ClipboardList size={17} aria-hidden="true" />
              {t("Track submission status", "신청 상태 조회", "查看申请状态")}
            </WorkspaceButton>
          )}
        </div>
      </div>
      {data &&
        (data.campaigns.some((campaign) => campaign.isDemo) ||
          data.applications.some((application) => application.isDemo)) && (
          <aside
            className="cwa-demo-notice"
            aria-label={t("Demo data", "데모 데이터", "演示数据")}
          >
            <Gamepad2 size={19} aria-hidden="true" />
            <p>
              <span>
                {t(
                  "Campaigns marked DEMO have sample briefs, budgets and application outcomes.",
                  "DEMO 표시가 있는 캠페인의 모집 내용·예산·선정 결과는 체험용 예시입니다.",
                  "标有 DEMO 的活动，其招募内容、预算和录取结果均为演示示例。",
                )}
              </span>
            </p>
          </aside>
        )}
      {notice && (
        <p className="cwa-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          {notice === "applied"
            ? t(
                "Application submitted. You can follow its status in Application History.",
                "신청이 접수되었습니다. 신청 내역에서 상태를 확인하세요.",
                "申请已提交，可在申请记录中查看状态。",
              )
            : t(
                "Your application has been withdrawn.",
                "신청을 철회했습니다.",
                "申请已撤回。",
              )}
        </p>
      )}
      {errorCode && (
        <section className="cwa-api-error" role="alert">
          <p>{failureText(errorCode, locale)}</p>
          {errorCode === "UNAUTHORIZED" ? (
            <Link className="cwa-button" href={`/login?lang=${locale}`}>
              {t("Log in", "로그인", "登录")}
            </Link>
          ) : (
            <WorkspaceButton
              className="cwa-button"
              type="button"
              onClick={() => void refresh()}
            >
              {t("Try again", "다시 시도", "重试")}
            </WorkspaceButton>
          )}
        </section>
      )}
      {loading && (
        <p className="cwa-loading" role="status">
          {t(
            "Loading campaign data…",
            "캠페인 정보를 불러오는 중…",
            "正在加载活动数据…",
          )}
        </p>
      )}
      {data && section === "offers" && (
        <>
          <section className="cwa-filters" aria-label={copy.searchLabel}>
            <div className="cwa-search-row">
              <label className="cwa-search-input">
                <Search size={19} aria-hidden="true" />
                <WorkspaceInput
                  aria-label={copy.searchLabel}
                  placeholder={t(
                    "Search title or brief…",
                    "캠페인 이름 또는 내용 검색…",
                    "搜索活动名称或内容…",
                  )}
                  value={filters.query}
                  onChange={(event) =>
                    updateFilter("query", event.target.value)
                  }
                />
              </label>
              {select("platform", copy.platform, [
                { value: "", label: copy.allPlatforms },
                ...platformOptions,
              ])}
              {select("sort", copy.sort, [
                { value: "newest", label: copy.newest },
                { value: "closing", label: copy.closing },
              ])}
              {hasFilters && (
                <button
                  className="cwa-filter-reset"
                  type="button"
                  onClick={() => setFilters(defaultFilters)}
                >
                  {copy.reset}
                </button>
              )}
            </div>
            <details className="cwa-extra-filters">
              <summary>
                {t("More filters", "상세 필터", "更多筛选")}
                {advancedFilterCount > 0 && ` (${advancedFilterCount})`}
              </summary>
              <div className="cwa-filter-grid cwa-live-filters">
                <label className="cwa-live-field">
                  <span>{copy.followers}</span>
                  <WorkspaceInput
                    type="number"
                    min="0"
                    step="1"
                    placeholder={copy.anyFollowers}
                    value={filters.followers}
                    onChange={(event) =>
                      updateFilter("followers", event.target.value)
                    }
                  />
                </label>
                <fieldset className="cwa-date-range">
                  <legend>{copy.deadline}</legend>
                  <div>
                    <WorkspaceInput
                      type="date"
                      aria-label={`${copy.deadline} ${copy.startDate}`}
                      value={filters.start}
                      onChange={(event) =>
                        updateFilter("start", event.target.value)
                      }
                    />
                    <span aria-hidden="true">–</span>
                    <WorkspaceInput
                      type="date"
                      aria-label={`${copy.deadline} ${copy.endDate}`}
                      value={filters.end}
                      onChange={(event) =>
                        updateFilter("end", event.target.value)
                      }
                    />
                  </div>
                </fieldset>
              </div>
            </details>
            {invalidDates && (
              <p className="cwa-date-error" role="alert">
                {copy.invalidDates}
              </p>
            )}
          </section>
          <div className="cwa-results-toolbar">
            <div className="cwa-results-title">
              <span aria-live="polite" aria-atomic="true">
                {t(
                  `${offers.length} campaigns`,
                  `${offers.length}개 캠페인`,
                  `${offers.length} 个活动`,
                )}
              </span>
            </div>
          </div>
          {offers.length ? (
            <div className="cwa-offers cwa-offers-board" data-columns={columns}>
              {offers.map((campaign, index) => {
                const title = campaign.isDemo
                  ? campaign.title.replace(/^\[Demo\]\s*/i, "")
                  : campaign.title;
                const expired =
                  now !== null &&
                  Boolean(
                    campaign.applicationDeadline &&
                    new Date(campaign.applicationDeadline).getTime() <= now,
                  );
                return (
                  <article className="cwa-offer" key={campaign.id}>
                    <div
                      className={`cwa-offer-art cwa-theme-${themes[index % themes.length]}${campaign.artworkUrl ? " has-artwork" : ""}`}
                    >
                      {campaign.artworkUrl ? (
                        <>
                          <Image
                            className="cwa-art-image"
                            loading={index < columns ? "eager" : "lazy"}
                            src={campaign.artworkUrl}
                            alt=""
                            fill
                            sizes={`(max-width: 640px) 100vw, (max-width: 1023px) 50vw, ${Math.floor(100 / columns)}vw`}
                          />
                          <span className="cwa-art-shade" aria-hidden="true" />
                        </>
                      ) : (
                        <>
                          <span className="cwa-art-orbit" />
                          <Gamepad2
                            className="cwa-art-icon"
                            size={104}
                            aria-hidden="true"
                          />
                        </>
                      )}
                      <span className="cwa-card-badge">
                        {campaign.application
                          ? applicationLabel(
                              campaign.application.status,
                              locale,
                            )
                          : expired
                            ? t("Closed", "마감", "已截止")
                            : t("Recruiting", "모집 중", "招募中")}
                      </span>
                      {campaign.isDemo && (
                        <span className="cwa-demo-badge">DEMO</span>
                      )}
                    </div>
                    <div className="cwa-offer-body">
                      <div className="cwa-campaign-facts">
                        <CampaignPlatforms platforms={campaign.platforms} />
                        <div className="cwa-recruitment-meta">
                          {campaign.applicationDeadline && now !== null && (
                            <time
                              dateTime={campaign.applicationDeadline}
                              className="cwa-closing"
                            >
                              <CalendarDays size={14} aria-hidden />
                              {closingLabel(
                                campaign.applicationDeadline,
                                now,
                                locale,
                              )}
                            </time>
                          )}
                          <RecruitmentProgress
                            campaign={campaign}
                            locale={locale}
                          />
                        </div>
                      </div>
                      <h2>
                        <button
                          type="button"
                          onClick={() => setSelectedId(campaign.id)}
                        >
                          {title}
                        </button>
                      </h2>
                      <div className="cwa-campaign-audience">
                        <Users size={14} aria-hidden />
                        <span>
                          {copy.followers} · {audience(campaign)}
                        </span>
                        <ArrowUpRight size={16} aria-hidden />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <section className="cwa-empty">
              <Search size={34} aria-hidden="true" />
              <h2>
                {campaigns.length
                  ? copy.noOffers
                  : t(
                      "No published campaigns yet",
                      "아직 공개된 캠페인이 없습니다",
                      "暂无已发布活动",
                    )}
              </h2>
              <p>
                {t(
                  "New campaigns appear after the operations team approves them. You can also try clearing the filters.",
                  "운영팀 승인 후 새 캠페인이 표시됩니다. 필터를 적용했다면 초기화해 보세요.",
                  "活动经运营审核后会显示。也可尝试清除筛选条件。",
                )}
              </p>
              <WorkspaceButton
                type="button"
                className="cwa-button"
                onClick={() => setFilters(defaultFilters)}
              >
                {copy.reset}
              </WorkspaceButton>
            </section>
          )}
        </>
      )}
      {data &&
        section === "projects" &&
        (data.applications.length ? (
          <section
            className="cwa-applications-panel"
            aria-label={t("Application history", "신청 내역", "申请记录")}
          >
            <WorkspaceTabs
              label={t("Application status", "신청 상태", "申请状态")}
              value={applicationStatus || "all"}
              onChange={(value) =>
                setApplicationStatus(value === "all" ? "" : value)
              }
              options={[
                "",
                "SUBMITTED",
                "SHORTLISTED",
                "ACCEPTED",
                "REJECTED",
                "WITHDRAWN",
              ].map((value) => ({
                value: value || "all",
                label: value
                  ? applicationLabel(value, locale)
                  : t("All", "전체", "全部"),
                count: value
                  ? applications.filter(
                      (application) => application.status === value,
                    ).length
                  : applications.length,
              }))}
            >
              <div className="cwa-application-search">
                <label className="cwa-search-input">
                  <Search size={17} aria-hidden="true" />
                  <WorkspaceInput
                    aria-label={t(
                      "Search applications",
                      "신청 내역 검색",
                      "搜索申请",
                    )}
                    placeholder={t(
                      "Search campaign or proposal",
                      "캠페인 또는 제안 내용 검색",
                      "搜索活动或提案",
                    )}
                    value={applicationQuery}
                    onChange={(event) =>
                      setApplicationQuery(event.target.value)
                    }
                  />
                </label>
                <span aria-live="polite">
                  {t(
                    `${filteredApplications.length} applications`,
                    `${filteredApplications.length}건`,
                    `${filteredApplications.length} 条申请`,
                  )}
                </span>
              </div>
              <div
                className="cwa-application-table-scroll"
                tabIndex={0}
                role="region"
                aria-label={t("Application list", "신청 목록", "申请列表")}
              >
                <table className="cwa-application-table">
                  <thead>
                    <tr>
                      <th scope="col">{t("Campaign", "캠페인", "活动")}</th>
                      <th scope="col">
                        {t("Status", "신청 상태", "申请状态")}
                      </th>
                      <th scope="col">
                        {t("Proposed amount", "제안 금액", "提案金额")}
                      </th>
                      <th scope="col">
                        {t("Last updated", "최근 업데이트", "最近更新")}
                      </th>
                      <th scope="col">{t("Details", "상세", "详情")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApplications.length ? (
                      filteredApplications.map((application) => (
                        <ApplicationRow
                          key={application.id}
                          application={application}
                          campaign={campaigns.find(
                            (campaign) =>
                              campaign.id === application.campaignId,
                          )}
                          locale={locale}
                          canManage={canManage}
                          busy={busy}
                          onMutate={mutate}
                        />
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="cwa-table-empty">
                          {t(
                            "No applications match your filters.",
                            "조건에 맞는 신청 내역이 없습니다.",
                            "暂无符合筛选条件的申请。",
                          )}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </WorkspaceTabs>
          </section>
        ) : (
          <section className="cwa-empty">
            <FolderOpen size={34} aria-hidden="true" />
            <h2>
              {t(
                "No applications yet",
                "아직 신청 내역이 없습니다",
                "暂无申请",
              )}
            </h2>
            <p>
              {t(
                "Open a campaign brief and submit a proposal to get started.",
                "캠페인 가이드를 열고 제안서를 제출해 보세요.",
                "打开活动详情并提交提案即可开始。",
              )}
            </p>
            <WorkspaceButton
              type="button"
              className="cwa-button cwa-button-primary"
              onClick={onExplore}
            >
              {t("Browse campaigns", "캠페인 둘러보기", "浏览活动")}
            </WorkspaceButton>
          </section>
        ))}
      <CampaignDrawer
        campaign={selected}
        locale={locale}
        now={now}
        canManage={canManage}
        busy={busy || loading}
        onClose={() => setSelectedId(null)}
        onMutate={mutate}
        onCompose={(campaign) => {
          setSelectedId(null);
          setComposeCampaign(campaign);
        }}
      />
      {composeCampaign && (
        <ApplicationComposerModal
          campaign={composeCampaign}
          onClose={() => setComposeCampaign(null)}
        />
      )}
    </div>
  );
}

function ApplicationRow({
  application,
  campaign,
  locale,
  canManage,
  busy,
  onMutate,
}: {
  application: AgencyApplication;
  campaign?: AgencyCampaign;
  locale: Locale;
  canManage: boolean;
  busy: boolean;
  onMutate: (input: Mutation) => Promise<boolean>;
}) {
  const t = (en: string, ko: string, zh: string) =>
    agencyText(locale, en, ko, zh);
  const [expanded, setExpanded] = useState(false);
  const detailId = `application-detail-${application.id}`;
  return (
    <>
      <tr>
        <td className="cwa-application-campaign">
          <strong>{application.campaignTitle}</strong>
          {campaign && <CampaignPlatforms platforms={campaign.platforms} />}
          {application.isDemo && (
            <span className="cwa-demo-label">
              {t("Demo application", "데모 신청", "演示申请")}
            </span>
          )}
        </td>
        <td>
          <span
            className="cwa-application-status"
            data-status={application.status}
          >
            {applicationLabel(application.status, locale)}
          </span>
        </td>
        <td>
          {amount(application.proposedAmount, application.currency, locale)}
        </td>
        <td>{date(application.updatedAt, locale)}</td>
        <td>
          <button
            type="button"
            className="cwa-application-expand"
            aria-label={`${t("View details", "상세 보기", "查看详情")}: ${application.campaignTitle}`}
            aria-expanded={expanded}
            aria-controls={detailId}
            onClick={() => setExpanded((current) => !current)}
          >
            {t("Details", "상세", "详情")}
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </td>
      </tr>
      <tr
        id={detailId}
        hidden={!expanded}
        className="cwa-application-detail-row"
      >
        <td colSpan={5}>
          <div className="cwa-application-detail">
            <div className="cwa-application-detail-heading">
              <h3>
                {t("Submitted proposal", "제출한 제안서", "已提交的提案")}
              </h3>
              <span>{date(application.createdAt, locale)}</span>
            </div>
            <p className="cwa-pre-line">{application.proposal}</p>
            <p className="cwa-application-recruitment">
              <strong>{t("Recruitment", "모집 상태", "招募状态")}</strong>
              {application.campaignStatus === "RECRUITING"
                ? t("Recruiting", "모집 중", "招募中")
                : t(
                    "Closed / not recruiting",
                    "모집 종료 / 비공개",
                    "已结束 / 不在招募",
                  )}
            </p>
            <WithdrawAction
              application={application}
              locale={locale}
              canManage={canManage}
              busy={busy}
              onMutate={onMutate}
            />
          </div>
        </td>
      </tr>
    </>
  );
}

function WithdrawAction({
  application,
  locale,
  canManage,
  busy,
  onMutate,
}: {
  application: AgencyApplication;
  locale: Locale;
  canManage: boolean;
  busy: boolean;
  onMutate: (input: Mutation) => Promise<boolean>;
}) {
  const t = (en: string, ko: string, zh: string) =>
    agencyText(locale, en, ko, zh);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  if (!canManage || !["SUBMITTED", "SHORTLISTED"].includes(application.status))
    return null;
  return (
    <div className="cwa-withdraw">
      {error && (
        <p className="cwa-date-error" role="alert">
          {failureText(error, locale)}
        </p>
      )}
      {confirming ? (
        <>
          <p>
            {t(
              "Withdraw this application? You cannot reapply to this campaign.",
              "신청을 철회할까요? 이 캠페인에는 다시 신청할 수 없습니다.",
              "确定撤回？撤回后无法重新申请本活动。",
            )}
          </p>
          <div className="cwa-inline-actions">
            <WorkspaceButton
              className="cwa-button"
              type="button"
              disabled={busy}
              onClick={async () => {
                setError("");
                try {
                  if (
                    await onMutate({
                      action: "withdraw",
                      applicationId: application.id,
                    })
                  )
                    setConfirming(false);
                } catch (error) {
                  setError(
                    error instanceof Error ? error.message : "UNAVAILABLE",
                  );
                }
              }}
            >
              {t("Confirm withdrawal", "철회 확정", "确认撤回")}
            </WorkspaceButton>
            <WorkspaceButton
              className="cwa-button"
              type="button"
              disabled={busy}
              onClick={() => setConfirming(false)}
            >
              {t("Keep application", "신청 유지", "保留申请")}
            </WorkspaceButton>
          </div>
        </>
      ) : (
        <WorkspaceButton
          className="cwa-button"
          type="button"
          disabled={busy}
          onClick={() => setConfirming(true)}
        >
          {t("Withdraw application", "신청 철회", "撤回申请")}
        </WorkspaceButton>
      )}
    </div>
  );
}

function CampaignDrawer({
  campaign,
  locale,
  now,
  canManage,
  busy,
  onClose,
  onMutate,
  onCompose,
}: {
  campaign: AgencyCampaign | null;
  locale: Locale;
  now: number | null;
  canManage: boolean;
  busy: boolean;
  onClose: () => void;
  onMutate: (input: Mutation) => Promise<boolean>;
  onCompose: (campaign: AgencyCampaign) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const copy = agencyCopy[locale];
  const t = (en: string, ko: string, zh: string) =>
    agencyText(locale, en, ko, zh);
  const id = campaign?.id;
  useEffect(() => {
    const dialog = ref.current;
    if (id && !dialog?.open) dialog?.showModal();
    else if (!id && dialog?.open) dialog.close();
  }, [id]);
  const expired =
    now !== null &&
    Boolean(
      campaign?.applicationDeadline &&
      new Date(campaign.applicationDeadline).getTime() <= now,
    );
  return (
    <dialog
      ref={ref}
      className="cwa-drawer"
      aria-labelledby="agency-offer-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        )
          onClose();
      }}
    >
      {campaign && (
        <>
          <div className="cwa-drawer-heading">
            <span>
              <FileText size={19} aria-hidden="true" />
              {copy.details}
            </span>
            <button
              type="button"
              className="cwa-icon-button"
              aria-label={copy.close}
              onClick={onClose}
            >
              <X size={22} />
            </button>
          </div>
          <div className="cwa-drawer-content">
            {campaign.artworkUrl && (
              <div className="cwa-detail-art">
                <Image
                  src={campaign.artworkUrl}
                  alt=""
                  fill
                  sizes="(max-width: 620px) 100vw, 600px"
                />
              </div>
            )}
            <h2 id="agency-offer-title">{campaign.title}</h2>
            {campaign.isDemo && (
              <p className="cwa-demo-notice">
                {t(
                  "Fictional demo campaign. You can try submitting a proposal, but no real advertiser will receive it and no payment is involved.",
                  "가상의 데모 캠페인입니다. 제안서 제출을 체험할 수 있지만 실제 광고주에게 전달되거나 결제·정산되지 않습니다.",
                  "这是虚构的演示活动。您可以体验提交提案，但不会发送给真实广告主，也不涉及付款。",
                )}
              </p>
            )}
            <p className="cwa-drawer-notice">
              {t(
                "Campaign communication is coordinated through the platform. Applying is not a contract or payment.",
                "캠페인 협의는 플랫폼을 통해 진행합니다. 신청은 계약 체결이나 결제가 아닙니다.",
                "活动沟通通过平台进行。申请并非合同或付款。",
              )}
            </p>
            <h3>{copy.overview}</h3>
            <p className="cwa-pre-line">{campaign.summary}</p>
            <h3>{copy.requirements}</h3>
            <dl className="cwa-brief-details">
              <div>
                <dt>{copy.channels}</dt>
                <dd>
                  <CampaignPlatforms platforms={campaign.platforms} />
                </dd>
              </div>
              <div>
                <dt>{copy.eligibility}</dt>
                <dd>
                  {campaign.followerMin ?? 0} – {campaign.followerMax ?? "∞"}
                </dd>
              </div>
              <div>
                <dt>{copy.due}</dt>
                <dd>
                  {campaign.applicationDeadline
                    ? new Intl.DateTimeFormat(locale, {
                        dateStyle: "long",
                        timeStyle: "short",
                        timeZone: campaignTimeZone,
                      }).format(new Date(campaign.applicationDeadline)) +
                      " (KST)"
                    : "—"}
                </dd>
              </div>
            </dl>
            {campaign.supplierRateCap && (
              <p>
                {t(
                  "Maximum supplier rate per item",
                  "건별 공급 단가 상한",
                  "每项供货单价上限",
                )}{" "}
                · {amount(campaign.supplierRateCap, campaign.currency, locale)}
              </p>
            )}
            <div className="cwa-apply-gate">
              {campaign.application &&
              !["DRAFT", "WITHDRAWN", "REJECTED"].includes(
                campaign.application.status,
              ) ? (
                <>
                  <p className="cwa-application-status">
                    {applicationLabel(campaign.application.status, locale)}
                  </p>
                  <p className="cwa-pre-line">
                    {campaign.application.proposal}
                  </p>
                  <p>
                    {amount(
                      campaign.application.proposedAmount,
                      campaign.application.currency,
                      locale,
                    )}
                  </p>
                  <WithdrawAction
                    key={campaign.application.id}
                    application={campaign.application}
                    locale={locale}
                    canManage={canManage}
                    busy={busy}
                    onMutate={onMutate}
                  />
                </>
              ) : expired || campaign.status !== "RECRUITING" ? (
                <p>
                  {t(
                    "Applications for this campaign are closed.",
                    "신청이 마감된 캠페인입니다.",
                    "该活动已停止申请。",
                  )}
                </p>
              ) : !canManage ? (
                <p>
                  {t(
                    "Only an approved organization's owner or administrator can apply.",
                    "승인된 조직의 소유자 또는 관리자만 신청할 수 있습니다.",
                    "仅已批准组织的所有者或管理员可申请。",
                  )}
                </p>
              ) : (
                <div className="cwa-proposal">
                  <h3>
                    {t("Apply by creator", "크리에이터별 신청", "按达人申请")}
                  </h3>
                  <p>
                    {t(
                      "Select represented creators and propose deliverables, rates and availability for Futures to review.",
                      "소속 크리에이터를 선택하고 제작 형식·수량·공급 단가·가능 일정을 제안하세요. 퓨처스가 조건을 검토합니다.",
                      "选择所属达人并提出制作形式、数量、供货单价与档期，由 Futures 审核条件。",
                    )}
                  </p>
                  <WorkspaceButton
                    type="button"
                    className="cwa-button cwa-button-primary"
                    onClick={() => onCompose(campaign)}
                  >
                    {t(
                      "Preview creator application",
                      "크리에이터 신청서 작성",
                      "预览达人申请",
                    )}
                  </WorkspaceButton>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
