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
import type { Locale } from "../../_components/landing-copy";
import { productionText } from "../../_components/workspace/production-shared";
import styles from "./brand-campaign-detail.module.css";

const sections = {
  overview: LayoutDashboard,
  proposal: FileCheck2,
  production: Clapperboard,
  performance: ChartNoAxesColumn,
  settlement: ReceiptText,
  documents: FolderOpen,
};
export type CampaignSection = keyof typeof sections;
const sectionIds = Object.keys(sections) as CampaignSection[];

export function campaignSectionLabels(locale: Locale) {
  const t = productionText(locale);
  return {
    overview: t("캠페인 개요", "Overview", "活动概览"),
    proposal: t("제안·승인", "Proposal & approval", "方案与审批"),
    production: t("제작·검수", "Production & review", "制作与审核"),
    performance: t("성과", "Performance", "成效"),
    settlement: t("청구", "Billing", "账单"),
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

export function CampaignNavigation({ locale }: { locale: Locale }) {
  const labels = campaignSectionLabels(locale);
  const nav = useRef<HTMLElement>(null);
  const params = useSearchParams();
  const design = params.get("design");
  const active = sectionIds.find((id) => id === params.get("tab")) ?? "overview";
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
      url.searchParams.set("tab", id);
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
  }, []);

  return (
    <nav
      ref={nav}
      className={styles.navigation}
      aria-label={productionText(locale)("캠페인 상세", "Campaign detail", "活动详情")}
    >
      {sectionIds.map((id) => {
        const Icon = sections[id];
        return (
          <a
            key={id}
            href={`?tab=${id}&lang=${locale}${design ? "&design=" + encodeURIComponent(design) : ""}`}
            aria-controls={id}
            aria-current={active === id ? "location" : undefined}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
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
