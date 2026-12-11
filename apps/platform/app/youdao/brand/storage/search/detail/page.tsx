import { notFound } from "next/navigation";
import { CreatorDetail } from "../../../_components/creator-detail";
import { dsandId } from "../../../_components/dsand-reference";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  if ((await searchParams).id !== dsandId) notFound();
  return <CreatorDetail />;
}
