import { memo } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { motion } from "framer-motion";

export type ActionNodeData = {
  protocol: string;
  protocolId: string;
  action: string;
  description: string;
  color: "mint" | "peach" | "sky" | "lilac";
  inputs: { key: string; label: string; type: string }[];
};

const colorMap: Record<string, { bg: string; ring: string; text: string }> = {
  mint: { bg: "bg-mint", ring: "ring-mint-foreground/20", text: "text-mint-foreground" },
  peach: { bg: "bg-peach", ring: "ring-peach-foreground/20", text: "text-peach-foreground" },
  sky: { bg: "bg-sky", ring: "ring-sky-foreground/20", text: "text-sky-foreground" },
  lilac: { bg: "bg-lilac", ring: "ring-lilac-foreground/20", text: "text-lilac-foreground" },
};

function ActionNodeImpl({ data, selected }: NodeProps<ActionNodeData>) {
  const c = colorMap[data.color] ?? colorMap.mint;
  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`min-w-[240px] rounded-2xl bg-card border border-border/70 shadow-[var(--shadow-soft)] ${
        selected ? "ring-2 ring-primary/60" : ""
      }`}
    >
      <Handle type="target" position={Position.Left} />
      <div className={`px-3 py-2 rounded-t-2xl ${c.bg} ${c.text} flex items-center gap-2`}>
        <span className="inline-block h-2 w-2 rounded-full bg-current opacity-70" />
        <span className="text-[11px] font-semibold uppercase tracking-wider">{data.protocol}</span>
      </div>
      <div className="px-3 py-3">
        <div className="text-sm font-semibold text-foreground">{data.action}</div>
        <div className="mt-0.5 text-xs text-muted-foreground leading-snug">{data.description}</div>
        {data.inputs.length > 0 && (
          <div className="mt-2.5 space-y-1">
            {data.inputs.map((i) => (
              <div key={i.key} className="flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">{i.label}</span>
                <span className="font-mono text-foreground/80 bg-muted px-1.5 py-0.5 rounded">
                  {i.type}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Right} />
    </motion.div>
  );
}

export const ActionNode = memo(ActionNodeImpl);

function TriggerNodeImpl({ data }: NodeProps<{ label: string; sub: string }>) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-2xl bg-foreground text-background px-4 py-3 shadow-[var(--shadow-float)] min-w-[200px]"
    >
      <div className="text-[11px] uppercase tracking-widest opacity-60">Trigger</div>
      <div className="mt-0.5 text-sm font-semibold">{data.label}</div>
      <div className="text-xs opacity-70">{data.sub}</div>
      <Handle type="source" position={Position.Right} />
    </motion.div>
  );
}
export const TriggerNode = memo(TriggerNodeImpl);

function OutputNodeImpl({ data }: NodeProps<{ label: string; sub: string }>) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-2xl bg-primary text-primary-foreground px-4 py-3 shadow-[var(--shadow-float)] min-w-[200px]"
    >
      <Handle type="target" position={Position.Left} />
      <div className="text-[11px] uppercase tracking-widest opacity-70">Output</div>
      <div className="mt-0.5 text-sm font-semibold">{data.label}</div>
      <div className="text-xs opacity-80">{data.sub}</div>
    </motion.div>
  );
}
export const OutputNode = memo(OutputNodeImpl);
