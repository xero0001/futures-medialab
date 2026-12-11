"use client";

import Image from "next/image";
import { useState } from "react";
import { Button, Option, SearchField, Select, TextButton, Typography } from "@montage-ui/core";
import { IconArrowRight, IconFolder, IconRefresh } from "@montage-ui/icon";
import type { AgencyAssignedCampaign, AgencyProjectsResponse, AgencyProjectStage } from "../../lib/agency-projects-types";
import type { Locale } from "../_components/landing-copy";
import { productionDate, productionText } from "../_components/workspace/production-shared";
import { StatusBadge, type StatusTone } from "../_components/workspace/status-badge";
import { CampaignCard, CampaignColumnPicker, CampaignDeadline, CampaignGrid, ContentApprovalProgress, useCampaignClock, type CampaignColumns } from "../_components/workspace/campaign-card";
import styles from "./agency-projects-overview.module.css";

type Copy = ReturnType<typeof productionText>;
export function projectPresentation(project: AgencyAssignedCampaign, t: Copy): { step: number | null; label: string; tone: StatusTone; next: string; stage: AgencyProjectStage | null } {
  const stage = (preferred: AgencyProjectStage) => project.availableStages.includes(preferred) ? preferred : project.availableStages[0] ?? null;
  if (project.campaignStatus === "CANCELED") return { step: null, label: t("캠페인 종료", "Campaign canceled", "活动已取消"), tone: "red", next: t("담당했던 업무 이력을 확인할 수 있습니다.", "Review your assigned work history.", "可查看曾负责的任务记录。"), stage: stage("records") };
  if (project.campaignStatus === "SETTLING" || project.isClosed) {
    if (project.settlement.issued) return { step: 5, label: t("지급 대기", "Payout pending", "等待付款"), tone: "amber", next: t("발행된 지급 정산 내역을 확인하세요.", "Review the issued payout statement.", "请查看已出具的付款结算单。"), stage: stage("settlement") };
    if (project.settlement.paid) return { step: 5, label: t("지급 완료", "Payout complete", "已付款"), tone: "green", next: t("정산 탭에서 지급 완료 내역을 확인할 수 있습니다.", "View the completed payout in Payouts.", "可在结算页签查看已付款记录。"), stage: stage("settlement") };
    return { step: 5, label: t("정산 대기", "Awaiting payout statement", "等待结算单"), tone: "neutral", next: t("정산서가 발행되면 정산 탭에서 확인할 수 있습니다.", "The statement will appear in Payouts once issued.", "结算单出具后可在结算页签查看。"), stage: stage("reporting") };
  }
  if (project.production.changesRequested) return { step: 2, label: t("콘텐츠 수정 요청", "Content revision requested", "内容修改请求"), tone: "amber", next: t(`수정이 필요한 콘텐츠 ${project.production.changesRequested}건을 확인하세요.`, `Review ${project.production.changesRequested} content revisions.`, `请查看 ${project.production.changesRequested} 项内容修改。`), stage: stage("production") };
  if (project.production.awaitingSubmission) return { step: 2, label: t("콘텐츠 제출 대기", "Content submission pending", "等待内容提交"), tone: "amber", next: t(`담당 콘텐츠 ${project.production.awaitingSubmission}건의 제출을 준비하세요.`, `Prepare ${project.production.awaitingSubmission} assigned content submissions.`, `请准备 ${project.production.awaitingSubmission} 项负责内容的提交。`), stage: stage("production") };
  if (project.production.underReview) return { step: 3, label: t("콘텐츠 검토 중", "Content under review", "内容审核中"), tone: "blue", next: t("제출한 버전의 퓨쳐스·브랜드 검수 상태를 확인하세요.", "Track Futures and brand review of the submitted version.", "查看提交版本的 Futures 与品牌审核状态。"), stage: stage("production") };
  if (project.reporting.changesRequested || project.reporting.awaitingSubmission) return { step: 4, label: t("게시·성과 등록 필요", "Publication report needed", "需登记发布与成效"), tone: "amber", next: t("승인된 콘텐츠의 게시 링크와 확인된 지표를 등록하세요.", "Register published links and measured figures for approved content.", "登记已批准内容的发布链接和已确认指标。"), stage: stage("reporting") };
  if (project.reporting.underReview) return { step: 4, label: t("게시·성과 검토 중", "Report under review", "发布报告审核中"), tone: "blue", next: t("제출한 게시·성과의 검토 결과를 확인하세요.", "Track the review of your publication report.", "查看提交的发布报告审核结果。"), stage: stage("reporting") };
  if (project.reporting.metricsPending) return { step: 4, label: t("게시 완료 · 성과 집계 중", "Published · metrics pending", "已发布 · 成效统计中"), tone: "blue", next: t("게시 링크를 브랜드에 공유했습니다. 수치가 확인되면 ‘게시·성과 업데이트’에서 등록해 주세요.", "The publication link has been shared with the brand. Use ‘Update publication report’ when metrics are available.", "发布链接已与品牌共享。有统计数据后，请点击“更新发布与成效”登记。"), stage: stage("reporting") };
  if (project.reporting.publicReports) return { step: 4, label: t("게시·성과 공개", "Publication report shared", "发布与成效已共享"), tone: "green", next: t("브랜드에 공개된 게시 내역과 지표를 확인하세요.", "Review publication details and figures shared with the brand.", "查看向品牌共享的发布记录和指标。"), stage: stage("reporting") };
  if (project.assignment.officialProposalItems && !project.production.current) return { step: 1, label: t("공식 제안 진행 중", "Official proposal in progress", "正式方案进行中"), tone: "blue", next: t("공식 제안 진행 상황에 따라 제작 업무가 준비됩니다.", "Production tasks will follow the official proposal process.", "将根据正式方案的进度准备制作任务。"), stage: null };
  if (project.production.approved) return { step: 4, label: t("콘텐츠 승인 완료", "Content approved", "内容已批准"), tone: "green", next: t("승인된 콘텐츠를 확인하고 게시 일정을 준비하세요.", "Review approved content and prepare publication.", "查看已批准内容并准备发布。"), stage: stage("production") };
  return { step: 1, label: t("담당 캠페인", "Assigned campaign", "负责的活动"), tone: "neutral", next: t("우리 조직에 배정된 캠페인 진행 내역을 확인하세요.", "Review your organization's assigned campaign records.", "查看分配给本组织的活动进度。"), stage: project.availableStages[0] ?? null };
}
export function AgencyProjectIdentity({ project, locale, heading = "h3" }: { project: AgencyAssignedCampaign; locale: Locale; heading?: "h2" | "h3" }) {
  const t = productionText(locale);
  return <div className={styles.identity}>{project.gameIconUrl && <Image className={styles.icon} src={project.gameIconUrl} unoptimized referrerPolicy="no-referrer" alt={project.gameName ?? t("게임", "Game", "游戏")} width={40} height={40} />}<div><Typography as={heading} variant={heading === "h2" ? "title3" : "heading2"} weight="bold">{project.campaignTitle}</Typography><Typography variant="caption1" className={styles.muted}>{[project.gameName, ...project.platforms].filter(Boolean).join(" · ") || (project.campaignType === "MANAGED" ? "Managed" : "Open")}</Typography></div></div>;
}
export function AgencyProjectsOverview({ data, locale, onOpen, onRefresh, onExplore }: { data: AgencyProjectsResponse; locale: Locale; onOpen: (project: AgencyAssignedCampaign, stage: AgencyProjectStage) => void; onRefresh: () => void; onExplore: () => void }) {
  const t = productionText(locale);
  const [search, setSearch] = useState("");
  const now = useCampaignClock();
  const [columns, setColumns] = useState<CampaignColumns>(3);
  const [filter, setFilter] = useState("all");
  const projects = data.projects.filter(project => (filter === "all" || (filter === "active" ? !project.isClosed : project.isClosed)) && `${project.campaignTitle} ${project.gameName ?? ""} ${project.platforms.join(" ")}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
  const stageLabel = (stage: AgencyProjectStage, project: AgencyAssignedCampaign) => ({ production: t(`제작·검수 ${project.production.total}`, `Production ${project.production.total}`, `制作审核 ${project.production.total}`), reporting: t(`게시·성과 ${project.reporting.total}`, `Reports ${project.reporting.total}`, `发布成效 ${project.reporting.total}`), settlement: t(`정산 ${project.settlement.issued + project.settlement.paid}`, `Payouts ${project.settlement.issued + project.settlement.paid}`, `结算 ${project.settlement.issued + project.settlement.paid}`), records: t("신청 프로젝트 기록", "Application project records", "申请项目记录") })[stage];
  return (
    <section
      className={styles.workspace}
      aria-label={t(
        "담당 캠페인 목록",
        "Assigned campaign list",
        "负责的活动列表",
      )}
    >
      <div className={styles.heading}>
        <div>
          <Typography as="h2" variant="title3" weight="bold">
            {t(
              "우리 조직의 캠페인",
              "Your organization's campaigns",
              "本组织的活动",
            )}
          </Typography>
          <Typography as="p" variant="body2" className={styles.muted}>
            {t(
              "배정된 캠페인을 선택해 제작·검수, 게시·성과, 정산을 이어서 확인하세요.",
              "Choose an assigned campaign to review production, publication reports and payouts.",
              "选择负责的活动，继续查看制作审核、发布成效及结算。",
            )}
          </Typography>
        </div>
        <Button
          size="small"
          variant="outlined"
          color="assistive"
          onClick={onRefresh}
          leadingContent={<IconRefresh />}
        >
          {t("새로고침", "Refresh", "刷新")}
        </Button>
      </div>
      <div className={styles.summary}>
        {[
          {
            label: t("전체 담당 캠페인", "Assigned campaigns", "全部负责活动"),
            count: data.projects.length,
          },
          {
            label: t("진행 중", "Active", "进行中"),
            count: data.projects.filter((project) => !project.isClosed).length,
          },
          {
            label: t("완료 · 종료", "Completed or closed", "已完成或结束"),
            count: data.projects.filter((project) => project.isClosed).length,
          },
        ].map((value) => (
          <div className={styles.summaryCard} key={value.label}>
            <Typography variant="label2" className={styles.muted}>
              {value.label}
            </Typography>
            <Typography as="strong" variant="title2" weight="bold">
              {value.count.toLocaleString(locale)}
            </Typography>
          </div>
        ))}
      </div>
      <div className={styles.toolbar}>
        <SearchField
          width="100%"
          size="medium"
          aria-label={t(
            "담당 캠페인 검색",
            "Search assigned campaigns",
            "搜索负责的活动",
          )}
          placeholder={t(
            "캠페인명 또는 게임명 검색",
            "Search campaign or game",
            "搜索活动或游戏名称",
          )}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onReset={() => setSearch("")}
        />
        <Select
          width="100%"
          size="medium"
          aria-label={t("캠페인 상태", "Campaign status", "活动状态")}
          value={filter}
          onChange={setFilter}
        >
          <Option value="all">
            {t("전체 캠페인", "All campaigns", "全部活动")}
          </Option>
          <Option value="active">{t("진행 중", "Active", "进行中")}</Option>
          <Option value="closed">
            {t("완료 · 종료", "Completed or closed", "已完成或结束")}
          </Option>
        </Select>
        <CampaignColumnPicker
          locale={locale}
          columns={columns}
          onChange={setColumns}
        />
      </div>
      {!projects.length ? (
        <div className={styles.empty}>
          <IconFolder />
          <Typography as="h3" variant="heading2" weight="bold">
            {data.projects.length
              ? t(
                  "조건에 맞는 캠페인이 없습니다",
                  "No matching campaigns",
                  "没有符合条件的活动",
                )
              : t(
                  "아직 배정된 캠페인이 없습니다",
                  "No campaigns assigned yet",
                  "尚未分配活动",
                )}
          </Typography>
          <Typography as="p" variant="body2" className={styles.muted}>
            {data.projects.length
              ? t(
                  "검색어나 상태 조건을 변경해 주세요.",
                  "Change the search or status filter.",
                  "请更改关键词或状态筛选。",
                )
              : t(
                  "우리 조직이 선정되거나 공식 제안에 배정되면 이곳에 표시됩니다.",
                  "Campaigns appear when your organization is selected or assigned to an official proposal.",
                  "组织获选或分配到正式方案后，活动将在此显示。",
                )}
          </Typography>
          <Button
            size="small"
            variant="outlined"
            color="assistive"
            onClick={
              data.projects.length
                ? () => {
                    setSearch("");
                    setFilter("all");
                  }
                : onExplore
            }
          >
            {data.projects.length
              ? t("필터 초기화", "Clear filters", "清除筛选")
              : t(
                  "공개 모집 캠페인 찾기",
                  "Browse open campaigns",
                  "浏览公开招募活动",
                )}
          </Button>
        </div>
      ) : (
        <CampaignGrid columns={columns}>
          {projects.map((project, index) => {
            const presentation = projectPresentation(project, t);
            const open = () =>
              onOpen(project, presentation.stage ?? "production");
            const assignment = project.assignment.officialProposalItems
              ? t(
                  `${project.assignment.officialProposalItems}개 구성`,
                  `${project.assignment.officialProposalItems} items`,
                  `${project.assignment.officialProposalItems} 项`,
                )
              : project.production.total
                ? t(
                    `제작 ${project.production.total}건`,
                    `${project.production.total} production tasks`,
                    `${project.production.total} 项制作`,
                  )
                : t("신청 선정", "Application accepted", "申请已获选");
            return (
              <CampaignCard
                key={project.campaignId}
                title={project.campaignTitle}
                artwork={project.coverImageUrl}
                icon={project.gameIconUrl}
                demo={project.isDemo}
                platforms={project.platforms}
                index={index}
                columns={columns}
                onOpen={open}
                status={
                  <StatusBadge tone={presentation.tone}>
                    {presentation.label}
                  </StatusBadge>
                }
                meta={
                  <>
                    {project.contentDeadline ? (
                      <CampaignDeadline value={project.contentDeadline} now={now} locale={locale}>
                        {productionDate(project.contentDeadline, locale)}
                      </CampaignDeadline>
                    ) : (
                      <span className={styles.schedule}>
                        {t("일정 협의", "To be scheduled", "待安排")}
                      </span>
                    )}
                    <ContentApprovalProgress
                      completed={project.production.approved}
                      total={project.production.current}
                      locale={locale}
                    />
                  </>
                }
              >
                <span>
                  {[
                    project.gameName,
                    t(
                      "우리 조직 배정",
                      "Assigned to your team",
                      "分配至本组织",
                    ) +
                      " · " +
                      assignment,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                <p>{presentation.next}</p>
                <div className={styles.stageLinks}>
                  <TextButton
                    size="small"
                    onClick={open}
                    trailingContent={<IconArrowRight />}
                  >
                    {presentation.stage === "settlement"
                      ? t("정산 확인", "View payout", "查看结算")
                      : presentation.stage === "reporting"
                        ? t("게시·성과 확인", "View report", "查看成效")
                        : presentation.stage === "production"
                          ? t("제작·검수 확인", "View production", "查看制作")
                          : t("캠페인 확인", "View campaign", "查看活动")}
                  </TextButton>
                  {project.availableStages.map((stage) => (
                    <TextButton
                      key={stage}
                      size="small"
                      color="assistive"
                      onClick={() => onOpen(project, stage)}
                    >
                      {stageLabel(stage, project)}
                    </TextButton>
                  ))}
                </div>
                {project.coverImageUrl && project.gameSourceUrl && (
                  <a
                    className={styles.source}
                    href={project.gameSourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t(
                      "게임 이미지 · 공식 사이트",
                      "Game artwork · official website",
                      "游戏图片 · 官方网站",
                    )}
                  </a>
                )}
              </CampaignCard>
            );
          })}
        </CampaignGrid>
      )}
      {data.hasMore && (
        <Typography variant="caption1" className={styles.muted}>
          {t(
            `최근 담당 캠페인 ${data.limits.projects}건을 표시합니다.`,
            `Showing the ${data.limits.projects} most recent assigned campaigns.`,
            `显示最近 ${data.limits.projects} 项负责活动。`,
          )}
        </Typography>
      )}
    </section>
  );
}
