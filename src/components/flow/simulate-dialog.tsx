import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, Loader2, Check, AlertTriangle, Activity } from "lucide-react";
import type { Node } from "reactflow";
import type { ActionNodeData } from "./nodes";

export type Guardrail = { id: string; label: string; enabled: boolean };

export const DEFAULT_GUARDRAILS: Guardrail[] = [
  { id: "max_in", label: "Max amount_in ≤ 100 SUI", enabled: true },
  { id: "slippage", label: "Slippage ≤ 1.0%", enabled: true },
  { id: "allowlist", label: "Recipient must be on allowlist", enabled: false },
  { id: "ttl", label: "Deadline within 60s", enabled: true },
  { id: "dry_run", label: "Require successful dry-run", enabled: true },
];

export function SimulateDialog({
  nodes,
  guardrails,
  onChange,
  onClose,
}: {
  nodes: Node[];
  guardrails: Guardrail[];
  onChange: (g: Guardrail[]) => void;
  onClose: () => void;
}) {
  const [phase, setPhase] = useState<"idle" | "simulating" | "ok" | "fail">("idle");
  const actions = nodes.filter((n) => n.type === "action").map((n) => n.data as ActionNodeData);

  useEffect(() => {
    setPhase("simulating");
    const t = setTimeout(() => setPhase(actions.length > 0 ? "ok" : "fail"), 1100);
    return () => clearTimeout(t);
  }, []);

  const toggle = (id: string) => onChange(guardrails.map((g) => (g.id === id ? { ...g, enabled: !g.enabled } : g)));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.22 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-2xl bg-card border border-border shadow-[var(--shadow-float)] overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
              <Activity className="h-3 w-3" /> Testnet simulation
            </div>
            <h3 className="font-display text-2xl tracking-tight">Dry-run & guardrails</h3>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-secondary">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-0">
          <div className="p-5 border-r border-border">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">PTB preview</div>
            <pre className="mt-2 rounded-xl bg-foreground/5 border border-border p-3 text-[11px] font-mono overflow-auto max-h-[320px]">
{`const tx = new Transaction();
${actions
  .map(
    (a, i) =>
      `// step ${i + 1} · ${a.protocol}::${a.action}
const r${i} = tx.moveCall({
  target: "${a.protocolId}::${(a.module ?? "module")}::${a.action.toLowerCase().replace(/\s+/g, "_")}",
  arguments: [${a.ports?.inputs.map((p) => `tx.pure("${p.label}")`).join(", ") ?? ""}],
});`,
  )
  .join("\n")}
return tx;`}
            </pre>
            <div className="mt-3 flex items-center gap-2 text-sm">
              {phase === "simulating" && (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  <span className="text-muted-foreground">Simulating on Sui testnet…</span>
                </>
              )}
              {phase === "ok" && (
                <>
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-mint text-mint-foreground">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>Dry-run succeeded · gas ≈ <span className="font-mono">0.0021 SUI</span></span>
                </>
              )}
              {phase === "fail" && (
                <>
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-peach text-peach-foreground">
                    <AlertTriangle className="h-3 w-3" />
                  </span>
                  <span>Add at least one action node to simulate.</span>
                </>
              )}
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Guardrails</div>
            <p className="mt-1 text-xs text-muted-foreground">
              Enforced before execution. Violations abort the agent's call.
            </p>
            <div className="mt-3 space-y-1.5">
              {guardrails.map((g) => (
                <label
                  key={g.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 px-3 py-2 cursor-pointer hover:bg-secondary/60"
                >
                  <span className="text-sm">{g.label}</span>
                  <input
                    type="checkbox"
                    checked={g.enabled}
                    onChange={() => toggle(g.id)}
                    className="accent-primary"
                  />
                </label>
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-sky/30 text-sky-foreground p-3 text-[11px]">
              At runtime, Conduit builds the PTB, checks guardrails, dry-runs it,
              and only then asks the wallet agent to sign and execute.
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
