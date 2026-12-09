import { prisma } from "@/lib/prisma";
import { CapabilityReport } from "@/components/CapabilityReport";
import { PrintButton } from "@/components/PrintButton";
import { ShareReportButton } from "@/components/ShareReportButton";

function parseIds(value: string | string[] | undefined): string[] {
  if (typeof value !== "string") return [];
  return [...new Set(value.split(",").map((id) => id.trim()).filter(Boolean))];
}

export default async function CapabilitiesReportPage({
  searchParams,
}: PageProps<"/capacidades/relatorio">) {
  const sp = await searchParams;
  const ids = parseIds(sp.ids);
  const onlyDiff = sp.diff === "1";

  const found = ids.length
    ? await prisma.equipmentCapability.findMany({ where: { id: { in: ids } } })
    : [];
  const byId = new Map(found.map((r) => [r.id, r]));
  const records = ids.map((id) => byId.get(id)).filter((r): r is NonNullable<typeof r> => Boolean(r));

  const generatedAt = new Date().toLocaleString("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  });
  const toggleHref = `/capacidades/relatorio?ids=${encodeURIComponent(ids.join(","))}${onlyDiff ? "" : "&diff=1"}`;

  return (
    <CapabilityReport
      records={records}
      onlyDiff={onlyDiff}
      generatedAt={generatedAt}
      toggleHref={toggleHref}
      actions={
        <>
          <ShareReportButton ids={records.map((r) => r.id)} onlyDiff={onlyDiff} />
          <PrintButton />
        </>
      }
    />
  );
}
