import type { Prisma } from "@futures-medialab/database";

const publishedProposal = {
  publishedAt: { not: null },
  supersededAt: null,
  status: { not: "SUPERSEDED" },
} satisfies Prisma.CampaignProposalWhereInput;
export const recruitedCreators = {
  where: {
    campaign: { type: "OPEN_BIDDING" },
    status: { in: ["SUBMITTED", "SHORTLISTED", "ACCEPTED"] },
  },
  select: {
    rows: {
      where: {
        status: { notIn: ["DRAFT", "WITHDRAWN", "REJECTED"] },
        OR: [
          { status: "ACCEPTED" },
          { application: { status: "ACCEPTED" } },
          {
            proposalItems: {
              some: { status: "APPROVED", proposal: publishedProposal },
            },
          },
        ],
        proposalItems: {
          none: { status: "REJECTED", proposal: publishedProposal },
        },
      },
      select: { creatorId: true },
    },
    // Older accepted applications carry a roster without per-channel rows.
    creators: {
      where: { application: { status: "ACCEPTED", rows: { none: {} } } },
      select: { creatorId: true },
    },
  },
} satisfies Prisma.CampaignApplicationFindManyArgs;

type Selection = Prisma.CampaignApplicationGetPayload<{
  select: typeof recruitedCreators.select;
}>;

export function recruitedCreatorCount(applications: Selection[]) {
  return new Set(
    applications.flatMap(({ rows, creators }) =>
      [...rows, ...creators].map(({ creatorId }) => creatorId),
    ),
  ).size;
}
