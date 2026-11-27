"use client";

import { useEffect, useRef } from "react";
import type { AttackEvent } from "@/lib/dataSource";
import { useCyberStore } from "@/store/cyberStore";

export const useAttackStream = () => {
  const paused = useCyberStore((state) => state.paused);
  const speed = useCyberStore((state) => state.speed);
  const ingestEvent = useCyberStore((state) => state.ingestEvent);
  const setSourceMeta = useCyberStore((state) => state.setSourceMeta);
  const sourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (paused) {
      sourceRef.current?.close();
      sourceRef.current = null;
      return;
    }

    const eventSource = new EventSource(`/api/stream?speed=${speed.toFixed(2)}`);
    sourceRef.current = eventSource;

    eventSource.addEventListener("attack", (raw) => {
      const payload = JSON.parse((raw as MessageEvent).data) as AttackEvent;
      ingestEvent(payload);
    });

    eventSource.addEventListener("meta", (raw) => {
      const payload = JSON.parse((raw as MessageEvent).data) as { source: string; simulated: boolean };
      setSourceMeta(payload);
    });

    return () => {
      eventSource.close();
      sourceRef.current = null;
    };
  }, [paused, speed, ingestEvent, setSourceMeta]);
};
