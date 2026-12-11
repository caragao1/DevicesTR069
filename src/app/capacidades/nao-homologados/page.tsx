import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { RetryUnhomologatedButton } from "@/components/RetryUnhomologatedButton";

// Combinações fabricante/modelo/hardware/firmware que o ACS reconhece mas não
// informa capacidades (ver fetchAndStoreCapabilities) — seguem aqui até o ACS
// passar a responder com capacidades, quando saem sozinhas desta lista.
export default async function UnhomologatedEquipmentPage() {
  const session = await getSession();
  const items = await prisma.unhomologatedEquipment.findMany({
    orderBy: [
      { manufacturer: "asc" },
      { modelName: "asc" },
      { hardware: "asc" },
      { firmwareVersion: "asc" },
    ],
  });

  const dateFormat: Intl.DateTimeFormatOptions = {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-50">
          Equipamentos não homologados
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-stone-500 dark:text-slate-400">
          Combinações de fabricante, modelo, hardware e firmware que o ACS reconhece, mas para as
          quais não informa quais recursos são suportados. Ficam aqui até o ACS passar a responder
          com capacidades para essa combinação — quando isso acontece, o registro sai desta lista e
          passa a aparecer em &quot;Equipamentos registrados&quot;.
        </p>
      </div>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500 dark:border-slate-700 dark:text-slate-400">
          Nenhum equipamento não homologado no momento.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500 dark:border-slate-800 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2">Fabricante / modelo</th>
                <th className="px-3 py-2">Hardware</th>
                <th className="px-3 py-2">Firmware</th>
                <th className="px-3 py-2">Pacote ACS</th>
                <th className="px-3 py-2">SN de exemplo</th>
                <th className="px-3 py-2">Visto pela 1ª vez</th>
                <th className="px-3 py-2">Visto por último</th>
                {session && (
                  <th className="px-3 py-2">
                    <span className="sr-only">Ações</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-stone-100 last:border-0 dark:border-slate-800">
                  <td className="px-3 py-2">
                    <span className="font-medium text-stone-900 dark:text-stone-100">
                      {item.manufacturer}
                    </span>{" "}
                    {item.modelName}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">{item.hardware}</td>
                  <td className="px-3 py-2 font-mono text-xs">{item.firmwareVersion}</td>
                  <td className="px-3 py-2 font-mono text-xs">{item.packageVersion ?? "—"}</td>
                  <td className="px-3 py-2 font-mono text-xs">{item.serialNumber ?? "—"}</td>
                  <td className="px-3 py-2 text-xs text-stone-600 dark:text-slate-400">
                    {item.firstSeenAt.toLocaleString("pt-BR", dateFormat)}
                  </td>
                  <td className="px-3 py-2 text-xs text-stone-600 dark:text-slate-400">
                    {item.lastSeenAt.toLocaleString("pt-BR", dateFormat)}
                  </td>
                  {session && (
                    <td className="px-3 py-2">
                      {item.serialNumber && <RetryUnhomologatedButton serialNumber={item.serialNumber} />}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
