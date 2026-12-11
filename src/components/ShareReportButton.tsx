"use client";

import { useState } from "react";
import { createReportShareAction } from "@/lib/actions/capabilities";

const buttonClass =
  "rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50 dark:bg-teal-600 dark:hover:bg-teal-500";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ok"; url: string }
  | { status: "error"; message: string };

// Gera um link público temporário (expira em 7 dias) com o mesmo relatório
// desta tela, para enviar a quem não tem login no sistema.
export function ShareReportButton({ ids, onlyDiff }: { ids: string[]; onlyDiff: boolean }) {
  const [state, setState] = useState<State>({ status: "idle" });
  const [copied, setCopied] = useState(false);

  async function generate() {
    setState({ status: "loading" });
    const result = await createReportShareAction(ids, onlyDiff);
    setState(result.ok ? { status: "ok", url: result.url } : { status: "error", message: result.error });
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.alert("Não foi possível copiar. Selecione o link e copie manualmente.");
    }
  }

  if (state.status === "ok") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <input
          readOnly
          value={state.url}
          onFocus={(event) => event.target.select()}
          className="w-64 rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-700 dark:border-slate-700 dark:bg-slate-900 dark:text-stone-200"
        />
        <button type="button" onClick={() => copy(state.url)} className={buttonClass}>
          {copied ? "Copiado!" : "Copiar link"}
        </button>
        <span className="text-xs text-stone-500 dark:text-slate-400">Expira em 7 dias</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={generate} disabled={state.status === "loading"} className={buttonClass}>
        {state.status === "loading" ? "Gerando..." : "Gerar link para compartilhar"}
      </button>
      {state.status === "error" && (
        <span className="text-xs text-red-700 dark:text-red-400">{state.message}</span>
      )}
    </div>
  );
}
