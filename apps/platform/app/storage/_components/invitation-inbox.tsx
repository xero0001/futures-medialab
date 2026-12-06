"use client";

import Link from "next/link";
import type { Ref } from "react";
import { ActionButton } from "@futures-medialab/ui/action-button";
import {
  IconButton,
  Option,
  SearchField,
  Select,
  Typography,
} from "@montage-ui/core";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  MailOpen,
  RefreshCw,
  Search,
} from "lucide-react";
import type { Locale } from "../../_components/landing-copy";
import type { RequestRow } from "./request-workspace";
import {
  displayDate,
  Status,
  statuses,
  statusLabel,
  type Text,
} from "./request-status";
import s from "./invitation-inbox.module.css";

type ResponseValue = "accepted" | "negotiating" | "declined";
const responses = ["accepted", "negotiating", "declined"] as const;
function responseLabel(response: string | null | undefined, t: Text) {
  switch (response) {
    case "accepted":
      return t("Available", "참여 가능", "可以参与");
    case "negotiating":
      return t("Discuss terms", "조건 협의", "协商条件");
    case "declined":
      return t("Unavailable", "참여 불가", "无法参与");
  }
}

export function InvitationResponseActions({
  response,
  open,
  busy,
  onRespond,
  t,
}: {
  response?: string | null;
  open: boolean;
  busy: boolean;
  onRespond: (value: ResponseValue) => void;
  t: Text;
}) {
  const previous = responseLabel(response, t);
  if (!open && !previous) return null;
  return (
    <section className={s.response}>
      <Typography as="h4" variant="headline2" weight="bold">
        {t("Your availability", "참여 여부", "参与意向")}
      </Typography>
      <Typography as="p" variant="body2" className={s.muted}>
        {previous
          ? t(
              `Your response · ${previous}`,
              `내 회신 · ${previous}`,
              `您的回复 · ${previous}`,
            )
          : t(
              "Reply with your availability. Final terms are confirmed in the formal proposal.",
              "참여 가능 여부를 회신해 주세요. 최종 조건은 공식 제안에서 확정됩니다.",
              "请回复参与意向。最终条件将在正式方案中确认。",
            )}
      </Typography>
      {open && (
        <div className={s.actions}>
          {responses.map((value) => (
            <ActionButton
              key={value}
              intent={value === "accepted" ? "primary" : "secondary"}
              disabled={busy}
              onClick={() => onRespond(value)}
            >
              {responseLabel(value, t)}
            </ActionButton>
          ))}
        </div>
      )}
    </section>
  );
}

type InboxProps = {
  headingRef: Ref<HTMLHeadingElement>;
  locale: Locale;
  t: Text;
  items: RequestRow[];
  total: number;
  loading: boolean;
  error: boolean;
  query: string;
  status: string;
  filtered: boolean;
  page: number;
  pages: number;
  onPage: (page: number) => void;
  onQuery: (query: string) => void;
  onSearch: (query: string) => void;
  onStatus: (status: string) => void;
  onReset: () => void;
  onRefresh: () => void;
  onSelect: (id: string) => void;
};

export function InvitationInbox({
  headingRef,
  locale,
  t,
  items,
  total,
  loading,
  error,
  query,
  status,
  filtered,
  page,
  pages,
  onPage,
  onQuery,
  onSearch,
  onStatus,
  onReset,
  onRefresh,
  onSelect,
}: InboxProps) {
  const count = total.toLocaleString(locale);
  const searchLabel = t(
    "Search invitation or campaign titles",
    "초대 제목 또는 캠페인명 검색",
    "搜索邀请标题或活动名称",
  );
  return (
    <section
      className={s.inbox}
      aria-label={t("Invitation list", "초대 목록", "邀请列表")}
    >
      <div className={s.toolbar}>
        <form
          role="search"
          className={s.search}
          onSubmit={(event) => {
            event.preventDefault();
            onSearch(query);
          }}
        >
          <SearchField
            width="100%"
            size="medium"
            variant="outlined"
            aria-label={searchLabel}
            placeholder={searchLabel}
            value={query}
            maxLength={160}
            onChange={(event) => onQuery(event.target.value)}
            onReset={() => onSearch("")}
          />
          <ActionButton type="submit">
            {t("Search", "검색", "搜索")}
          </ActionButton>
        </form>
        <Select
          width="100%"
          size="medium"
          aria-label={t("Invitation status", "초대 상태", "邀请状态")}
          value={status}
          onChange={onStatus}
        >
          <Option value="all">
            {t("All statuses", "전체 상태", "全部状态")}
          </Option>
          {statuses.map((value) => (
            <Option key={value} value={value}>
              {statusLabel(value, t, true)}
            </Option>
          ))}
        </Select>
      </div>
      <div className={s.panel}>
        <div className={s.listHeader}>
          <Typography
            as="h2"
            ref={headingRef}
            tabIndex={-1}
            variant="headline2"
            weight="bold"
          >
            {filtered
              ? t("Search results", "검색 결과", "搜索结果")
              : t("Invitation list", "초대 목록", "邀请列表")}
            {!loading && !error && (
              <span className={s.count}>
                {" "}
                {t(count, `${count}건`, `${count} 条`)}
              </span>
            )}
          </Typography>
          <IconButton
            type="button"
            size="small"
            aria-label={t("Refresh invitations", "초대 새로고침", "刷新邀请")}
            disabled={loading}
            onClick={onRefresh}
          >
            <RefreshCw size={18} />
          </IconButton>
        </div>
        {loading ? (
          <div className={s.empty} role="status">
            {t("Loading invitations…", "초대를 불러오는 중…", "正在加载邀请…")}
          </div>
        ) : error ? (
          <div className={s.empty}>
            <Typography as="p" variant="body2" role="alert">
              {t(
                "Could not load invitations.",
                "초대를 불러오지 못했습니다.",
                "无法加载邀请。",
              )}
            </Typography>
            <ActionButton size="small" onClick={onRefresh}>
              {t("Try again", "다시 시도", "重试")}
            </ActionButton>
          </div>
        ) : !items.length ? (
          <div className={s.empty}>
            <span className={s.emptyIcon}>
              {filtered ? <Search size={26} /> : <MailOpen size={26} />}
            </span>
            <Typography as="h3" variant="heading2" weight="bold">
              {filtered
                ? t(
                    "No matching invitations",
                    "조건에 맞는 초대가 없습니다",
                    "没有符合条件的邀请",
                  )
                : t(
                    "No invitations yet",
                    "아직 받은 초대가 없습니다",
                    "暂无邀请",
                  )}
            </Typography>
            <Typography as="p" variant="body2" className={s.muted}>
              {filtered
                ? t(
                    "Try another keyword or status.",
                    "검색어나 초대 상태를 변경해 보세요.",
                    "请更改搜索词或邀请状态。",
                  )
                : t(
                    "Campaign invitations from the operations team will appear here.",
                    "운영팀이 캠페인 초대를 보내면 이곳에서 확인할 수 있습니다.",
                    "运营团队发来的活动邀请将显示在这里。",
                  )}
            </Typography>
            {filtered ? (
              <ActionButton size="small" onClick={onReset}>
                {t("Clear filters", "검색 조건 초기화", "清除筛选")}
              </ActionButton>
            ) : (
              <Link
                className={s.explore}
                href={`/agency?lang=${locale}&section=offers`}
              >
                {t(
                  "Browse open campaigns",
                  "공개 모집 캠페인 보기",
                  "浏览公开招募活动",
                )}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
        ) : (
          <ul className={s.list}>
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={s.row}
                  onClick={() => onSelect(item.id)}
                >
                  <span className={s.identity}>
                    <Typography as="strong" variant="body1" weight="bold">
                      {item.title}
                    </Typography>
                    {item.campaignTitle &&
                      item.campaignTitle !== item.title && (
                        <Typography variant="label1" className={s.muted}>
                          {item.campaignTitle}
                        </Typography>
                      )}
                  </span>
                  <span className={s.rowStatus}>
                    <Status value={item.status} invitation t={t} />
                  </span>
                  <time className={s.date} dateTime={item.createdAt}>
                    {t("Received", "수신", "收到")}{" "}
                    {displayDate(item.createdAt, locale)}
                  </time>
                  <ChevronRight
                    className={s.chevron}
                    size={18}
                    aria-hidden="true"
                  />
                </button>
              </li>
            ))}
          </ul>
        )}
        {!loading && !error && (pages > 1 || page > 1) && (
          <nav
            className={s.pagination}
            aria-label={t(
              "Invitation pages",
              "초대 목록 페이지",
              "邀请列表分页",
            )}
          >
            <IconButton
              type="button"
              size="small"
              aria-label={t("Previous page", "이전 페이지", "上一页")}
              disabled={page <= 1}
              onClick={() => onPage(page - 1)}
            >
              <ArrowLeft size={18} />
            </IconButton>
            <Typography variant="label1">
              {page} / {pages}
            </Typography>
            <IconButton
              type="button"
              size="small"
              aria-label={t("Next page", "다음 페이지", "下一页")}
              disabled={page >= pages}
              onClick={() => onPage(page + 1)}
            >
              <ArrowRight size={18} />
            </IconButton>
          </nav>
        )}
      </div>
    </section>
  );
}
