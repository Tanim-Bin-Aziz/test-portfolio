import { notFound } from "next/navigation";
import { getRunwayLook } from "@/lib/runway";
import RunwayLookForm from "@/components/dashboard/RunwayLookForm";

export default async function EditRunwayLookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const look = await getRunwayLook(id);

  if (!look) notFound();

  return <RunwayLookForm look={look} />;
}
