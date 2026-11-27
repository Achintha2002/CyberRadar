import { cn } from "@/lib/utils";
import type { PropsWithChildren } from "react";

type GlassPanelProps = PropsWithChildren<{
  className?: string;
}>;

export const GlassPanel = ({ className, children }: GlassPanelProps) => {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-[0_0_30px_rgba(0,240,255,0.08)] transition duration-300 hover:border-cyan-300/30",
        className,
      )}
    >
      {children}
    </div>
  );
};
