"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  Bookmark,
  ChartNoAxesColumn,
  ChevronDown,
  ExternalLink,
  Eye,
  Heart,
  LockKeyhole,
  MessageCircle,
  Youtube,
} from "lucide-react";
import {
  dsandAssets,
  dsandId,
  similarChannels,
  videos,
} from "./dsand-reference";
import { Upgrade } from "./discovery-screens";
import s from "./creator-detail.module.css";

const sections = [
  ["channel", "채널 데이터"],
  ["distribution", "채널 콘텐츠 분포"],
  ["audience", "시청자 분석"],
  ["brands", "브랜드 분석"],
  ["content", "콘텐츠 분석"],
  ["similar", "유사 채널"],
] as const;
const keywords = [
  "cute",
  "anime",
  "animation",
  "myghostfriend",
  "bob",
  "funny",
  "ghost",
  "likes",
  "susie",
  "shorts",
  "막장",
  "만화",
  "cartoon",
  "웃기는",
  "entertainment",
  "애니메이션",
  "영화애니메이션",
  "girl",
  "romance",
];
const metricLabels = ["평균 조회수", "참여율", "평균 좋아요", "평균 댓글"];
const tagShares = [
  ["서브컬처", 90],
  ["기타 애니메이션", 10],
] as const;
const countryShares = [
  ["미국", 11.59],
  ["인도네시아", 6.71],
  ["인도", 6.3],
] as const;

function Bars({
  values,
  digits = 0,
}: {
  values: readonly (readonly [string, number])[];
  digits?: number;
}) {
  return (
    <div className={s.bars}>
      {values.map(([label, value]) => (
        <div key={label}>
          <span>
            {label}
            <b>{value.toFixed(digits)}%</b>
          </span>
          <progress value={value} max={100} aria-label={label} />
        </div>
      ))}
    </div>
  );
}
function Metrics({ labels, values }: { labels: string[]; values: string[] }) {
  return (
    <dl className={s.metrics}>
      {labels.map((label, i) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{values[i]}</dd>
        </div>
      ))}
    </dl>
  );
}
function Filters({
  choices = ["전체", "일반 영상", "쇼츠", "라이브"],
}: {
  choices?: string[];
}) {
  return (
    <div className={s.filters}>
      {choices.map((label, i) => (
        <span key={label} title={i ? "멤버십 전용" : undefined}>
          {label}
          {i > 0 && <LockKeyhole size={12} aria-label="멤버십 전용" />}
        </span>
      ))}
    </div>
  );
}
function NoData() {
  return (
    <div className={s.empty}>
      <ChartNoAxesColumn size={30} aria-hidden="true" />
      데이터 없음
    </div>
  );
}
export function CreatorDetail() {
  const [active, setActive] = useState("channel");
  const [expanded, setExpanded] = useState(false);
  const [upgrade, setUpgrade] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const contact = useRef<HTMLDialogElement>(null);
  const nav = useRef<HTMLElement>(null);
  function toggle(name: string) {
    setSaved((old) =>
      old.includes(name)
        ? old.filter((value) => value !== name)
        : [...old, name],
    );
  }
  useEffect(() => {
    function update() {
      const top = (nav.current?.getBoundingClientRect().bottom ?? 130) + 20;
      const current = sections
        .filter(
          ([id]) =>
            (document.getElementById(id)?.getBoundingClientRect().top ??
              Infinity) <= top,
        )
        .at(-1);
      const atEnd =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;
      setActive(atEnd ? "similar" : (current?.[0] ?? "channel"));
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <article className={s.page}>
      <div className={s.top}>
        <div>
          <Link href="/youdao/brand/storage/search">인플루언서 검색</Link>/
          전문가 상세
        </div>
        <button onClick={() => setUpgrade(true)}>
          무료 체험 잔여 8/10회 <strong>멤버십 업그레이드</strong>
        </button>
      </div>
      <h1>전문가 상세</h1>
      <div className={s.layout}>
        <aside className={s.profile}>
          <div className={s.identity}>
            <Image
              src={dsandAssets + "/avatar.jpg"}
              alt=""
              width={60}
              height={60}
            />
            <div>
              <h2>
                dsand <span>▶ 공식</span>
              </h2>
              <small>
                <Youtube size={15} /> 대한민국 · 에스토니아어
              </small>
            </div>
          </div>
          <details open>
            <summary>콘텐츠 태그</summary>
            <div className={s.tags}>
              {tagShares.map(([label, value]) => (
                <span key={label}>
                  {label} {value}%
                </span>
              ))}
            </div>
          </details>
          <p>
            귀엽고 무서운 애니메이션을 만들어요.
            {expanded &&
              " Adobe Animate, Clip Studio, Premiere를 사용합니다."}{" "}
            <button
              className={s.more}
              onClick={() => setExpanded(!expanded)}
              aria-expanded={expanded}
            >
              {expanded ? "접기" : "더 보기"} <ChevronDown size={12} />
            </button>
          </p>
          <div className={s.actions}>
            <button onClick={() => contact.current?.showModal()}>연락처</button>
            <button
              onClick={() => toggle("dsand")}
              aria-pressed={saved.includes("dsand")}
            >
              <Bookmark size={15} />
              {saved.includes("dsand") ? "저장됨" : "즐겨찾기"}
            </button>
          </div>
        </aside>
        <div className={s.body}>
          <nav ref={nav} className={s.tabs} aria-label="상세 분석 섹션">
            {sections.map(([id, label]) => (
              <a
                key={id}
                href={"#" + id}
                aria-current={active === id ? "location" : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
          <section id="channel">
            <header>
              <h2>채널 데이터</h2>
              <Filters />
            </header>
            <div className={s.summary}>
              <div>
                <h3>기본 데이터</h3>
                <Metrics
                  labels={["팔로워 수", "최근 30일 영상 수"]}
                  values={["10.60M", "2"]}
                />
              </div>
              <div>
                <h3>최근 30일</h3>
                <Metrics
                  labels={metricLabels}
                  values={["2.11M", "5.91%", "123.60K", "1.12K"]}
                />
              </div>
              <div>
                <h3>최근 영상 10개</h3>
                <Metrics
                  labels={metricLabels}
                  values={["5.86M", "5.18%", "301.94K", "1.70K"]}
                />
              </div>
            </div>
          </section>
          <section id="distribution">
            <h2>채널 콘텐츠 분포</h2>
            <div className={s.pair}>
              <div>
                <h3>상위 채널 키워드</h3>
                <div className={s.cloud}>
                  {keywords.map((w, i) => (
                    <span
                      key={w}
                      style={{
                        fontSize: i < 4 ? "1.65em" : i < 8 ? "1.2em" : ".88em",
                      }}
                    >
                      {w}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h3>상위 콘텐츠 분포</h3>
                <Bars values={tagShares} />
              </div>
            </div>
          </section>
          <section id="audience">
            <h2>시청자 분석</h2>
            <div className={s.pair}>
              <div>
                <h3>성별 분포</h3>
                <div className={s.donut} aria-hidden="true" />
                <p className={s.legend}>여성 35.7% · 남성 61.6% · 기타 2.7%</p>
              </div>
              <div>
                <h3>연령 분포</h3>
                <div
                  className={s.ageChart}
                  aria-label="원본 그래프 기준 근삿값"
                >
                  {[
                    ["18세 미만", 0],
                    ["18–24", 33],
                    ["25–34", 29],
                    ["35–44", 24],
                    ["45–54", 9],
                    ["55+", 5],
                  ].map(([age, percent]) => (
                    <div key={age}>
                      <i
                        style={{ height: Number(percent) * 3 }}
                        title={age + "세 약 " + percent + "%"}
                      />
                      <small>{age}</small>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3>국가 분포</h3>
                <Image
                  src={dsandAssets + "/audience-map.svg"}
                  width={360}
                  height={145}
                  className={s.map}
                  alt="미국, 인도네시아, 인도에 표시된 세계 지도"
                />
              </div>
              <div>
                <h3>팔로워 수 상위 국가</h3>
                <Bars values={countryShares} digits={2} />
              </div>
            </div>
          </section>
          <section id="brands">
            <h2>브랜드 분석</h2>
            <Metrics
              labels={["평균 조회수", "평균 좋아요", "평균 댓글", "참여율"]}
              values={["0", "0", "0", "0.00%"]}
            />
            <h3>업로드 빈도</h3>
            <NoData />
            <header>
              <h3>협업 사례 분석</h3>
              <Filters choices={["최근 협업순", "조회수순", "참여율순"]} />
            </header>
            <NoData />
          </section>
          <section id="content">
            <header>
              <h2>콘텐츠 분석</h2>
              <Filters />
            </header>
            <h3>영상</h3>
            <div className={s.videoGrid}>
              {videos.map(
                ([
                  id,
                  title,
                  date,
                  duration,
                  views,
                  likes,
                  comments,
                  engagement,
                ]) => (
                  <a
                    key={id}
                    href={"https://www.youtube.com/shorts/" + id}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <div className={s.thumb}>
                      <Image
                        src={dsandAssets + "/" + id + ".jpg"}
                        alt=""
                        width={320}
                        height={180}
                      />
                      <time>2026-{date}</time>
                      <small>{duration}</small>
                    </div>
                    <strong>{title}</strong>
                    <div className={s.videoStats}>
                      <span title="조회수">
                        <Eye size={13} />
                        {views}
                      </span>
                      <span title="좋아요">
                        <Heart size={13} />
                        {likes}
                      </span>
                      <span title="댓글">
                        <MessageCircle size={13} />
                        {comments}
                      </span>
                      <span>참여율 {engagement}</span>
                    </div>
                  </a>
                ),
              )}
            </div>
          </section>
          <section id="similar">
            <h2>유사 채널</h2>
            <div className={s.channels}>
              {similarChannels.map(([name, followers, views, tag]) => (
                <div key={name}>
                  <strong>{name}</strong>
                  <small>YouTube · 대한민국 · {tag}</small>
                  <Metrics
                    labels={["팔로워 수", "평균 조회수"]}
                    values={[followers, views]}
                  />
                  <button
                    aria-pressed={saved.includes(name)}
                    onClick={() => toggle(name)}
                  >
                    {saved.includes(name) ? "추가됨" : "+ 추가"}
                  </button>
                </div>
              ))}
            </div>
          </section>
          <footer>
            2026. 12. 12. 조회 기준 ·{" "}
            <a
              href={
                "https://www.youdaoads.com/storage/search/detail?id=" + dsandId
              }
              target="_blank"
              rel="noreferrer"
            >
              Youdao Ads 원본 <ExternalLink size={12} />
            </a>
          </footer>
        </div>
      </div>
      <dialog ref={contact} className={s.contact}>
        <h2>dsand 연락처</h2>
        <a
          href="https://www.youtube.com/@dsand00"
          target="_blank"
          rel="noreferrer"
        >
          YouTube 채널 열기 ↗
        </a>
        <form method="dialog">
          <button>닫기</button>
        </form>
      </dialog>
      <Upgrade open={upgrade} onClose={() => setUpgrade(false)} />
    </article>
  );
}
