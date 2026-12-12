"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import {
  ChartNoAxesColumn,
  Clapperboard,
  FileCheck2,
  FolderOpen,
  LayoutDashboard,
  ReceiptText,
} from "lucide-react";
import type { Locale } from "../landing-copy";
import { productionText } from "./production-shared";
import styles from "./campaign-detail.module.css";

const sections = {
  overview: LayoutDashboard,
  proposal: FileCheck2,
  production: Clapperboard,
  performance: ChartNoAxesColumn,
  settlement: ReceiptText,
  documents: FolderOpen,
  reporting: ChartNoAxesColumn,
  records: FolderOpen,
};
export type CampaignSection = keyof typeof sections;
const advertiserSections: CampaignSection[] = [
  "overview",
  "proposal",
  "production",
  "performance",
  "settlement",
  "documents",
];
const agencySections: CampaignSection[] = [
  "overview",
  "production",
  "reporting",
  "settlement",
  "records",
];

export function campaignSectionLabels(locale: Locale, agency = false) {
  const t = productionText(locale);
  return {
    overview: t("캠페인 개요", "Overview", "活动概览"),
    proposal: t("제안·승인", "Proposal & approval", "方案与审批"),
    production: t("제작·검수", "Production & review", "制作与审核"),
    performance: t("성과", "Performance", "成效"),
    settlement: agency ? t("정산", "Payouts", "结算") : t("청구", "Billing", "账单"),
    reporting: t("게시·성과", "Publication & performance", "发布与成效"),
    records: t("신청·선정 기록", "Application records", "申请与入选记录"),
    documents: t("문서", "Documents", "文档"),
  };
}

function jumpTo(id: CampaignSection, behavior: ScrollBehavior) {
  if (id === "overview") {
    window.scrollTo({ top: 0, behavior });
  } else {
    document.getElementById(id)?.scrollIntoView({ block: "start", behavior });
  }
}

export function CampaignNavigation({ locale, agency = false }: { locale: Locale; agency?: boolean }) {
  const labels = campaignSectionLabels(locale, agency);
  const sectionIds = agency ? agencySections : advertiserSections;
  const queryKey = agency ? "stage" : "tab";
  const nav = useRef<HTMLElement>(null);
  const params = useSearchParams();
  const active = sectionIds.find((id) => id === params.get(queryKey)) ?? "overview";
  const visible = useRef<CampaignSection | null>(null);

  useLayoutEffect(() => {
    // Links from the inbox, document previews and other pages target the same sections.
    // A URL update made by the scroll listener must never scroll the page back.
    if (visible.current !== active) {
      visible.current = active;
      jumpTo(active, "instant");
    }
    const menu = nav.current;
    const link = menu?.querySelector<HTMLElement>('[aria-current="location"]');
    if (menu && link && menu.scrollWidth > menu.clientWidth) {
      const left = link.offsetLeft - (menu.clientWidth - link.offsetWidth) / 2;
      menu.scrollTo({ left, behavior: "instant" });
    }
  }, [active]);

  useEffect(() => {
    const targets = sectionIds.map((id) => ({ id, node: document.getElementById(id)! })).reverse();
    let frame = 0;
    function update() {
      frame = 0;
      const offset = parseFloat(getComputedStyle(targets[0]!.node).scrollMarginTop);
      const section = targets.find(({ node }) => node.getBoundingClientRect().top <= offset + 24);
      const id = section?.id ?? "overview";
      if (visible.current === id) return;
      visible.current = id;
      const url = new URL(window.location.href);
      url.searchParams.set(queryKey, id);
      url.searchParams.delete("item");
      window.history.replaceState(null, "", url);
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.cancelAnimationFrame(frame);
    };
  }, [queryKey, sectionIds]);

  return (
    <nav
      ref={nav}
      className={styles.navigation}
      aria-label={productionText(locale)("캠페인 상세", "Campaign detail", "活动详情")}
    >
      {sectionIds.map((id) => {
        const Icon = sections[id];
        const query = new URLSearchParams(params);
        query.set(queryKey, id);
        query.set("lang", locale);
        query.delete("item");
        return (
          <a
            key={id}
            href={`?${query}`}
            aria-controls={id}
            aria-current={active === id ? "location" : undefined}
            onClick={(event) => {
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey ||
                event.button !== 0
              )
                return;
              event.preventDefault();
              const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              if (event.detail === 0) document.getElementById(id)?.focus({ preventScroll: true });
              jumpTo(id, reduceMotion ? "instant" : "smooth");
            }}
          >
            <Icon size={18} aria-hidden />
            {labels[id]}
          </a>
        );
      })}
    </nav>
  );
}
