import assert from "node:assert/strict";
import console from "node:console";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { createDatabaseClient } from "../../../packages/database/src/client-factory.mjs";
import {
  DEMO_CAMPAIGN_BRAND_ID,
  DEMO_CAMPAIGN_SEED,
  getDemoCampaignArtwork,
} from "../lib/campaign-demo.ts";
import { hasApprovedTestWorkspaceAccess } from "../lib/test-workspace-access.ts";

// Campaign briefs, amounts and statuses are fictional, including those featuring real games. No publisher,
// creator identity, contract, settlement, payout, credentials or session is seeded.
// Deploy the campaign-demo server guards BEFORE applying to a shared production
// database: old deployments do not know how to hide these fixtures from live users.
export const demoCampaigns = [
  {
    key: "endfield",
    title: "명일방주: 엔드필드 · 탈로스 II 첫 생산 라인",
    summary:
      "기초 재료 투입부터 완제품 출력까지 이어지는 생산 라인 하나를 직접 만들어 주세요. 설비 배치도와 병목을 해결한 전후 장면을 담은 입문 가이드를 모집합니다.",
    platforms: ["youtube", "chzzk"],
    categories: ["gaming"],
    followerMin: 3000,
    followerMax: null,
    budgetAmount: "4800000.00",
    currency: "KRW",
    recruitmentTarget: 4,
    deadline: "2027-01-18",
  },
  {
    key: "girls-frontline-2",
    title: "소녀전선 2: 망명 · 전술인형 엄폐 공략",
    summary:
      "같은 스테이지에서 엄폐 위치와 이동 경로를 바꾸며 전투를 비교해 주세요. 전술인형 둘의 역할을 소개하고, 턴별 판단을 설명하는 영상 한 편을 제작합니다.",
    platforms: ["youtube", "tiktok"],
    categories: ["gaming"],
    followerMin: 1000,
    followerMax: null,
    budgetAmount: "3100000.00",
    currency: "KRW",
    recruitmentTarget: 3,
    deadline: "2027-01-27",
  },
  {
    key: "reverse-1999",
    title: "리버스: 1999 · 마도학자 캐릭터 소개",
    summary:
      "좋아하는 마도학자 한 명을 골라 목소리, 의상 디테일, 주문 연출을 소개해 주세요. 이야기의 반전을 드러내지 않고 캐릭터의 매력이 전해지는 짧은 영상을 모집합니다.",
    platforms: ["instagram", "tiktok"],
    categories: ["gaming"],
    followerMin: 1000,
    followerMax: null,
    budgetAmount: "2700000.00",
    currency: "KRW",
    recruitmentTarget: 3,
    deadline: "2027-02-11",
  },
  {
    key: "honkai-impact-3rd",
    title: "붕괴3rd · 발키리 교대 액션 릴레이",
    summary:
      "발키리 교대와 필살기를 한 흐름으로 연결해 주세요. 연습 과정을 보여주는 해설 영상과 완성된 전투 장면을 담은 세로 영상 한 편을 제작합니다.",
    platforms: ["youtube", "instagram"],
    categories: ["gaming"],
    followerMin: 3000,
    followerMax: null,
    budgetAmount: "3900000.00",
    currency: "KRW",
    recruitmentTarget: 4,
    deadline: "2027-02-24",
  },
  {
    key: "genshin",
    title: "원신 · 몬드 탐험 숏폼",
    summary:
      "몬드에서 처음 만나는 바람 원소 기믹과 보물상자 세 곳을 세로 영상으로 소개해 주세요. 초보 여행자가 그대로 따라갈 수 있도록 출발 지점과 이동 경로를 담아 주세요.",
    platforms: ["youtube", "tiktok"],
    categories: ["gaming"],
    followerMin: 5000,
    followerMax: null,
    budgetAmount: "4500000.00",
    currency: "KRW",
    recruitmentTarget: 3,
    deadline: "2027-01-10",
  },
  {
    key: "star-rail",
    title: "붕괴: 스타레일 · 약점 격파 공략",
    summary:
      "같은 적을 상대로 파티의 속성과 행동 순서를 바꿔 보세요. 두 전투를 비교하며 약점 격파 타이밍을 설명하는 5분 공략 영상을 모집합니다.",
    platforms: ["youtube"],
    categories: ["gaming"],
    followerMin: 10000,
    followerMax: null,
    budgetAmount: "5200000.00",
    currency: "KRW",
    recruitmentTarget: 3,
    deadline: "2027-01-17",
  },
  {
    key: "wuthering-waves",
    title: "명조 · 홀로그램 보스 도전 방송",
    summary:
      "전술 홀로그램 보스 한 종에 도전하는 라이브 방송을 진행해 주세요. 회피와 변주 스킬을 성공시킨 순간을 골라 해설이 담긴 하이라이트 한 편을 제작합니다.",
    platforms: ["chzzk", "youtube"],
    categories: ["gaming"],
    followerMin: 3000,
    followerMax: null,
    budgetAmount: "3800000.00",
    currency: "KRW",
    recruitmentTarget: 5,
    deadline: "2027-01-24",
  },
  {
    key: "zenless",
    title: "젠레스 존 제로 · 교대 전투 챌린지",
    summary:
      "세 에이전트를 교대하며 패링과 연계 공격을 이어 가는 과정을 45초 이내로 편집해 주세요. 화면 자막에 교대 타이밍을 표시해 시청자가 같은 콤보를 시도할 수 있게 합니다.",
    platforms: ["tiktok", "instagram"],
    categories: ["gaming"],
    followerMin: 1000,
    followerMax: 150000,
    budgetAmount: "2600000.00",
    currency: "KRW",
    recruitmentTarget: 4,
    deadline: "2027-01-30",
  },
  {
    key: "once-human",
    title: "원스 휴먼 · 협동 생존 기지 짓기",
    summary:
      "동료와 역할을 나눠 자원을 모으고 첫 기지를 짓는 협동 방송을 모집합니다. 완성한 기지를 둘러보며 초반 생존에 도움이 된 설계 한 가지를 소개해 주세요.",
    platforms: ["soop", "youtube"],
    categories: ["gaming"],
    followerMin: 3000,
    followerMax: null,
    budgetAmount: "4200000.00",
    currency: "KRW",
    recruitmentTarget: 4,
    deadline: "2027-02-07",
  },
  {
    key: "infinity-nikki",
    title: "인피니티 니키 · 미라랜드 룩북",
    summary:
      "미라랜드에서 고른 세 장소에 어울리는 코디를 완성해 주세요. 캐릭터 전신 사진 세 장과 장소가 전환되는 릴스 한 편으로 나만의 룩북을 만듭니다.",
    platforms: ["instagram", "tiktok"],
    categories: ["gaming"],
    followerMin: 1000,
    followerMax: null,
    budgetAmount: "2900000.00",
    currency: "KRW",
    recruitmentTarget: 3,
    deadline: "2027-02-14",
  },
  {
    key: "naraka",
    title: "나라카: 블레이드포인트 · 삼인조 팀플레이",
    summary:
      "세 명이 한 팀으로 참여해 합류, 구조, 교전 장면을 담은 한 판을 중계해 주세요. 경기 후 팀의 판단이 승부를 바꾼 순간을 골라 리플레이로 짚어 봅니다.",
    platforms: ["chzzk", "twitch"],
    categories: ["gaming"],
    followerMin: 5000,
    followerMax: null,
    budgetAmount: "6100000.00",
    currency: "KRW",
    recruitmentTarget: 4,
    deadline: "2027-02-21",
  },
  {
    key: "nte",
    title: "이환 · 헤테로 시티 야간 드라이브",
    summary:
      "헤테로 시티를 달리며 낮과 밤의 풍경이 달라지는 지점을 찾아 주세요. 직접 촬영한 주행 장면과 도보 탐방 장면을 엮어 3분 분량의 도시 여행 영상을 제작합니다.",
    platforms: ["youtube", "instagram"],
    categories: ["gaming"],
    followerMin: 3000,
    followerMax: null,
    budgetAmount: "3600000.00",
    currency: "KRW",
    recruitmentTarget: 5,
    deadline: "2027-02-28",
  },
  {
    key: "starlight-odyssey",
    legacyTitle: "Starlight Odyssey · Launch Preview",
    title: "타워 오브 판타지 · 초보 개척자 탐험 가이드",
    summary:
      "새 캐릭터로 필드를 탐험하며 무기 조합과 이동 방법을 소개해 주세요. 첫 플레이를 6~8분 영상 한 편과 초심자용 숏폼 두 편으로 구성합니다.",
    platforms: ["youtube", "tiktok"],
    categories: ["gaming", "entertainment"],
    followerMin: 10000,
    followerMax: 500000,
    budgetAmount: "5000.00",
    currency: "USD",
    recruitmentTarget: 3,
    deadline: "2027-01-15",
    application: {
      status: "SUBMITTED",
      proposedAmount: "1800.00",
      proposal:
        "[Demo proposal] A fictional three-creator roster will produce a Korean first-look video and two short clips. This entry illustrates a submitted application; it is not a real commitment.",
    },
  },
  {
    key: "frost-haven",
    legacyTitle: "Frost Haven · Survival Challenge",
    title: "언던 · 협동 생존 기지 챌린지",
    summary:
      "두 크리에이터가 90분 동안 협력해 자재를 모으고 거점을 꾸밉니다. 시청자 투표로 정한 건축 과제를 수행하고, 방송 후 5일 안에 하이라이트를 제출해 주세요.",
    platforms: ["youtube", "twitch"],
    categories: ["gaming"],
    followerMin: 5000,
    followerMax: 200000,
    budgetAmount: "8000000.00",
    currency: "KRW",
    recruitmentTarget: 2,
    deadline: "2027-01-22",
    application: {
      status: "SHORTLISTED",
      proposedAmount: "2500000.00",
      proposal:
        "[Demo proposal] Two fictional streamers will collaborate on a survival challenge, followed by one edited highlight. Shortlisted is a sample status only; no advertiser has reviewed this proposal.",
    },
  },
  {
    key: "neon-rally",
    legacyTitle: "Neon Rally · Weekend Creator Cup",
    title: "레이싱 마스터 · 주말 타임어택",
    summary:
      "같은 코스를 세 번 달리며 코너 진입 속도와 주행 라인을 비교해 주세요. 기록 단축의 결정적인 순간을 담은 세로 영상 한 편과 비하인드 스토리를 모집합니다.",
    platforms: ["instagram", "tiktok"],
    categories: ["gaming", "entertainment"],
    followerMin: 1000,
    followerMax: 100000,
    budgetAmount: "24000.00",
    currency: "CNY",
    recruitmentTarget: 3,
    deadline: "2027-01-29",
    application: {
      status: "ACCEPTED",
      proposedAmount: "8000.00",
      proposal:
        "[Demo proposal] A fictional creator team will make one racing challenge and a story set. Accepted is an illustrative status, not an executed contract, real selection or payment approval.",
    },
  },
  {
    key: "cloud-garden",
    legacyTitle: "Cloud Garden · Cozy Play Sessions",
    title: "두근두근타운 · 나만의 정원 투어",
    summary:
      "꽃을 고르고 화단을 배치하는 과정을 촬영해 주세요. 완성된 정원과 친구를 초대해 함께 즐기는 모습을 5분 투어와 짧은 세로 영상에 담습니다.",
    platforms: ["youtube", "instagram"],
    categories: ["gaming", "lifestyle"],
    followerMin: 3000,
    followerMax: 150000,
    budgetAmount: "3200.00",
    currency: "USD",
    recruitmentTarget: 2,
    deadline: "2027-01-31",
    application: {
      status: "REJECTED",
      proposedAmount: "950.00",
      proposal:
        "[Demo proposal] This fictional proposal demonstrates the not-selected state and project history. No real creator, advertiser or commercial decision is represented.",
    },
  },
  {
    key: "pixel-quest",
    legacyTitle: "Pixel Quest · First Adventure Shorts",
    title: "이스트워드 · 픽셀 모험 일지",
    summary:
      "존과 샘이 함께 길을 찾는 장면을 직접 플레이해 주세요. 첫 탐험, 퍼즐 풀이, 기억에 남는 풍경을 각각 30~45초 분량의 영상으로 구성합니다.",
    platforms: ["tiktok", "youtube"],
    categories: ["gaming"],
    followerMin: 1000,
    followerMax: 50000,
    budgetAmount: "2500000.00",
    currency: "KRW",
    recruitmentTarget: 2,
    deadline: "2027-02-05",
  },
  {
    key: "arcane-tactics",
    legacyTitle: "Arcane Tactics · Strategy Lab",
    title: "소드 오브 콘발라리아 · 지형 전술 연구소",
    summary:
      "같은 전투를 서로 다른 배치로 플레이하며 고저차와 지형물 활용을 비교해 주세요. 초보 단장이 따라 할 수 있는 공략 영상 한 편과 핵심 장면을 담은 스레드를 제작합니다.",
    platforms: ["youtube", "x"],
    categories: ["gaming", "technology"],
    followerMin: 20000,
    followerMax: 1000000,
    budgetAmount: "7500.00",
    currency: "USD",
    recruitmentTarget: 3,
    deadline: "2027-02-12",
  },
  {
    key: "moonlight-cafe",
    legacyTitle: "Moonlight Café · Story Reveal",
    title: "동방야작식당 · 미스티아의 저녁 영업",
    summary:
      "낮에는 식재료를 모으고 저녁에는 손님을 맞는 미스티아의 하루를 소개해 주세요. 손님 취향에 맞춘 한 끼를 숏폼으로 담고 다음 메뉴는 시청자 투표로 정합니다.",
    platforms: ["instagram", "facebook"],
    categories: ["gaming", "lifestyle"],
    followerMin: 5000,
    followerMax: 300000,
    budgetAmount: "18000.00",
    currency: "CNY",
    recruitmentTarget: 2,
    deadline: "2027-02-19",
  },
  {
    key: "aether-arena",
    legacyTitle: "Aether Arena · Community Scrims",
    title: "마블 라이벌즈 · 커뮤니티 친선전",
    summary:
      "시청자와 두 팀을 꾸려 친선전을 중계해 주세요. 팀업 스킬이 전투에 영향을 준 순간을 해설하고, 다음 날 주요 장면을 모은 하이라이트를 공유합니다.",
    platforms: ["twitch", "youtube"],
    categories: ["gaming", "entertainment"],
    followerMin: 50000,
    followerMax: null,
    budgetAmount: "15000000.00",
    currency: "KRW",
    recruitmentTarget: 5,
    deadline: "2027-02-26",
  },
];

const actorId = "fm-demo-actor-agency-v1";
const actorEmail = "agency-demo-system@futures-medialab.invalid";
const brandSlug = "demo-agency-campaigns-v1";
const campaignId = (key) => `fm-demo-campaign-${key}`;
const closingTime = (item) => new Date(`${item.deadline}T23:59:59+09:00`);
const applicationId = (key) => `fm-demo-application-${key}`;
const hasMarker = (value) =>
  value?.demo === true && value?.seed === DEMO_CAMPAIGN_SEED;

async function inspect(tx) {
  const agency = await tx.user.findUnique({
    where: { email: "agency@agency.com" },
    select: {
      id: true,
      memberships: {
        where: { organization: { type: "AGENCY" } },
        select: {
          organizationId: true,
          organization: { select: { status: true, metadata: true } },
        },
      },
    },
  });
  assert.ok(
    agency && agency.memberships.length === 1,
    "Expected exactly one agency@agency.com agency membership.",
  );
  const member = agency.memberships[0];
  assert.ok(
    hasApprovedTestWorkspaceAccess(member.organization),
    "The target agency must be an ACTIVE, explicitly approved test workspace.",
  );
  const [actor, emailOwner, brand, slugOwner, campaigns, applications] =
    await Promise.all([
      tx.user.findUnique({
        where: { id: actorId },
        select: {
          email: true,
          _count: {
            select: { accounts: true, sessions: true, memberships: true },
          },
        },
      }),
      tx.user.findUnique({
        where: { email: actorEmail },
        select: { id: true },
      }),
      tx.organization.findUnique({ where: { id: DEMO_CAMPAIGN_BRAND_ID } }),
      tx.organization.findUnique({
        where: { slug: brandSlug },
        select: { id: true },
      }),
      tx.campaign.findMany({
        where: {
          id: { in: demoCampaigns.map((item) => campaignId(item.key)) },
        },
      }),
      tx.campaignApplication.findMany({
        where: {
          OR: [
            {
              id: {
                in: demoCampaigns
                  .filter((item) => item.application)
                  .map((item) => applicationId(item.key)),
              },
            },
            {
              campaignId: {
                in: demoCampaigns
                  .filter((item) => item.application)
                  .map((item) => campaignId(item.key)),
              },
              agencyOrganizationId: member.organizationId,
            },
          ],
        },
      }),
    ]);
  assert.ok(
    !actor ||
      (actor.email === actorEmail &&
        Object.values(actor._count).every((count) => count === 0)),
    "Reserved demo actor collision or unexpected login access; no changes made.",
  );
  assert.ok(
    !emailOwner || emailOwner.id === actorId,
    "Reserved demo email collision; no changes made.",
  );
  assert.ok(
    !brand ||
      (brand.type === "BRAND" &&
        brand.slug === brandSlug &&
        brand.status === "ACTIVE" &&
        hasMarker(brand.metadata)),
    "Reserved demo brand collision; no changes made.",
  );
  assert.ok(
    !slugOwner || slugOwner.id === DEMO_CAMPAIGN_BRAND_ID,
    "Reserved demo slug collision; no changes made.",
  );
  for (const campaign of campaigns) {
    assert.ok(
      campaign.brandOrganizationId === DEMO_CAMPAIGN_BRAND_ID &&
        campaign.createdById === actorId &&
        hasMarker(campaign.requirements),
      "Reserved campaign collision; no changes made.",
    );
  }
  for (const application of applications) {
    const fixture = demoCampaigns.find(
      (item) => application.id === applicationId(item.key),
    );
    assert.ok(
      fixture?.application &&
        application.campaignId === campaignId(fixture.key) &&
        application.agencyOrganizationId === member.organizationId &&
        application.submittedById === agency.id,
      "Existing application does not belong to this fixture; no changes made.",
    );
  }
  return { agency, member, actor, brand, campaigns, applications };
}

export async function seedAgencyDemo({
  apply = false,
  // Dependency injection permits transaction/idempotency tests with no DB access.
  databaseClientFactory = createDatabaseClient,
} = {}) {
  if (databaseClientFactory === createDatabaseClient)
    assert.ok(
      process.env.DATABASE_URL,
      "Supply DATABASE_URL through the existing environment.",
    );
  const db = databaseClientFactory();
  try {
    await db.$queryRaw`SELECT 1`;
    return await db.$transaction(
      async (tx) => {
        const state = await inspect(tx);
        const missingCampaigns = demoCampaigns.filter(
          (item) =>
            !state.campaigns.some((row) => row.id === campaignId(item.key)),
        );
        const updates = [];
        for (const row of state.campaigns) {
          const item = demoCampaigns.find(
            (fixture) => campaignId(fixture.key) === row.id,
          );
          if (row.status !== "RECRUITING") continue;
          const data = {};
          if (
            !row.applicationDeadline ||
            row.applicationDeadline < closingTime(item)
          )
            data.applicationDeadline = closingTime(item);
          const title = `[Demo] ${item.title}`;
          if (item.legacyTitle && row.title === `[Demo] ${item.legacyTitle}`) {
            data.title = title;
            data.summary = item.summary;
          }
          if (data.title || row.title === title) {
            const cover = getDemoCampaignArtwork(row);
            if (row.coverImageUrl !== cover) data.coverImageUrl = cover;
          }
          if (
            row.requirements.supplierOffer?.recruitmentTarget == null &&
            row.requirements.brandBrief?.creatorCount == null
          ) {
            data.requirements = {
              ...row.requirements,
              supplierOffer: {
                ...row.requirements.supplierOffer,
                recruitmentTarget: item.recruitmentTarget,
              },
            };
          }
          if (Object.keys(data).length)
            updates.push({ where: { id: row.id }, data });
        }
        const missingApplications = demoCampaigns.filter(
          (item) =>
            item.application &&
            !state.applications.some(
              (row) => row.id === applicationId(item.key),
            ),
        );
        const plan = {
          mode: apply ? "apply" : "dry-run",
          target: "agency@agency.com",
          campaignsToAdd: missingCampaigns.length,
          applicationsToAdd: missingApplications.length,
          deadlinesToExtend: updates.filter(
            ({ data }) => data.applicationDeadline,
          ).length,
          targetsToFill: updates.filter(({ data }) => data.requirements).length,
          titlesToRefresh: updates.filter(({ data }) => data.title).length,
          coversToRefresh: updates.filter(({ data }) => data.coverImageUrl)
            .length,
        };
        if (!apply) return plan;
        if (!state.actor)
          await tx.user.create({
            data: {
              id: actorId,
              email: actorEmail,
              name: "[Demo] Fixture author — no login",
              emailVerified: false,
            },
          });
        if (!state.brand)
          await tx.organization.create({
            data: {
              id: DEMO_CAMPAIGN_BRAND_ID,
              slug: brandSlug,
              name: "[Demo] Fictional game publisher",
              type: "BRAND",
              status: "ACTIVE",
              countryCode: "KR",
              metadata: { demo: true, seed: DEMO_CAMPAIGN_SEED },
            },
          });
        for (const update of updates) await tx.campaign.update(update);
        const now = new Date();
        for (const item of missingCampaigns) {
          await tx.campaign.create({
            data: {
              id: campaignId(item.key),
              createdById: actorId,
              brandOrganizationId: DEMO_CAMPAIGN_BRAND_ID,
              title: `[Demo] ${item.title}`,
              summary: item.summary,
              status: "RECRUITING",
              platforms: item.platforms,
              regions: ["KR"],
              categories: item.categories,
              followerMin: item.followerMin,
              followerMax: item.followerMax,
              budgetAmount: item.budgetAmount,
              currency: item.currency,
              publishedAt: new Date(
                now.getTime() - demoCampaigns.indexOf(item) * 3600000,
              ),
              applicationDeadline: closingTime(item),
              coverImageUrl: getDemoCampaignArtwork({
                id: campaignId(item.key),
                brandOrganizationId: DEMO_CAMPAIGN_BRAND_ID,
                requirements: { demo: true },
              }),
              requirements: {
                demo: true,
                seed: DEMO_CAMPAIGN_SEED,
                supplierOffer: { recruitmentTarget: item.recruitmentTarget },
                disclaimer:
                  "Fictional test data. No real advertising, contract, settlement or payment.",
              },
            },
          });
        }
        for (const item of missingApplications) {
          await tx.campaignApplication.create({
            data: {
              id: applicationId(item.key),
              campaignId: campaignId(item.key),
              agencyOrganizationId: state.member.organizationId,
              submittedById: state.agency.id,
              ...item.application,
              currency: item.currency,
              rosterSnapshot: [],
              createdAt: new Date(
                now.getTime() - (demoCampaigns.indexOf(item) + 1) * 86400000,
              ),
            },
          });
        }
        if (
          missingCampaigns.length ||
          missingApplications.length ||
          updates.length
        )
          await tx.auditLog.create({
            data: {
              actorId,
              action: "demo.agency.seeded",
              entityType: "Organization",
              entityId: DEMO_CAMPAIGN_BRAND_ID,
              payload: {
                seed: DEMO_CAMPAIGN_SEED,
                campaignsCreated: missingCampaigns.length,
                deadlinesExtended: plan.deadlinesToExtend,
                titlesUpdated: plan.titlesToRefresh,
                recruitmentTargetsFilled: plan.targetsToFill,
                coversUpdated: plan.coversToRefresh,
                applicationsCreated: missingApplications.length,
              },
            },
          });
        return plan;
      },
      { isolationLevel: "Serializable", maxWait: 20000, timeout: 30000 },
    );
  } finally {
    await db.$disconnect();
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const unknown = process.argv.slice(2).filter((arg) => arg !== "--apply");
  assert.equal(
    unknown.length,
    0,
    "Only --apply is supported. Omit it for a read-only dry run.",
  );
  try {
    console.log(
      JSON.stringify(
        await seedAgencyDemo({ apply: process.argv.includes("--apply") }),
        null,
        2,
      ),
    );
  } catch (error) {
    console.error(
      error instanceof assert.AssertionError
        ? error.message
        : "Demo seed failed; the transaction was rolled back. Check the database connection and retry.",
    );
    process.exitCode = 1;
  }
}
