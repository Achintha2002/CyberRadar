"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

export const LiveBadge = () => {
  const reduceMotion = useReducedMotion();

  return (
    <Badge className="relative border-red-400/40 bg-red-500/15 text-red-200">
      <span className="mr-2 inline-flex h-2 w-2 rounded-full bg-red-400" />LIVE
      {!reduceMotion && (
        <motion.span
          className="pointer-events-none absolute -inset-1 rounded-full border border-red-400/40"
          initial={{ opacity: 0.8, scale: 1 }}
          animate={{ opacity: 0, scale: 1.5 }}
          transition={{ duration: 1.2, repeat: Number.POSITIVE_INFINITY, ease: "easeOut" }}
        />
      )}
    </Badge>
  );
};
