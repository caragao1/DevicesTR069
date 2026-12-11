"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { registerCapabilityBySerialAction } from "@/lib/actions/capabilities";

const buttonClass =
  "rounded-md border border-stone-200 px-2 py-1 text-xs font-medium text-stone-600 transition hover:bg-stone-100 disabled:opacity-50 dark:border-slate-700 dark:text-stone-300 dark:hover:bg-slate-800";

// Reconsulta um equipamento não homologado: se o ACS já tiver passado a
// informar capacidades para essa combinação, o registro some desta lista e
// aparece em /capacidades (ver delete em fetchAndStoreCapabilities).
export function RetryUnhomologatedButton({ serialNumber }: { serialNumber: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | { error: string }>("idle");

  async function retry() {
    setState("loading");
    const result = await registerCapabilityBySerialAction(serialNumber);
    if (result.ok) {
      router.refresh();
      return;
    }
    setState({
      error: result.needsLogin ? "Conecte-se ao ACS (em Registrar ou Descobrir) para tentar de novo." : result.error,
    });
  }

  if (typeof state === "object") {
    return <span className="text-xs text-red-700 dark:text-red-400">{state.error}</span>;
  }

  return (
    <button type="button" onClick={retry} disabled={state === "loading"} className={buttonClass}>
      {state === "loading" ? "Consultando..." : "Tentar de novo"}
    </button>
  );
}
