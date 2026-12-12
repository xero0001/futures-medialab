"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Button,
  SectionMessage,
  Skeleton,
  Tab,
  TabList,
  TabListItem,
  TabPanel,
  Typography,
} from "@montage-ui/core";
import { IconArrowLeft } from "@montage-ui/icon";
import type { Locale } from "../_components/landing-copy";
import type {
  AgencyAssignedCampaign,
  AgencyProjectsResponse,
  AgencyProjectStage,
} from "../../lib/agency-projects-types";
import { productionText } from "../_components/workspace/production-shared";
import { AgencyCampaignPage } from "./agency-campaign-detail";
import { AgencyProductionWorkspace } from "./agency-production-workspace";
import { AgencyReportingWorkspace } from "./agency-reporting-workspace";
import { AgencySettlementWorkspace } from "./agency-settlement-workspace";
import { AgencyOperations } from "./agency-operations";
import { AgencyProjectsOverview } from "./agency-projects-overview";
import styles from "./agency-projects-overview.module.css";

type Stage = "overview" | AgencyProjectStage;
type LoadedProjects = { scope: string | null; data: AgencyProjectsResponse | null; error: string };
export function AgencyProjectWorkspace({
  locale,
  onExplore,
  onApplications,
}: {
  locale: Locale;
  onExplore: () => void;
  onApplications: () => void;
}) {
  const t = productionText(locale),
    params = useSearchParams();
  const campaignId = params.get("campaign");
  const validId = campaignId === null || /^[a-zA-Z0-9_-]{1,120}$/.test(campaignId);
  const requestedStage = params.get("stage");
  const stage: Stage = ["production", "reporting", "settlement", "records"].includes(
    requestedStage ?? "",
  )
    ? (requestedStage as AgencyProjectStage)
    : "overview";
  const [result, setResult] = useState<LoadedProjects | null>(null);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!validId) return;
    const controller = new AbortController();
    const path = `/api/agency/projects${campaignId === null ? "" : `?campaignId=${encodeURIComponent(campaignId)}`}`;
    fetch(path, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.message ?? "담당 캠페인을 불러오지 못했습니다.");
        if (!Array.isArray(body.projects) || !body.organization)
          throw new Error("담당 캠페인을 불러오지 못했습니다.");
        return body as AgencyProjectsResponse;
      })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ scope: campaignId, data, error: "" });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({
            scope: campaignId,
            data: null,
            error: error instanceof Error ? error.message : "담당 캠페인을 불러오지 못했습니다.",
          });
      });
    return () => controller.abort();
  }, [campaignId, validId, revision]);
  const current = result?.scope === campaignId ? result : null;
  const data = current?.data ?? null;
  const selected =
    campaignId === null
      ? null
      : (data?.projects.find((project) => project.campaignId === campaignId) ?? null);
  function navigate(next: Stage, projectId?: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("section", "projects");
    if (next === "overview") url.searchParams.delete("stage");
    else url.searchParams.set("stage", next);
    if (projectId) url.searchParams.set("campaign", projectId);
    else url.searchParams.delete("campaign");
    window.history.pushState(null, "", url);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function reload() {
    setResult(null);
    setRevision((value) => value + 1);
  }
  function refreshSummary() {
    setRevision((value) => value + 1);
  }
  function open(project: AgencyAssignedCampaign, next: Stage = "overview") {
    navigate(next, project.campaignId);
  }
  const back = (
    <Button
      size="small"
      variant="outlined"
      color="assistive"
      onClick={() => navigate("overview")}
      leadingContent={<IconArrowLeft />}
    >
      {t("전체 담당 캠페인", "All assigned campaigns", "全部负责活动")}
    </Button>
  );
  if (!validId)
    return (
      <SectionMessage variant="negative" role="alert" bottomButton={back}>
        {t("캠페인 주소를 확인해 주세요.", "Check the campaign address.", "请检查活动地址。")}
      </SectionMessage>
    );
  if (!current)
    return (
      <div
        className={styles.workspace}
        role="status"
        aria-label={t("담당 캠페인 불러오는 중", "Loading assigned campaigns", "正在加载负责的活动")}
      >
        <Skeleton width="100%" height={120} />
        <Skeleton width="100%" height={260} />
      </div>
    );
  if (current.error || !data || (campaignId !== null && !selected))
    return (
      <SectionMessage
        variant="negative"
        role="alert"
        bottomButton={
          <div className={styles.actions}>
            {back}
            <Button size="small" variant="outlined" color="assistive" onClick={reload}>
              {t("다시 불러오기", "Try again", "重试")}
            </Button>
          </div>
        }
      >
        {current.error ||
          t(
            "이 캠페인의 배정 내역을 확인할 수 없습니다.",
            "This campaign assignment is unavailable.",
            "无法查看此活动的分配记录。",
          )}
      </SectionMessage>
    );
  if (selected) {
    return (
      <AgencyCampaignPage
        key={selected.campaignId}
        project={selected}
        organization={data.organization}
        locale={locale}
        onRefresh={refreshSummary}
        onExplore={onExplore}
        onApplications={onApplications}
      />
    );
  }
  return (
    <section className={styles.workspace}>
      {stage !== "overview" && (
        <div className={styles.context}>
          {back}
          <Typography variant="body2" className={styles.muted}>
            {t(
              "전체 담당 캠페인의 업무를 보고 있습니다.",
              "Showing tasks across all assigned campaigns.",
              "正在查看全部负责活动的任务。",
            )}
          </Typography>
        </div>
      )}
      <Tab value={stage} onValueChange={(value) => navigate(value as Stage)} disableScrollMoveOnChange>
        <TabList aria-label={t("캠페인 업무", "Campaign tasks", "活动任务")} size="medium">
          <TabListItem value="overview">
            {t("담당 캠페인", "Assigned campaigns", "负责的活动")}
          </TabListItem>
          <TabListItem value="production">
            {t("제작·검수", "Production & review", "制作与审核")}
          </TabListItem>
          <TabListItem value="reporting">
            {t("게시·성과", "Publication & performance", "发布与成效")}
          </TabListItem>
          <TabListItem value="settlement">{t("정산", "Settlement", "结算")}</TabListItem>
          <TabListItem value="records">
            {t("이전 신청 프로젝트", "Earlier application projects", "历史申请项目")}
          </TabListItem>
        </TabList>
        <TabPanel value={stage} mountMode="always" sx={{ paddingTop: "24px" }}>
          {stage === "overview" ? (
            <AgencyProjectsOverview
              data={data}
              locale={locale}
              onOpen={open}
              onRefresh={reload}
              onExplore={onExplore}
            />
          ) : stage === "production" ? (
            <AgencyProductionWorkspace locale={locale} onChanged={refreshSummary} />
          ) : stage === "reporting" ? (
            <AgencyReportingWorkspace locale={locale} onChanged={refreshSummary} />
          ) : stage === "settlement" ? (
            <AgencySettlementWorkspace locale={locale} />
          ) : (
            <AgencyOperations
              locale={locale}
              section="projects"
              onExplore={onExplore}
              onApplications={onApplications}
            />
          )}
        </TabPanel>
      </Tab>
    </section>
  );
}
