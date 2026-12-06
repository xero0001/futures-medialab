/** Reserved fixture namespace. Demo records never represent a paying advertiser. */
export const DEMO_CAMPAIGN_BRAND_ID = "fm-demo-brand-agency-v1";
export const DEMO_CAMPAIGN_SEED = "agency-workspace-v1";

const demoArtwork = {
  "fm-demo-campaign-endfield": "/campaign-art/agency/endfield.webp",
  "fm-demo-campaign-girls-frontline-2":
    "/campaign-art/agency/girls-frontline-2.webp",
  "fm-demo-campaign-reverse-1999": "/campaign-art/agency/reverse-1999.webp",
  "fm-demo-campaign-honkai-impact-3rd":
    "/campaign-art/agency/honkai-impact-3rd.webp",
  "fm-demo-campaign-genshin": "/campaign-art/agency/genshin.webp",
  "fm-demo-campaign-star-rail": "/campaign-art/agency/star-rail.webp",
  "fm-demo-campaign-zenless": "/campaign-art/agency/zenless.webp",
  "fm-demo-campaign-nte": "/campaign-art/agency/nte.webp",
  "fm-demo-campaign-wuthering-waves":
    "/campaign-art/agency/wuthering-waves.webp",
  "fm-demo-campaign-once-human": "/campaign-art/agency/once-human.webp",
  "fm-demo-campaign-infinity-nikki": "/campaign-art/agency/infinity-nikki.webp",
  "fm-demo-campaign-naraka": "/campaign-art/agency/naraka.webp",
  "fm-demo-campaign-starlight-odyssey":
    "/campaign-art/agency/tower-of-fantasy.webp",
  "fm-demo-campaign-frost-haven": "/campaign-art/agency/undawn.webp",
  "fm-demo-campaign-neon-rally": "/campaign-art/agency/racing-master.webp",
  "fm-demo-campaign-cloud-garden": "/campaign-art/agency/heartopia.webp",
  "fm-demo-campaign-pixel-quest": "/campaign-art/agency/eastward.webp",
  "fm-demo-campaign-arcane-tactics":
    "/campaign-art/agency/sword-of-convallaria.webp",
  "fm-demo-campaign-moonlight-cafe":
    "/campaign-art/agency/mystias-izakaya.webp",
  "fm-demo-campaign-aether-arena": "/campaign-art/agency/marvel-rivals.webp",
} as const;

/** Only known demo fixtures receive local campaign artwork, never caller URLs. */
export function getDemoCampaignArtwork(campaign: {
  id: string;
  brandOrganizationId?: string;
  requirements: unknown;
}): (typeof demoArtwork)[keyof typeof demoArtwork] | null {
  if (!isDemoCampaign(campaign) || !Object.hasOwn(demoArtwork, campaign.id))
    return null;
  return demoArtwork[campaign.id as keyof typeof demoArtwork];
}

export function isDemoCampaign(campaign: {
  brandOrganizationId?: string;
  requirements: unknown;
}): boolean {
  if (campaign.brandOrganizationId === DEMO_CAMPAIGN_BRAND_ID) return true;
  const value = campaign.requirements;
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.hasOwn(value, "demo") &&
    (value as Record<string, unknown>).demo === true
  );
}

export function canAccessCampaign(
  campaign: { brandOrganizationId?: string; requirements: unknown },
  approvedTestAccess: boolean,
): boolean {
  return !isDemoCampaign(campaign) || approvedTestAccess;
}
