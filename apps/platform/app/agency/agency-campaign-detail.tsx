"use client";

import { Button } from "@montage-ui/core";
import { MessageSquarePlus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import type { AgencyAssignedCampaign, AgencyProjectsResponse } from "../../lib/agency-projects-types";
import type { Locale } from "../_components/landing-copy";
import { platformOptions } from "../_components/workspace/campaign-card";
import {
  CampaignHeader,
  CampaignHighlights,
  Facts,
  Section,
  campaignDesign,
  dateLabel,
} from "../_components/workspace/campaign-detail";
import {
  CampaignNavigation,
  campaignSectionLabels,
} from "../_components/workspace/campaign-navigation";
import { CampaignSteps } from "../_components/workspace/campaign-steps";
import { productionText } from "../_components/workspace/production-shared";
import { StatusBadge } from "../_components/workspace/status-badge";
import { AgencyOperations } from "./agency-operations";
import { useAgencyPlanning } from "./agency-planning-context";
import { AgencyProductionWorkspace } from "./agency-production-workspace";
import { projectPresentation } from "./agency-projects-overview";
import { AgencyReportingWorkspace } from "./agency-reporting-workspace";
import { AgencySettlementWorkspace } from "./agency-settlement-workspace";
import styles from "../_components/workspace/campaign-detail.module.css";

type Props = {
  project: AgencyAssignedCampaign;
  organization: AgencyProjectsResponse["organization"];
  locale: Locale;
  onRefresh: () => void;
  onExplore: () => void;
  onApplications: () => void;
};

export function AgencyCampaignPage({
  project,
  organization,
  locale,
  onRefresh,
  onExplore,
  onApplications,
}: Props) {
  const { navigate } = useAgencyPlanning();
  const t = productionText(locale);
  const params = useSearchParams();
  const design = campaignDesign(params.get("design"));
  const labels = campaignSectionLabels(locale, true);
  const presentation = projectPresentation(project, t);
  const {
    campaignId,
    availableStages,
    assignment,
    production,
    reporting,
    settlement,
    publishedTotals,
  } = project;
  const platforms = project.platforms
    .map(
      (value) => platformOptions.find((option) => option.value === value.toLowerCase())?.label ?? value,
    )
    .join(", ");
  const deadline = project.contentDeadline
    ? dateLabel(project.contentDeadline, locale)
    : t("일정 협의", "To be scheduled", "待安排");
  const number = (count: number) => t(`${count}건`, count.toLocaleString(locale), `${count} 项`);
  const tasks = { locale, campaignId, onChanged: onRefresh };
  const hasProduction = availableStages.includes("production");
  const hasReporting = availableStages.includes("reporting");
  const hasPayouts = availableStages.includes("settlement");
  const hasRecords = availableStages.includes("records");
  const approved = production.current > 0 && production.approved === production.current;
  const hasReportWork =
    reporting.awaitingSubmission +
      reporting.changesRequested +
      reporting.underReview +
      reporting.metricsPending >
    0;
  const back = new URLSearchParams({ section: "projects", lang: locale });
  if (design !== "cover") back.set("design", design);
  return (
    <div className={styles.page} data-design={design}>
      <CampaignHeader
        campaign={{ ...project, title: project.campaignTitle, type: project.campaignType }}
        locale={locale}
        design={design}
        status={<StatusBadge tone={presentation.tone}>{presentation.label}</StatusBadge>}
        backHref={`?${back}`}
        backLabel={t("담당 캠페인", "Assigned campaigns", "负责的活动")}
      >
        <Button
          variant="outlined"
          color="assistive"
          size="small"
          leadingContent={<MessageSquarePlus size={16} />}
          onClick={() => navigate("requests", "new", project.campaignTitle)}
        >
          {t("관련 문의하기", "Ask a question", "发起咨询")}
        </Button>
      </CampaignHeader>
      {hasReporting && (
        <CampaignHighlights count={reporting.publicReports} totals={publishedTotals} locale={locale} />
      )}
      <div className={styles.layout}>
        <CampaignNavigation locale={locale} agency />
        <div className={styles.main}>
          <Section
            id="overview"
            locale={locale}
            title={labels.overview}
            action={t("상세 보기", "View details", "查看详情")}
            panel={
              <div className={styles.brief}>
                <CampaignSteps
                  locale={locale}
                  labels={[
                    t("캠페인 배정", "Assignment", "活动分配"),
                    t("콘텐츠 제작", "Content production", "内容制作"),
                    t("검수·승인", "Review & approval", "审核与批准"),
                    t("게시·성과", "Publication & results", "发布与成效"),
                    t("정산", "Payout", "结算"),
                  ]}
                  step={presentation.step}
                  complete={presentation.step === 5 && settlement.issued === 0 && settlement.paid > 0}
                  note={presentation.next}
                />
                <h3>{t("배정 정보", "Assignment details", "分配详情")}</h3>
                <Facts
                  entries={[
                    [t("담당 조직", "Assigned organization", "负责组织"), organization.name],
                    [t("게임명", "Game", "游戏名称"), project.gameName || "—"],
                    [t("플랫폼", "Platforms", "平台"), platforms || "—"],
                    [
                      t("공식 제안 구성", "Proposal items", "正式方案项目"),
                      number(assignment.officialProposalItems),
                    ],
                    [
                      t("제작 이력 포함", "All production tasks", "全部制作任务"),
                      number(production.total),
                    ],
                    [
                      t("게시·성과 이력 포함", "All reporting tasks", "全部成效任务"),
                      number(reporting.total),
                    ],
                    [t("콘텐츠 마감", "Content deadline", "内容截止日"), deadline],
                  ]}
                />
              </div>
            }
          >
            <p className={styles.goal}>{presentation.next}</p>
            <Facts
              entries={[
                [t("담당 조직", "Assigned team", "负责组织"), organization.name],
                [t("플랫폼", "Platforms", "平台"), platforms || "—"],
                [t("담당 콘텐츠", "Assigned content", "负责内容"), number(production.current)],
                [t("콘텐츠 마감", "Content deadline", "内容截止日"), deadline],
              ]}
            />
          </Section>

          <Section
            id="production"
            locale={locale}
            title={labels.production}
            action={t("제작물 보기", "View content", "查看制作内容")}
            badge={
              approved && <StatusBadge tone="green">{t("승인 완료", "Approved", "已批准")}</StatusBadge>
            }
            panel={hasProduction && <AgencyProductionWorkspace {...tasks} />}
          >
            {hasProduction && approved ? (
              <p className={styles.goal}>
                {t(
                  `담당 콘텐츠 ${production.approved}건이 모두 승인되었습니다.`,
                  `All assigned content has been approved (${production.approved}).`,
                  `负责的 ${production.approved} 项内容均已获批。`,
                )}
              </p>
            ) : hasProduction && production.current ? (
              <Facts
                entries={[
                  [t("제출 대기", "To submit", "待提交"), number(production.awaitingSubmission)],
                  [t("검수 중", "Under review", "审核中"), number(production.underReview)],
                  [
                    t("수정 요청", "Changes requested", "修改请求"),
                    number(production.changesRequested),
                  ],
                  [t("승인 완료", "Approved", "已批准"), number(production.approved)],
                ]}
              />
            ) : (
              <p className={styles.empty}>
                {hasProduction
                  ? t(
                      "이전 제안으로 진행한 제작 이력을 확인할 수 있습니다.",
                      "Production history from earlier proposals is available.",
                      "可查看以往方案的制作记录。",
                    )
                  : t(
                      "공식 제안이 승인되고 제작물이 배정되면 이곳에서 제출할 수 있습니다.",
                      "Submit content here after proposal approval and assignment.",
                      "方案获批并分配任务后，可在此提交制作内容。",
                    )}
              </p>
            )}
          </Section>

          <Section
            id="reporting"
            locale={locale}
            title={labels.reporting}
            action={t("보고서 보기", "View reports", "查看报告")}
            badge={
              reporting.publicReports > 0 && (
                <StatusBadge tone="blue">
                  {t(
                    `공개 ${reporting.publicReports}건`,
                    `${reporting.publicReports} published`,
                    `已公开 ${reporting.publicReports} 项`,
                  )}
                </StatusBadge>
              )
            }
            panel={hasReporting && <AgencyReportingWorkspace {...tasks} />}
          >
            {hasReporting && reporting.publicReports > 0 && !hasReportWork ? (
              <p className={styles.goal}>
                {t(
                  "보고서에서 게시 링크와 제출 버전별 지표를 확인할 수 있습니다.",
                  "View published links and metrics for each version in the report.",
                  "在报告中查看发布链接及各版本指标。",
                )}
              </p>
            ) : hasReporting && reporting.current ? (
              <Facts
                entries={[
                  [t("등록 대기", "To report", "待登记"), number(reporting.awaitingSubmission)],
                  [t("검토 중", "Under review", "审核中"), number(reporting.underReview)],
                  [t("수정 요청", "Changes requested", "修改请求"), number(reporting.changesRequested)],
                  [t("성과 집계 중", "Metrics pending", "统计中"), number(reporting.metricsPending)],
                ]}
              />
            ) : (
              <p className={styles.empty}>
                {hasReporting
                  ? t(
                      "이전 제안의 게시·성과 보고서를 확인할 수 있습니다.",
                      "Reports from earlier proposals are available.",
                      "可查看以往方案的成效报告。",
                    )
                  : t(
                      "콘텐츠가 승인되면 게시 링크와 성과를 등록할 수 있습니다.",
                      "Register the published link and metrics after content approval.",
                      "内容获批后即可登记发布链接和成效。",
                    )}
              </p>
            )}
          </Section>

          <Section
            id="settlement"
            locale={locale}
            title={labels.settlement}
            action={t("정산서 보기", "View statements", "查看结算单")}
            panel={hasPayouts && <AgencySettlementWorkspace locale={locale} campaignId={campaignId} />}
          >
            {hasPayouts && !settlement.issued && settlement.paid ? (
              <p className={styles.goal}>
                {t(
                  `정산서 ${settlement.paid}건의 지급이 완료되었습니다.`,
                  `All ${settlement.paid} statements have been paid.`,
                  `${settlement.paid} 份结算单均已付款。`,
                )}
              </p>
            ) : hasPayouts ? (
              <Facts
                entries={[
                  [
                    t("발행된 정산서", "Statements issued", "已出具结算单"),
                    number(settlement.issued + settlement.paid),
                  ],
                  [t("지급 대기", "Awaiting payout", "等待付款"), number(settlement.issued)],
                  [t("지급 완료", "Paid", "已付款"), number(settlement.paid)],
                ]}
              />
            ) : (
              <p className={styles.empty}>
                {t(
                  "우리 조직에 발행된 정산서가 없습니다.",
                  "No statements have been issued to your organization.",
                  "暂无向本组织出具的结算单。",
                )}
              </p>
            )}
          </Section>

          <Section
            id="records"
            locale={locale}
            title={labels.records}
            action={t("기록 보기", "View records", "查看记录")}
            panel={
              hasRecords && (
                <AgencyOperations
                  locale={locale}
                  section="projects"
                  campaignId={campaignId}
                  onExplore={onExplore}
                  onApplications={onApplications}
                />
              )
            }
          >
            <p className={styles.empty}>
              {hasRecords
                ? t(
                    "선정된 신청 내역과 제출 기록을 확인할 수 있습니다.",
                    "Review your accepted application and submission history.",
                    "查看已获选的申请与提交记录。",
                  )
                : t(
                    "우리 조직이 선정된 신청 기록이 없습니다.",
                    "Your organization has no accepted application for this campaign.",
                    "本组织在此活动中暂无获选申请。",
                  )}
            </p>
          </Section>
        </div>
      </div>
    </div>
  );
}
