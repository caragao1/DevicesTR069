import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CapabilityReport } from "@/components/CapabilityReport";
import { PrintButton } from "@/components/PrintButton";

// Link público temporário de um relatório comparativo (ver botão "Gerar link
// para compartilhar" em /capacidades/relatorio e createReportShareAction).
// Não exige login: é feito para ser enviado a quem está fora do sistema.
export default async function SharedCapabilityReportPage({
  params,
}: PageProps<"/capacidades/relatorio/compartilhado/[token]">) {
  const { token } = await params;

  const share = await prisma.capabilityReportShare.findUnique({ where: { token } });
  if (!share) notFound();

  if (share.expiresAt < new Date()) {
    await prisma.capabilityReportShare.delete({ where: { id: share.id } }).catch(() => {});
    notFound();
  }

  const found = await prisma.equipmentCapability.findMany({ where: { id: { in: share.ids } } });
  const byId = new Map(found.map((r) => [r.id, r]));
  const records = share.ids.map((id) => byId.get(id)).filter((r): r is NonNullable<typeof r> => Boolean(r));

  const generatedAt = share.createdAt.toLocaleString("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  });
  const expiresNote = `Link temporário — expira em ${share.expiresAt.toLocaleString("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  })}.`;

  return (
    <CapabilityReport
      records={records}
      onlyDiff={share.onlyDiff}
      generatedAt={generatedAt}
      actions={<PrintButton />}
      expiresNote={expiresNote}
    />
  );
}
